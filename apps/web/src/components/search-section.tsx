'use client'

import { useState } from 'react'
import { Button, Input } from '@kupi-auto/ui'
import { Search, Filter, MapPin } from 'lucide-react'
import { aiSearchParser } from '@kupi-auto/lib'
import { useRouter } from 'next/navigation'

export function SearchSection() {
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const router = useRouter()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setIsSearching(true)

    try {
      // Parse the query using AI search parser
      const parseResult = aiSearchParser.parse(query)

      // Build search parameters
      const searchParams = new URLSearchParams()

      // Add original query
      searchParams.set('q', query)

      // Add parsed filters
      if (parseResult.filters.maker) {
        searchParams.set('maker', parseResult.filters.maker)
      }
      if (parseResult.filters.model) {
        searchParams.set('model', parseResult.filters.model)
      }
      if (parseResult.filters.priceMaxBAM) {
        searchParams.set('priceMax', parseResult.filters.priceMaxBAM.toString())
      }
      if (parseResult.filters.yearMin) {
        searchParams.set('yearMin', parseResult.filters.yearMin.toString())
      }
      if (parseResult.filters.yearMax) {
        searchParams.set('yearMax', parseResult.filters.yearMax.toString())
      }
      if (parseResult.filters.mileageMax) {
        searchParams.set('mileageMax', parseResult.filters.mileageMax.toString())
      }
      if (parseResult.filters.city) {
        searchParams.set('city', parseResult.filters.city)
      }
      if (parseResult.filters.radiusKm) {
        searchParams.set('radius', parseResult.filters.radiusKm.toString())
      }

      // Navigate to search results
      router.push(`/listings?${searchParams.toString()}`)
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <section className="bg-white py-12 border-b">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Pametna pretraga vozila
          </h2>
          <p className="text-gray-600">
            Opišite šta tražite prirodnim jezikom - npr. "golf 7 2015 do 120.000 km ispod 15.000 KM blizu Sarajeva"
          </p>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="Pretražite po marki, modelu, godini, cijeni, lokaciji..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-10 h-12 text-lg"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                size="lg"
                disabled={isSearching || !query.trim()}
                className="h-12 px-8"
              >
                {isSearching ? 'Pretražujem...' : 'Pretraži'}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-12 px-4"
                onClick={() => router.push('/listings')}
              >
                <Filter className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Popular Searches */}
          <div className="flex flex-wrap gap-2 justify-center">
            <span className="text-sm text-gray-500">Popularne pretrage:</span>
            {[
              'Golf 7 Sarajevo',
              'BMW 2015-2020',
              'Audi do 20.000 KM',
              'Motocikl Yamaha',
              'Mercedes Vito'
            ].map((search) => (
              <button
                key={search}
                type="button"
                onClick={() => setQuery(search)}
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
              >
                {search}
              </button>
            ))}
          </div>
        </form>
      </div>
    </section>
  )
}