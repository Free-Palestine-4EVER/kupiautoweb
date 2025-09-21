import type { ParsedFilters, Currency, BihCity } from '@kupi-auto/types';
import { BIH_CITIES } from '@kupi-auto/types';
import taxonomyData from '../data/taxonomy.json';

export interface ParseResult {
  filters: ParsedFilters;
  confidence: number;
  explanation: string;
  originalQuery: string;
}

export class AISearchParser {
  private currencyRates: Record<Currency, number> = {
    BAM: 1,
    EUR: parseFloat(process.env.NEXT_PUBLIC_EUR_TO_BAM || '1.95583'),
    USD: parseFloat(process.env.NEXT_PUBLIC_USD_TO_BAM || '1.80'),
  };

  private yearRegex = /\b(19|20)\d{2}\b/g;
  private mileageRegex = /(\d{1,3}(?:[ .]?\d{3})*)\s?k?m\b/gi;
  private priceRegex = /(?:ispod|do|under|<|<=)\s*(\d{1,3}(?:[ .]?\d{3})*)\s?(?:km|bam|km\.?|€|eur|\$|usd)?\b/gi;
  private radiusRegex = /(?:u krugu|within)\s*(\d{1,3})\s?km\b/gi;

  // Create aliases for common models
  private modelAliases: Record<string, { maker: string; model: string }> = {
    'golf 5': { maker: 'Volkswagen', model: 'Golf 5' },
    'golf 6': { maker: 'Volkswagen', model: 'Golf 6' },
    'golf 7': { maker: 'Volkswagen', model: 'Golf 7' },
    'passat b6': { maker: 'Volkswagen', model: 'Passat B6' },
    'passat b7': { maker: 'Volkswagen', model: 'Passat B7' },
    'a3': { maker: 'Audi', model: 'A3' },
    'a4': { maker: 'Audi', model: 'A4' },
    'a6': { maker: 'Audi', model: 'A6' },
    'mt-07': { maker: 'Yamaha', model: 'MT-07' },
    'mt-09': { maker: 'Yamaha', model: 'MT-09' },
  };

  parse(query: string): ParseResult {
    const normalizedQuery = this.normalizeString(query);
    const filters: ParsedFilters = {};
    const explanations: string[] = [];

    // Extract years
    const years = this.extractYears(normalizedQuery);
    if (years.length > 0) {
      if (years.length === 1) {
        filters.yearMin = years[0];
        explanations.push(`year from ${years[0]}`);
      } else {
        filters.yearMin = Math.min(...years);
        filters.yearMax = Math.max(...years);
        explanations.push(`years ${filters.yearMin}-${filters.yearMax}`);
      }
    }

    // Extract mileage
    const mileage = this.extractMileage(normalizedQuery);
    if (mileage) {
      filters.mileageMax = mileage;
      explanations.push(`max ${mileage.toLocaleString()} km`);
    }

    // Extract price
    const priceResult = this.extractPrice(normalizedQuery);
    if (priceResult) {
      filters.priceMaxBAM = priceResult.priceBAM;
      filters.currencyDetected = priceResult.currency;
      explanations.push(`under ${priceResult.priceBAM.toLocaleString()} KM`);
    }

    // Extract radius
    const radius = this.extractRadius(normalizedQuery);
    if (radius) {
      filters.radiusKm = radius;
      explanations.push(`within ${radius} km`);
    }

    // Extract city
    const city = this.extractCity(normalizedQuery);
    if (city) {
      filters.city = city;
      explanations.push(`near ${city}`);
    }

    // Extract maker and model
    const vehicleInfo = this.extractMakerAndModel(normalizedQuery);
    if (vehicleInfo.maker) {
      filters.maker = vehicleInfo.maker;
      explanations.push(`${vehicleInfo.maker}`);
    }
    if (vehicleInfo.model) {
      filters.model = vehicleInfo.model;
      explanations.push(`${vehicleInfo.model}`);
    }

    const confidence = this.calculateConfidence(filters, query);
    const explanation = explanations.length > 0
      ? `Searching for: ${explanations.join(', ')}`
      : 'No specific filters detected, showing all results';

    return {
      filters,
      confidence,
      explanation,
      originalQuery: query,
    };
  }

  private normalizeString(str: string): string {
    return str
      .toLowerCase()
      .replace(/[.,]/g, ' ') // Replace dots and commas with spaces
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }

  private extractYears(query: string): number[] {
    const matches = Array.from(query.matchAll(this.yearRegex));
    return matches
      .map(match => parseInt(match[0]))
      .filter(year => year >= 1990 && year <= new Date().getFullYear() + 2)
      .sort();
  }

  private extractMileage(query: string): number | null {
    this.mileageRegex.lastIndex = 0; // Reset regex
    const matches = Array.from(query.matchAll(this.mileageRegex));

    if (matches.length === 0) return null;

    // Take the last match (most specific)
    const match = matches[matches.length - 1];
    const numStr = match[1].replace(/[ .]/g, '');
    const num = parseInt(numStr);

    // Convert to kilometers if needed
    if (num < 1000) {
      return num * 1000; // Assume it's in thousands (e.g., "120" means "120k")
    }

    return num;
  }

  private extractPrice(query: string): { priceBAM: number; currency: Currency } | null {
    this.priceRegex.lastIndex = 0; // Reset regex
    const matches = Array.from(query.matchAll(this.priceRegex));

    if (matches.length === 0) return null;

    // Take the last match (most specific)
    const match = matches[matches.length - 1];
    const fullMatch = match[0].toLowerCase();
    const numStr = match[1].replace(/[ .]/g, '');
    const num = parseInt(numStr);

    // Detect currency
    let currency: Currency = 'BAM';
    if (fullMatch.includes('€') || fullMatch.includes('eur')) {
      currency = 'EUR';
    } else if (fullMatch.includes('$') || fullMatch.includes('usd')) {
      currency = 'USD';
    }

    // Convert to BAM
    const priceBAM = Math.round(num * this.currencyRates[currency]);

    return { priceBAM, currency };
  }

  private extractRadius(query: string): number | null {
    this.radiusRegex.lastIndex = 0; // Reset regex
    const match = this.radiusRegex.exec(query);
    return match ? parseInt(match[1]) : null;
  }

  private extractCity(query: string): BihCity | null {
    const cities = BIH_CITIES as readonly string[];

    for (const city of cities) {
      const cityLower = city.toLowerCase();
      const queryLower = query.toLowerCase();

      // Exact match or fuzzy match
      if (queryLower.includes(cityLower)) {
        return city as BihCity;
      }

      // Handle common variations
      const variations: Record<string, string> = {
        'sarajevo': 'sarajeva',
        'banja luka': 'banja luke|banjaluka|banjaluke',
        'mostar': 'mostara',
        'tuzla': 'tuzle',
        'zenica': 'zenice',
      };

      const pattern = variations[cityLower];
      if (pattern && new RegExp(pattern, 'i').test(queryLower)) {
        return city as BihCity;
      }
    }

    return null;
  }

  private extractMakerAndModel(query: string): { maker?: string; model?: string } {
    const queryLower = query.toLowerCase();

    // Check aliases first
    for (const [alias, info] of Object.entries(this.modelAliases)) {
      if (queryLower.includes(alias)) {
        return info;
      }
    }

    // Check taxonomy data
    for (const [category, makers] of Object.entries(taxonomyData)) {
      for (const [maker, models] of Object.entries(makers)) {
        const makerLower = maker.toLowerCase();

        // Check if maker is mentioned
        if (queryLower.includes(makerLower)) {
          // Check for specific model
          for (const model of models) {
            const modelLower = model.toLowerCase();
            if (queryLower.includes(modelLower)) {
              return { maker, model };
            }
          }

          // Return just the maker if no model found
          return { maker };
        }
      }
    }

    return {};
  }

  private calculateConfidence(filters: ParsedFilters, originalQuery: string): number {
    let confidence = 0;
    let maxConfidence = 100;

    // Base confidence from number of filters
    const filterCount = Object.keys(filters).length;
    confidence += Math.min(filterCount * 15, 60);

    // Boost confidence for specific patterns
    if (filters.maker && filters.model) confidence += 20;
    if (filters.priceMaxBAM) confidence += 15;
    if (filters.city) confidence += 10;
    if (filters.yearMin || filters.yearMax) confidence += 10;
    if (filters.mileageMax) confidence += 10;

    // Reduce confidence for very short queries
    if (originalQuery.trim().length < 10) confidence *= 0.8;

    return Math.min(Math.round(confidence), maxConfidence);
  }
}

export const aiSearchParser = new AISearchParser();