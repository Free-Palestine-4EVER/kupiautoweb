import { FieldValue, Timestamp, GeoPoint } from 'firebase/firestore';
import * as React from 'react';

// User Types
export interface User {
  id: string;
  displayName: string;
  email?: string;
  phone?: string;
  photoURL?: string;
  role: 'user' | 'admin';
  location?: {
    city: string;
    country: string;
  };
  verified?: {
    email?: boolean;
    phone?: boolean;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserProfile extends Omit<User, 'id'> {
  // For forms and editing
}

// Listing Types
export type ListingCategory = 'car' | 'motorcycle' | 'van';
export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'archived';
export type FuelType = 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'LPG' | 'CNG';
export type TransmissionType = 'Manual' | 'Automatic' | 'Semi-automatic';
export type ConditionType = 'New' | 'Used' | 'Damaged';
export type Currency = 'BAM' | 'EUR' | 'USD';

export interface ListingLocation {
  geo: GeoPoint;
  city: string;
  country: string;
}

export interface Listing {
  id: string;
  title: string;
  maker: string;
  model: string;
  category: ListingCategory;
  bodyType?: string;
  year: number;
  mileageKm: number;
  fuel: FuelType;
  transmission: TransmissionType;
  condition: ConditionType;
  price: number;
  currency: Currency;
  location: ListingLocation;
  images: string[];
  description: string;
  ownerId: string;
  status: ListingStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CreateListingData extends Omit<Listing, 'id' | 'ownerId' | 'status' | 'createdAt' | 'updatedAt'> {
  // For creating new listings
}

export interface UpdateListingData extends Partial<Omit<Listing, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>> {
  // For updating listings
}

// Filter Types
export interface ListingFilters {
  category?: ListingCategory[];
  maker?: string[];
  model?: string[];
  priceMin?: number;
  priceMax?: number;
  yearMin?: number;
  yearMax?: number;
  mileageMax?: number;
  fuel?: FuelType[];
  transmission?: TransmissionType[];
  condition?: ConditionType[];
  location?: {
    city?: string;
    radiusKm?: number;
    lat?: number;
    lng?: number;
  };
}

export interface SortOption {
  field: 'createdAt' | 'price' | 'mileageKm' | 'year';
  direction: 'asc' | 'desc';
}

// AI Search Types
export interface ParsedFilters {
  maker?: string;
  model?: string;
  yearMin?: number;
  yearMax?: number;
  mileageMax?: number;
  priceMaxBAM?: number;
  radiusKm?: number;
  city?: string;
  currencyDetected?: Currency;
}

export interface SearchChip {
  id: string;
  type: 'maker' | 'model' | 'year' | 'price' | 'mileage' | 'location';
  label: string;
  value: any;
  editable: boolean;
}

// Chat Types
export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  attachments?: string[];
  createdAt: Timestamp;
}

export interface Chat {
  id: string;
  memberIds: string[];
  lastMessage?: string;
  lastMessageAt?: Timestamp;
  listingId?: string;
  createdAt: Timestamp;
}

// Favorites Types
export interface Favorite {
  listingId: string;
  createdAt: Timestamp;
}

// Reports Types
export interface Report {
  id: string;
  listingId: string;
  reporterId: string;
  reason: string;
  details?: string;
  createdAt: Timestamp;
}

// Saved Search Types
export interface SavedSearch {
  id: string;
  userId: string;
  queryText: string;
  filters: ListingFilters;
  createdAt: Timestamp;
}

// Taxonomy Types
export interface TaxonomyEntry {
  category: ListingCategory;
  makers: Record<string, string[]>; // maker -> models[]
  updatedAt: Timestamp;
}

// Currency Types
export interface CurrencyRates {
  EUR: number; // BAM per EUR
  USD: number; // BAM per USD
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

// Form Types
export interface ContactSellerForm {
  name: string;
  email: string;
  phone?: string;
  message: string;
}

export interface ReportListingForm {
  reason: string;
  details?: string;
}

// Firebase Document Types (for Firestore)
export type FirestoreUser = Omit<User, 'id' | 'createdAt' | 'updatedAt'> & {
  createdAt: FieldValue;
  updatedAt: FieldValue;
};

export type FirestoreListing = Omit<Listing, 'id' | 'createdAt' | 'updatedAt'> & {
  createdAt: FieldValue;
  updatedAt: FieldValue;
};

// BiH Specific Types
export const BIH_CITIES = [
  'Sarajevo',
  'Banja Luka',
  'Mostar',
  'Tuzla',
  'Zenica',
  'Bihać',
  'Bijeljina',
  'Prijedor',
  'Doboj',
  'Travnik',
  'Goražde',
  'Trebinje',
] as const;

export type BihCity = typeof BIH_CITIES[number];

// Locale Types
export type Locale = 'bs' | 'hr' | 'sr' | 'en';

export const SUPPORTED_LOCALES: Locale[] = ['bs', 'hr', 'sr', 'en'];

// Component Props Types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

// Export all types
export * from './auth';
export * from './admin';