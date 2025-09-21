'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { ListingCard, ListingCardSkeleton } from '@/components/listing-card'
import { listingService } from '@kupi-auto/lib'
import type { Listing, SearchFilters } from '@kupi-auto/types'
import { Button } from '@kupi-auto/ui'
import { Filter, Grid, List } from 'lucide-react'

export default function ListingsPage() {
  const searchParams = useSearchParams()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilters, setShowFilters] = useState(false)

  // Build search filters from URL params
  const filters: SearchFilters = {
    category: searchParams.get('category') as any || undefined,
    maker: searchParams.get('maker') || undefined,
    model: searchParams.get('model') || undefined,
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    minYear: searchParams.get('minYear') ? Number(searchParams.get('minYear')) : undefined,
    maxYear: searchParams.get('maxYear') ? Number(searchParams.get('maxYear')) : undefined,
    city: searchParams.get('city') || undefined,
    sortBy: (searchParams.get('sortBy') as any) || 'createdAt',
    sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
  }

  const loadListings = async (reset = false) => {
    try {
      setLoading(true)
      const result = await listingService.searchListings(filters, 1, 20)

      if (reset) {
        setListings(result.items)
      } else {
        setListings(prev => [...prev, ...result.items])
      }

      setHasMore(result.hasMore)
    } catch (error) {
      console.error('Error loading listings:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadListings(true)
  }, [searchParams])

  const loadMore = () => {
    if (!loading && hasMore) {
      loadListings(false)
    }
  }

  const getCategoryTitle = () => {
    switch (filters.category) {
      case 'car':
        return 'Automobili'
      case 'motorcycle':
        return 'Motocikli'
      case 'van':
        return 'Komercijalna vozila'
      default:
        return 'Svi oglasi'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{getCategoryTitle()}</h1>
              <p className="text-gray-600 mt-1">
                {loading ? 'Učitava se...' : `${listings.length} oglasa`}
              </p>
            </div>

            <div className="flex items-center space-x-4">
              {/* View Mode Toggle */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow' : ''}`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow' : ''}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Filter Toggle */}
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2"
              >
                <Filter className="w-4 h-4" />
                <span>Filteri</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          {showFilters && (
            <div className="w-80 bg-white rounded-lg shadow-sm p-6 h-fit">
              <h3 className="font-semibold text-lg mb-4">Filteri</h3>

              {/* Category Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Kategorija</label>
                <select
                  value={filters.category || ''}
                  onChange={(e) => {
                    const params = new URLSearchParams(searchParams.toString())
                    if (e.target.value) {
                      params.set('category', e.target.value)
                    } else {
                      params.delete('category')
                    }
                    window.history.pushState(null, '', `?${params.toString()}`)
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Sve kategorije</option>
                  <option value="car">Automobili</option>
                  <option value="motorcycle">Motocikli</option>
                  <option value="van">Komercijalna vozila</option>
                </select>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Cijena (BAM)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Od"
                    value={filters.minPrice || ''}
                    onChange={(e) => {
                      const params = new URLSearchParams(searchParams.toString())
                      if (e.target.value) {
                        params.set('minPrice', e.target.value)
                      } else {
                        params.delete('minPrice')
                      }
                      window.history.pushState(null, '', `?${params.toString()}`)
                    }}
                    className="p-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="number"
                    placeholder="Do"
                    value={filters.maxPrice || ''}
                    onChange={(e) => {
                      const params = new URLSearchParams(searchParams.toString())
                      if (e.target.value) {
                        params.set('maxPrice', e.target.value)
                      } else {
                        params.delete('maxPrice')
                      }
                      window.history.pushState(null, '', `?${params.toString()}`)
                    }}
                    className="p-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Year Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Godina proizvodnje</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Od"
                    value={filters.minYear || ''}
                    onChange={(e) => {
                      const params = new URLSearchParams(searchParams.toString())
                      if (e.target.value) {
                        params.set('minYear', e.target.value)
                      } else {
                        params.delete('minYear')
                      }
                      window.history.pushState(null, '', `?${params.toString()}`)
                    }}
                    className="p-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="number"
                    placeholder="Do"
                    value={filters.maxYear || ''}
                    onChange={(e) => {
                      const params = new URLSearchParams(searchParams.toString())
                      if (e.target.value) {
                        params.set('maxYear', e.target.value)
                      } else {
                        params.delete('maxYear')
                      }
                      window.history.pushState(null, '', `?${params.toString()}`)
                    }}
                    className="p-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Sort Options */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Sortiranje</label>
                <select
                  value={`${filters.sortBy}_${filters.sortOrder}`}
                  onChange={(e) => {
                    const [sortBy, sortOrder] = e.target.value.split('_')
                    const params = new URLSearchParams(searchParams.toString())
                    params.set('sortBy', sortBy)
                    params.set('sortOrder', sortOrder)
                    window.history.pushState(null, '', `?${params.toString()}`)
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                >
                  <option value="createdAt_desc">Najnovije</option>
                  <option value="createdAt_asc">Najstarije</option>
                  <option value="price_asc">Cijena: najjeftiniji</option>
                  <option value="price_desc">Cijena: najskuplji</option>
                  <option value="year_desc">Godina: najnoviji</option>
                  <option value="year_asc">Godina: najstariji</option>
                  <option value="mileage_asc">Kilometraža: najmanje</option>
                  <option value="mileage_desc">Kilometraža: najviše</option>
                </select>
              </div>

              {/* Clear Filters */}
              <Button
                variant="outline"
                onClick={() => {
                  window.history.pushState(null, '', '/listings')
                }}
                className="w-full"
              >
                Očisti filtere
              </Button>
            </div>
          )}

          {/* Listings Grid/List */}
          <div className="flex-1">
            {loading && listings.length === 0 ? (
              <div className={`grid gap-6 ${
                viewMode === 'grid'
                  ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                  : 'grid-cols-1'
              }`}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <ListingCardSkeleton key={i} />
                ))}
              </div>
            ) : listings.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Nema oglasa
                </h3>
                <p className="text-gray-600 mb-4">
                  Pokušajte promijeniti filtere pretraživanja.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    window.history.pushState(null, '', '/listings')
                  }}
                >
                  Očisti filtere
                </Button>
              </div>
            ) : (
              <>
                <div className={`grid gap-6 ${
                  viewMode === 'grid'
                    ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                    : 'grid-cols-1'
                }`}>
                  {listings.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      className={viewMode === 'list' ? 'flex-row' : ''}
                    />
                  ))}
                </div>

                {/* Load More Button */}
                {hasMore && (
                  <div className="text-center mt-8">
                    <Button
                      onClick={loadMore}
                      disabled={loading}
                      variant="outline"
                    >
                      {loading ? 'Učitava se...' : 'Učitaj više'}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}