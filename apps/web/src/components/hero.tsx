'use client'

import { Button } from '@kupi-auto/ui'
import { Search, Car, Bike, Truck } from 'lucide-react'
import Link from 'next/link'

export function Hero() {
  return (
    <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Pronađi svoje
            <span className="text-blue-600"> savršeno vozilo</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Najveća tržnica rabljenih automobila, motocikala i komercijalnih vozila u Bosni i Hercegovini.
            Kupi ili prodaj svoj automobil brzo i sigurno.
          </p>

          {/* Quick Category Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto mb-8">
            <Link href="/listings?category=car">
              <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer group">
                <Car className="h-10 w-10 text-blue-600 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="font-semibold text-gray-900">Automobili</h3>
                <p className="text-sm text-gray-600">Pronađi svoj idealan auto</p>
              </div>
            </Link>

            <Link href="/listings?category=motorcycle">
              <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer group">
                <Bike className="h-10 w-10 text-blue-600 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="font-semibold text-gray-900">Motocikli</h3>
                <p className="text-sm text-gray-600">Motocikli i skuteri</p>
              </div>
            </Link>

            <Link href="/listings?category=van">
              <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer group">
                <Truck className="h-10 w-10 text-blue-600 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="font-semibold text-gray-900">Komercijalna</h3>
                <p className="text-sm text-gray-600">Dostavna i komercijalna vozila</p>
              </div>
            </Link>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/listings">
              <Button size="lg" className="w-full sm:w-auto">
                <Search className="h-5 w-5 mr-2" />
                Pregledaj oglase
              </Button>
            </Link>
            <Link href="/sell">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Objavi oglas
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}