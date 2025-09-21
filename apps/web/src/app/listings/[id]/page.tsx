'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { bs } from 'date-fns/locale'
import {
  ArrowLeft,
  Heart,
  Share2,
  Phone,
  MessageCircle,
  Eye,
  Calendar,
  Settings,
  Fuel,
  MapPin,
  User,
  Shield
} from 'lucide-react'
import { Button } from '@kupi-auto/ui'
import { listingService } from '@kupi-auto/lib'
import { useAuth } from '@/providers/auth-provider'
import type { Listing } from '@kupi-auto/types'

export default function ListingDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const listingId = params.id as string

  useEffect(() => {
    const loadListing = async () => {
      try {
        const data = await listingService.getListing(listingId)
        if (data) {
          setListing(data)
          // Increment view count
          await listingService.incrementViews(listingId)
        }
      } catch (error) {
        console.error('Error loading listing:', error)
      } finally {
        setLoading(false)
      }
    }

    if (listingId) {
      loadListing()
    }
  }, [listingId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Učitava se oglas...</p>
        </div>
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Oglas nije pronađen</h1>
          <p className="text-gray-600 mb-6">Oglas koji tražite ne postoji ili je uklonjen.</p>
          <Button onClick={() => router.push('/listings')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Nazad na oglase
          </Button>
        </div>
      </div>
    )
  }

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

  const isOwner = user?.uid === listing.userId

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: listing.title,
          text: `${listing.maker} ${listing.model} - ${formatPrice(listing.price)}`,
          url: window.location.href,
        })
      } catch (error) {
        console.log('Share cancelled')
      }
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(window.location.href)
      alert('Link je kopiran u clipboard!')
    }
  }

  const handleContact = () => {
    window.open(`tel:${listing.phoneNumber}`)
  }

  const handleMessage = () => {
    // TODO: Implement chat functionality
    alert('Chat funkcionalnost će biti dostupna uskoro!')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Nazad</span>
            </Button>

            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleShare}
              >
                <Share2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-red-600 hover:text-red-700"
              >
                <Heart className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="relative h-96 bg-gray-200">
                {listing.images && listing.images.length > 0 ? (
                  <>
                    <img
                      src={listing.images[currentImageIndex]}
                      alt={listing.title}
                      className="w-full h-full object-cover"
                    />
                    {listing.images.length > 1 && (
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                        {listing.images.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentImageIndex(index)}
                            className={`w-3 h-3 rounded-full ${
                              index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    <div className="text-center">
                      <Calendar className="w-16 h-16 mx-auto mb-4" />
                      <p>Nema slika</p>
                    </div>
                  </div>
                )}
              </div>

              {listing.images && listing.images.length > 1 && (
                <div className="p-4 flex space-x-2 overflow-x-auto">
                  {listing.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                        index === currentImageIndex ? 'border-blue-600' : 'border-transparent'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${listing.title} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {listing.title}
                  </h1>
                  <p className="text-4xl font-bold text-blue-600">
                    {formatPrice(listing.price)}
                  </p>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <Eye className="w-4 h-4 mr-1" />
                  <span>{listing.views || 0} pregleda</span>
                </div>
              </div>

              {/* Key Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Calendar className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                  <p className="text-sm text-gray-600">Godina</p>
                  <p className="font-semibold">{listing.year}</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Settings className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                  <p className="text-sm text-gray-600">Kilometraža</p>
                  <p className="font-semibold">{formatMileage(listing.mileage)}</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Fuel className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                  <p className="text-sm text-gray-600">Gorivo</p>
                  <p className="font-semibold">{listing.fuelType}</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <MapPin className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                  <p className="text-sm text-gray-600">Lokacija</p>
                  <p className="font-semibold">{listing.city}</p>
                </div>
              </div>

              {/* Vehicle Details */}
              <div className="border-t pt-6">
                <h3 className="text-xl font-semibold mb-4">Detalji vozila</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Proizvodjač:</span>
                      <span className="font-medium">{listing.maker}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Model:</span>
                      <span className="font-medium">{listing.model}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Kategorija:</span>
                      <span className="font-medium">
                        {listing.category === 'car' ? 'Automobil' :
                         listing.category === 'motorcycle' ? 'Motocikl' :
                         'Komercijalno vozilo'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Mjenjač:</span>
                      <span className="font-medium">{listing.transmission}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Zapremina motora:</span>
                      <span className="font-medium">{listing.engineSize}L</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Snaga:</span>
                      <span className="font-medium">{listing.power} KW</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Boja:</span>
                      <span className="font-medium">{listing.color}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stanje:</span>
                      <span className="font-medium">{listing.condition}</span>
                    </div>
                    {listing.doors && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Broj vrata:</span>
                        <span className="font-medium">{listing.doors}</span>
                      </div>
                    )}
                    {listing.bodyType && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tip karoserije:</span>
                        <span className="font-medium">{listing.bodyType}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="border-t pt-6">
                <h3 className="text-xl font-semibold mb-4">Opis</h3>
                <div className="prose max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {listing.description}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            {!isOwner && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Kontakt</h3>

                <div className="space-y-4">
                  <Button
                    onClick={handleContact}
                    className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center space-x-2"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Pozovi</span>
                  </Button>

                  <Button
                    onClick={handleMessage}
                    variant="outline"
                    className="w-full flex items-center justify-center space-x-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Pošalji poruku</span>
                  </Button>

                  <div className="text-center pt-2">
                    <p className="text-sm text-gray-600">Telefon:</p>
                    <p className="font-medium">{listing.phoneNumber}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Owner Actions */}
            {isOwner && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Vaš oglas</h3>
                <div className="space-y-3">
                  <Button
                    onClick={() => router.push(`/listings/${listing.id}/edit`)}
                    variant="outline"
                    className="w-full"
                  >
                    Izmijeni oglas
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full text-red-600 hover:text-red-700"
                  >
                    Obriši oglas
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                  >
                    Pauziraj oglas
                  </Button>
                </div>
              </div>
            )}

            {/* Safety Tips */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-green-600" />
                Sigurnost
              </h3>
              <div className="space-y-3 text-sm text-gray-600">
                <p>• Uvijek se susretite na javnom mjestu</p>
                <p>• Provjerite dokumenta vozila</p>
                <p>• Napravite test vožnju</p>
                <p>• Platite tek nakon potpune provjere</p>
              </div>
            </div>

            {/* Listing Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4">Informacije o oglasu</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Objavljen:</span>
                  <span>{formatDistanceToNow(new Date(listing.createdAt), {
                    addSuffix: true,
                    locale: bs
                  })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Ažuriran:</span>
                  <span>{formatDistanceToNow(new Date(listing.updatedAt), {
                    addSuffix: true,
                    locale: bs
                  })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ID oglasa:</span>
                  <span className="font-mono text-xs">{listing.id}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}