import { describe, it, expect, beforeEach } from 'vitest'
import { AISearchParser } from './parser'

describe('AISearchParser', () => {
  let parser: AISearchParser

  beforeEach(() => {
    parser = new AISearchParser()
  })

  describe('Year extraction', () => {
    it('should extract single year', () => {
      const result = parser.parse('golf 2015')
      expect(result.filters.yearMin).toBe(2015)
    })

    it('should extract year range', () => {
      const result = parser.parse('bmw 2010 2020')
      expect(result.filters.yearMin).toBe(2010)
      expect(result.filters.yearMax).toBe(2020)
    })

    it('should ignore invalid years', () => {
      const result = parser.parse('test 1888 3000')
      expect(result.filters.yearMin).toBeUndefined()
      expect(result.filters.yearMax).toBeUndefined()
    })
  })

  describe('Price extraction', () => {
    it('should extract price in BAM', () => {
      const result = parser.parse('golf ispod 15000 KM')
      expect(result.filters.priceMaxBAM).toBe(15000)
      expect(result.filters.currencyDetected).toBe('BAM')
    })

    it('should extract price in EUR and convert to BAM', () => {
      const result = parser.parse('audi under 10000 EUR')
      expect(result.filters.priceMaxBAM).toBe(Math.round(10000 * 1.95583))
      expect(result.filters.currencyDetected).toBe('EUR')
    })

    it('should extract price in USD and convert to BAM', () => {
      const result = parser.parse('bmw under 8000 USD')
      expect(result.filters.priceMaxBAM).toBe(Math.round(8000 * 1.80))
      expect(result.filters.currencyDetected).toBe('USD')
    })

    it('should handle price with thousands separators', () => {
      const result = parser.parse('do 15.000 KM')
      expect(result.filters.priceMaxBAM).toBe(15000)
    })
  })

  describe('Mileage extraction', () => {
    it('should extract mileage in kilometers', () => {
      const result = parser.parse('do 120000 km')
      expect(result.filters.mileageMax).toBe(120000)
    })

    it('should handle mileage with separators', () => {
      const result = parser.parse('do 120.000 km')
      expect(result.filters.mileageMax).toBe(120000)
    })

    it('should convert thousands to full number', () => {
      const result = parser.parse('do 120 km')
      expect(result.filters.mileageMax).toBe(120000)
    })
  })

  describe('City extraction', () => {
    it('should extract Sarajevo', () => {
      const result = parser.parse('golf blizu Sarajeva')
      expect(result.filters.city).toBe('Sarajevo')
    })

    it('should extract Banja Luka', () => {
      const result = parser.parse('bmw u Banja Luka')
      expect(result.filters.city).toBe('Banja Luka')
    })

    it('should extract Mostar', () => {
      const result = parser.parse('audi Mostar')
      expect(result.filters.city).toBe('Mostar')
    })

    it('should handle city variations', () => {
      const result = parser.parse('golf u Sarajevu')
      expect(result.filters.city).toBe('Sarajevo')
    })
  })

  describe('Radius extraction', () => {
    it('should extract radius in Bosnian', () => {
      const result = parser.parse('u krugu od 50 km')
      expect(result.filters.radiusKm).toBe(50)
    })

    it('should extract radius in English', () => {
      const result = parser.parse('within 30 km')
      expect(result.filters.radiusKm).toBe(30)
    })
  })

  describe('Maker and model extraction', () => {
    it('should extract Volkswagen Golf', () => {
      const result = parser.parse('volkswagen golf 2015')
      expect(result.filters.maker).toBe('Volkswagen')
      expect(result.filters.model).toBe('Golf 7') // Should map to specific model
    })

    it('should extract BMW', () => {
      const result = parser.parse('bmw 320d')
      expect(result.filters.maker).toBe('BMW')
    })

    it('should handle model aliases', () => {
      const result = parser.parse('golf 7 2015')
      expect(result.filters.maker).toBe('Volkswagen')
      expect(result.filters.model).toBe('Golf 7')
    })

    it('should extract Audi A4', () => {
      const result = parser.parse('audi a4 2016')
      expect(result.filters.maker).toBe('Audi')
      expect(result.filters.model).toBe('A4')
    })
  })

  describe('Complex queries', () => {
    it('should parse complex Bosnian query', () => {
      const result = parser.parse('golf 7 2015 do 120.000 km ispod 15.000 KM blizu Sarajeva')

      expect(result.filters.maker).toBe('Volkswagen')
      expect(result.filters.model).toBe('Golf 7')
      expect(result.filters.yearMin).toBe(2015)
      expect(result.filters.mileageMax).toBe(120000)
      expect(result.filters.priceMaxBAM).toBe(15000)
      expect(result.filters.city).toBe('Sarajevo')
      expect(result.confidence).toBeGreaterThan(80)
    })

    it('should parse complex English query', () => {
      const result = parser.parse('audi 2005 under 8k eur within 50km of Mostar')

      expect(result.filters.maker).toBe('Audi')
      expect(result.filters.yearMin).toBe(2005)
      expect(result.filters.priceMaxBAM).toBe(Math.round(8000 * 1.95583))
      expect(result.filters.currencyDetected).toBe('EUR')
      expect(result.filters.radiusKm).toBe(50)
      expect(result.filters.city).toBe('Mostar')
    })

    it('should handle motorcycle queries', () => {
      const result = parser.parse('yamaha mt-07 2019')

      expect(result.filters.maker).toBe('Yamaha')
      expect(result.filters.model).toBe('MT-07')
      expect(result.filters.yearMin).toBe(2019)
    })
  })

  describe('Confidence calculation', () => {
    it('should give high confidence for detailed queries', () => {
      const result = parser.parse('golf 7 2015 do 120.000 km ispod 15.000 KM blizu Sarajeva')
      expect(result.confidence).toBeGreaterThan(90)
    })

    it('should give medium confidence for partial queries', () => {
      const result = parser.parse('golf 2015')
      expect(result.confidence).toBeGreaterThan(30)
      expect(result.confidence).toBeLessThan(70)
    })

    it('should give low confidence for vague queries', () => {
      const result = parser.parse('auto')
      expect(result.confidence).toBeLessThan(30)
    })
  })

  describe('Edge cases', () => {
    it('should handle empty query', () => {
      const result = parser.parse('')
      expect(Object.keys(result.filters)).toHaveLength(0)
      expect(result.confidence).toBe(0)
    })

    it('should handle special characters', () => {
      const result = parser.parse('golf-7 2015!')
      expect(result.filters.maker).toBe('Volkswagen')
      expect(result.filters.yearMin).toBe(2015)
    })

    it('should handle multiple spaces', () => {
      const result = parser.parse('golf    7    2015')
      expect(result.filters.maker).toBe('Volkswagen')
      expect(result.filters.yearMin).toBe(2015)
    })
  })
})