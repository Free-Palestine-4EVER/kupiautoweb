'use client'

import React from 'react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { bs } from 'date-fns/locale'
import { Heart, Eye, MapPin, Calendar, Fuel, Settings } from 'lucide-react'
import { Button } from '@kupi-auto/ui'
import type { Listing } from '@kupi-auto/types'

interface ListingCardProps {
  listing: Listing
  onFavorite?: (id: string) => void
  showActions?: boolean
  className?: string
}

export function ListingCard({ listing, onFavorite, showActions = false, className = '' }: ListingCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('bs-BA', {
      style: 'currency',
      currency: 'BAM',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatMileage = (mileage: number) => {
    return new Intl.NumberFormat('bs-BA').format(mileage) + ' km'
  }

  const getStatusBadge = (status: string) => {
    const statusStyles = {
      active: 'bg-green-100 text-green-800',
      sold: 'bg-gray-100 text-gray-800',
      paused: 'bg-yellow-100 text-yellow-800',
      pending: 'bg-blue-100 text-blue-800',
    }

    const statusLabels = {
      active: 'Aktivan',
      sold: 'Prodan',
      paused: 'Pauziran',
      pending: 'Na čekanju',
    }

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[status as keyof typeof statusStyles]}`}>
        {statusLabels[status as keyof typeof statusLabels]}
      </span>
    )
  }

  return (
    <div className={`bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow ${className}`}>
      {/* Image */}
      <div className="relative h-48 bg-gray-200">
        {listing.images && listing.images.length > 0 ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <Calendar className="w-12 h-12 mx-auto mb-2" />
              <p className="text-sm">Nema slike</p>
            </div>
          </div>
        )}

        {/* Status Badge */}
        {showActions && (
          <div className="absolute top-2 left-2">
            {getStatusBadge(listing.status)}
          </div>
        )}

        {/* Favorite Button */}
        {onFavorite && (
          <button
            onClick={(e) => {
              e.preventDefault()
              onFavorite(listing.id)
            }}
            className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
          >
            <Heart className="w-4 h-4 text-gray-600 hover:text-red-500" />
          </button>
        )}

        {/* Promoted Badge */}
        {listing.isPromoted && (
          <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-medium">
            Istaknut
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <Link href={`/listings/${listing.id}`} className="block">
          <h3 className="font-semibold text-lg text-gray-900 hover:text-blue-600 transition-colors line-clamp-2">
            {listing.title}
          </h3>
        </Link>

        {/* Price */}
        <p className="text-2xl font-bold text-blue-600 mt-2">
          {formatPrice(listing.price)}
        </p>

        {/* Key Details */}
        <div className="grid grid-cols-2 gap-2 mt-3 text-sm text-gray-600">
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-1" />
            <span>{listing.year}</span>
          </div>
          <div className="flex items-center">
            <Settings className="w-4 h-4 mr-1" />
            <span>{formatMileage(listing.mileage)}</span>
          </div>
          <div className="flex items-center">
            <Fuel className="w-4 h-4 mr-1" />
            <span>{listing.fuelType}</span>
          </div>
          <div className="flex items-center">
            <MapPin className="w-4 h-4 mr-1" />
            <span>{listing.city}</span>
          </div>
        </div>

        {/* Vehicle Info */}
        <div className="mt-3 text-sm text-gray-600">
          <p className="font-medium">{listing.maker} {listing.model}</p>
          <p>{listing.engineSize}L • {listing.transmission} • {listing.power} KW</p>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center">
              <Eye className="w-4 h-4 mr-1" />
              <span>{listing.views || 0}</span>
            </div>
            <span>
              {formatDistanceToNow(new Date(listing.createdAt), {
                addSuffix: true,
                locale: bs
              })}
            </span>
          </div>

          {/* Actions for owner */}
          {showActions && (
            <div className="flex space-x-2">
              <Link href={`/listings/${listing.id}/edit`}>
                <Button variant="outline" size="sm">
                  Izmijeni
                </Button>
              </Link>
              <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                Obriši
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function ListingCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
      <div className="h-48 bg-gray-200"></div>
      <div className="p-4">
        <div className="h-6 bg-gray-200 rounded mb-2"></div>
        <div className="h-8 bg-gray-200 rounded w-24 mb-3"></div>
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded"></div>
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        </div>
        <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
          <div className="h-4 bg-gray-200 rounded w-20"></div>
          <div className="h-4 bg-gray-200 rounded w-16"></div>
        </div>
      </div>
    </div>
  )
}