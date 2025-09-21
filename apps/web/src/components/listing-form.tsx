'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@kupi-auto/ui'
import { listingService, taxonomyData } from '@kupi-auto/lib'
import { useAuth } from '@/providers/auth-provider'
import type { ListingInput, Listing, ListingCategory } from '@kupi-auto/types'

const listingSchema = z.object({
  title: z.string().min(10, 'Naslov mora imati najmanje 10 karaktera'),
  description: z.string().min(50, 'Opis mora imati najmanje 50 karaktera'),
  category: z.enum(['car', 'motorcycle', 'van'] as const),
  maker: z.string().min(1, 'Proizvodjač je obavezan'),
  model: z.string().min(1, 'Model je obavezan'),
  year: z.number().min(1950, 'Godina ne može biti manja od 1950').max(new Date().getFullYear() + 1),
  mileage: z.number().min(0, 'Kilometraža ne može biti negativna'),
  price: z.number().min(1, 'Cijena mora biti veća od 0'),
  city: z.string().min(1, 'Grad je obavezan'),
  fuelType: z.string().min(1, 'Tip goriva je obavezan'),
  transmission: z.string().min(1, 'Mjenjač je obavezan'),
  engineSize: z.number().min(0.1, 'Zapremina motora je obavezna'),
  power: z.number().min(1, 'Snaga motora je obavezna'),
  doors: z.number().min(2).max(5).optional(),
  color: z.string().min(1, 'Boja je obavezna'),
  condition: z.string().min(1, 'Stanje vozila je obavezno'),
  bodyType: z.string().optional(),
  drivetrain: z.string().optional(),
  phoneNumber: z.string().min(8, 'Broj telefona je obavezan'),
})

type ListingFormData = z.infer<typeof listingSchema>

interface ListingFormProps {
  listing?: Listing
  onSuccess?: () => void
  onCancel?: () => void
}

export function ListingForm({ listing, onSuccess, onCancel }: ListingFormProps) {
  const router = useRouter()
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<ListingCategory>(listing?.category || 'car')

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: listing ? {
      title: listing.title,
      description: listing.description,
      category: listing.category,
      maker: listing.maker,
      model: listing.model,
      year: listing.year,
      mileage: listing.mileage,
      price: listing.price,
      city: listing.city,
      fuelType: listing.fuelType,
      transmission: listing.transmission,
      engineSize: listing.engineSize,
      power: listing.power,
      doors: listing.doors,
      color: listing.color,
      condition: listing.condition,
      bodyType: listing.bodyType,
      drivetrain: listing.drivetrain,
      phoneNumber: listing.phoneNumber,
    } : {
      category: 'car',
    }
  })

  const watchedCategory = watch('category')

  useEffect(() => {
    setSelectedCategory(watchedCategory)
  }, [watchedCategory])

  const onSubmit = async (data: ListingFormData) => {
    if (!user) {
      alert('Morate biti prijavljeni da biste objavili oglas')
      return
    }

    setIsSubmitting(true)
    try {
      const listingData: ListingInput = {
        ...data,
        images: [], // TODO: Add image upload functionality
      }

      if (listing) {
        // Update existing listing
        await listingService.updateListing(listing.id, listingData, user.uid)
      } else {
        // Create new listing
        await listingService.createListing(listingData, user.uid)
      }

      onSuccess?.()
      router.push('/profile/listings')
    } catch (error) {
      console.error('Error saving listing:', error)
      alert('Greška pri čuvanju oglasa. Pokušajte ponovo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!user) {
    return (
      <div className="text-center p-8">
        <h2 className="text-2xl font-bold mb-4">Potrebna prijava</h2>
        <p className="text-gray-600 mb-4">Morate biti prijavljeni da biste objavili oglas.</p>
        <Button onClick={() => router.push('/auth/signin')}>Prijavite se</Button>
      </div>
    )
  }

  const getCategoryData = () => {
    return taxonomyData.categories[selectedCategory] || taxonomyData.categories.car
  }

  const categoryData = getCategoryData()

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h1 className="text-3xl font-bold mb-6">
        {listing ? 'Izmijeni oglas' : 'Objavi novi oglas'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Kategorija *</label>
            <select
              {...register('category')}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="car">Automobil</option>
              <option value="motorcycle">Motocikl</option>
              <option value="van">Komercijalno vozilo</option>
            </select>
            {errors.category && (
              <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Proizvodjač *</label>
            <select
              {...register('maker')}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Odaberite proizvodjača</option>
              {categoryData.makers.map((maker) => (
                <option key={maker.id} value={maker.name}>
                  {maker.name}
                </option>
              ))}
            </select>
            {errors.maker && (
              <p className="text-red-500 text-sm mt-1">{errors.maker.message}</p>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Model *</label>
            <input
              type="text"
              {...register('model')}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Unesite model vozila"
            />
            {errors.model && (
              <p className="text-red-500 text-sm mt-1">{errors.model.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Godina proizvodnje *</label>
            <input
              type="number"
              {...register('year', { valueAsNumber: true })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="2020"
              min="1950"
              max={new Date().getFullYear() + 1}
            />
            {errors.year && (
              <p className="text-red-500 text-sm mt-1">{errors.year.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Naslov oglasa *</label>
          <input
            type="text"
            {...register('title')}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="BMW 320d, automatik, odličo stanje..."
          />
          {errors.title && (
            <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Opis *</label>
          <textarea
            {...register('description')}
            rows={6}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Detaljno opišite vozilo, istoriju, stanje, dodatnu opremu..."
          />
          {errors.description && (
            <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
          )}
        </div>

        {/* Technical Details */}
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Kilometraža *</label>
            <input
              type="number"
              {...register('mileage', { valueAsNumber: true })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="150000"
              min="0"
            />
            {errors.mileage && (
              <p className="text-red-500 text-sm mt-1">{errors.mileage.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Tip goriva *</label>
            <select
              {...register('fuelType')}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Odaberite tip goriva</option>
              {categoryData.fuelTypes.map((fuel) => (
                <option key={fuel} value={fuel}>
                  {fuel}
                </option>
              ))}
            </select>
            {errors.fuelType && (
              <p className="text-red-500 text-sm mt-1">{errors.fuelType.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Mjenjač *</label>
            <select
              {...register('transmission')}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Odaberite tip mjenjača</option>
              {categoryData.transmissions.map((trans) => (
                <option key={trans} value={trans}>
                  {trans}
                </option>
              ))}
            </select>
            {errors.transmission && (
              <p className="text-red-500 text-sm mt-1">{errors.transmission.message}</p>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Zapremina motora (L) *</label>
            <input
              type="number"
              step="0.1"
              {...register('engineSize', { valueAsNumber: true })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="2.0"
              min="0.1"
            />
            {errors.engineSize && (
              <p className="text-red-500 text-sm mt-1">{errors.engineSize.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Snaga (KW) *</label>
            <input
              type="number"
              {...register('power', { valueAsNumber: true })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="150"
              min="1"
            />
            {errors.power && (
              <p className="text-red-500 text-sm mt-1">{errors.power.message}</p>
            )}
          </div>

          {selectedCategory === 'car' && (
            <div>
              <label className="block text-sm font-medium mb-2">Broj vrata</label>
              <select
                {...register('doors', { valueAsNumber: true })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Odaberite broj vrata</option>
                <option value={2}>2 vrata</option>
                <option value={3}>3 vrata</option>
                <option value={4}>4 vrata</option>
                <option value={5}>5 vrata</option>
              </select>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Boja *</label>
            <select
              {...register('color')}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Odaberite boju</option>
              {categoryData.colors.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
            {errors.color && (
              <p className="text-red-500 text-sm mt-1">{errors.color.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Stanje *</label>
            <select
              {...register('condition')}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Odaberite stanje</option>
              {categoryData.conditions.map((condition) => (
                <option key={condition} value={condition}>
                  {condition}
                </option>
              ))}
            </select>
            {errors.condition && (
              <p className="text-red-500 text-sm mt-1">{errors.condition.message}</p>
            )}
          </div>
        </div>

        {/* Price and Location */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Cijena (BAM) *</label>
            <input
              type="number"
              {...register('price', { valueAsNumber: true })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="15000"
              min="1"
            />
            {errors.price && (
              <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Grad *</label>
            <select
              {...register('city')}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Odaberite grad</option>
              {taxonomyData.cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            {errors.city && (
              <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Broj telefona *</label>
          <input
            type="tel"
            {...register('phoneNumber')}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="+387 61 123 456"
          />
          {errors.phoneNumber && (
            <p className="text-red-500 text-sm mt-1">{errors.phoneNumber.message}</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-6">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
          >
            {isSubmitting ? 'Čuva se...' : listing ? 'Ažuriraj oglas' : 'Objavi oglas'}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={onCancel || (() => router.back())}
            className="px-8 py-3"
          >
            Otkaži
          </Button>
        </div>
      </form>
    </div>
  )
}