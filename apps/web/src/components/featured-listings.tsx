'use client'

import { Card, CardContent } from '@kupi-auto/ui'
import { MapPin, Calendar, Gauge, Fuel, Settings } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

// Mock data - in real app this would come from Firestore
const featuredListings = [
  {
    id: '1',
    title: 'VW Golf 7 1.6 TDI',
    maker: 'Volkswagen',
    model: 'Golf 7',
    year: 2015,
    mileageKm: 118000,
    price: 14800,
    currency: 'BAM',
    fuel: 'Diesel',
    transmission: 'Manual',
    location: { city: 'Sarajevo' },
    images: ['/placeholder-car-1.jpg'],
    condition: 'Used'
  },
  {
    id: '2',
    title: 'Škoda Octavia 2.0 TDI',
    maker: 'Škoda',
    model: 'Octavia',
    year: 2016,
    mileageKm: 145000,
    price: 16900,
    currency: 'BAM',
    fuel: 'Diesel',
    transmission: 'Manual',
    location: { city: 'Banja Luka' },
    images: ['/placeholder-car-2.jpg'],
    condition: 'Used'
  },
  {
    id: '3',
    title: 'BMW 320d',
    maker: 'BMW',
    model: '3 Series',
    year: 2017,
    mileageKm: 95000,
    price: 22500,
    currency: 'BAM',
    fuel: 'Diesel',
    transmission: 'Automatic',
    location: { city: 'Mostar' },
    images: ['/placeholder-car-3.jpg'],
    condition: 'Used'
  },
  {
    id: '4',
    title: 'Yamaha MT-07',
    maker: 'Yamaha',
    model: 'MT-07',
    year: 2019,
    mileageKm: 18000,
    price: 11500,
    currency: 'BAM',
    fuel: 'Petrol',
    transmission: 'Manual',
    location: { city: 'Tuzla' },
    images: ['/placeholder-bike-1.jpg'],
    condition: 'Used'
  }
]

export function FeaturedListings() {
  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('bs-BA').format(price) + ' ' + (currency === 'BAM' ? 'KM' : currency)
  }

  const formatMileage = (mileage: number) => {
    return new Intl.NumberFormat('bs-BA').format(mileage) + ' km'
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Izdvojeni oglasi
          </h2>
          <p className="text-lg text-gray-600">
            Najnoviji i najpopularniji oglasi na platformi
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredListings.map((listing) => (
            <Link key={listing.id} href={`/listings/${listing.id}`}>
              <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer group">
                <div className="relative aspect-[4/3] overflow-hidden rounded-t-lg">
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">Slika vozila</span>
                  </div>
                  {/* Price badge */}
                  <div className="absolute top-2 right-2 bg-white rounded-full px-3 py-1 shadow-sm">
                    <span className="font-bold text-gray-900">
                      {formatPrice(listing.price, listing.currency)}
                    </span>
                  </div>
                </div>

                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {listing.title}
                  </h3>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{listing.year}</span>
                    </div>

                    <div className="flex items-center">
                      <Gauge className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{formatMileage(listing.mileageKm)}</span>
                    </div>

                    <div className="flex items-center">
                      <Fuel className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{listing.fuel}</span>
                    </div>

                    <div className="flex items-center">
                      <Settings className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{listing.transmission}</span>
                    </div>

                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{listing.location.city}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link href="/listings">
            <span className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors cursor-pointer">
              Pogledaj sve oglase
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}