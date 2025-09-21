import { z } from 'zod';
import type { ListingCategory, FuelType, TransmissionType, ConditionType, Currency } from '@kupi-auto/types';

export const listingCategorySchema = z.enum(['car', 'motorcycle', 'van']);

export const fuelTypeSchema = z.enum(['Petrol', 'Diesel', 'Electric', 'Hybrid', 'LPG', 'CNG']);

export const transmissionTypeSchema = z.enum(['Manual', 'Automatic', 'Semi-automatic']);

export const conditionTypeSchema = z.enum(['New', 'Used', 'Damaged']);

export const currencySchema = z.enum(['BAM', 'EUR', 'USD']);

export const listingLocationSchema = z.object({
  geo: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  city: z.string().min(1, 'City is required'),
  country: z.string().default('Bosnia and Herzegovina'),
});

export const createListingSchema = z.object({
  title: z.string()
    .min(5, 'Title must be at least 5 characters')
    .max(100, 'Title must be less than 100 characters'),
  maker: z.string().min(1, 'Maker is required'),
  model: z.string().min(1, 'Model is required'),
  category: listingCategorySchema,
  bodyType: z.string().optional(),
  year: z.number()
    .min(1990, 'Year must be 1990 or later')
    .max(new Date().getFullYear() + 2, 'Year cannot be more than 2 years in the future'),
  mileageKm: z.number()
    .min(0, 'Mileage cannot be negative')
    .max(2000000, 'Mileage seems unrealistic'),
  fuel: fuelTypeSchema,
  transmission: transmissionTypeSchema,
  condition: conditionTypeSchema,
  price: z.number()
    .min(100, 'Price must be at least 100')
    .max(1000000, 'Price seems unrealistic'),
  currency: currencySchema.default('BAM'),
  location: listingLocationSchema,
  images: z.array(z.string().url()).min(1, 'At least one image is required').max(10, 'Maximum 10 images allowed'),
  description: z.string()
    .min(20, 'Description must be at least 20 characters')
    .max(2000, 'Description must be less than 2000 characters'),
});

export const updateListingSchema = createListingSchema.partial();

export const listingFiltersSchema = z.object({
  category: z.array(listingCategorySchema).optional(),
  maker: z.array(z.string()).optional(),
  model: z.array(z.string()).optional(),
  priceMin: z.number().min(0).optional(),
  priceMax: z.number().min(0).optional(),
  yearMin: z.number().min(1990).optional(),
  yearMax: z.number().max(new Date().getFullYear() + 2).optional(),
  mileageMax: z.number().min(0).optional(),
  fuel: z.array(fuelTypeSchema).optional(),
  transmission: z.array(transmissionTypeSchema).optional(),
  condition: z.array(conditionTypeSchema).optional(),
  location: z.object({
    city: z.string().optional(),
    radiusKm: z.number().min(1).max(500).optional(),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
  }).optional(),
});

export const savedSearchSchema = z.object({
  queryText: z.string().min(1, 'Search query is required'),
  filters: listingFiltersSchema,
});

export const reportListingSchema = z.object({
  listingId: z.string().min(1, 'Listing ID is required'),
  reason: z.string().min(1, 'Reason is required'),
  details: z.string().max(500, 'Details must be less than 500 characters').optional(),
});

export const contactSellerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(1000, 'Message must be less than 1000 characters'),
});

// Type inference
export type CreateListingFormData = z.infer<typeof createListingSchema>;
export type UpdateListingFormData = z.infer<typeof updateListingSchema>;
export type ListingFiltersFormData = z.infer<typeof listingFiltersSchema>;
export type SavedSearchFormData = z.infer<typeof savedSearchSchema>;
export type ReportListingFormData = z.infer<typeof reportListingSchema>;
export type ContactSellerFormData = z.infer<typeof contactSellerSchema>;