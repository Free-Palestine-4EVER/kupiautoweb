import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  QueryConstraint,
  DocumentSnapshot,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import type {
  Listing,
  ListingInput,
  ListingCategory,
  ListingStatus,
  SearchFilters,
  PaginatedResult
} from '@kupi-auto/types'

const LISTINGS_COLLECTION = 'listings'

export class ListingService {
  private getListingsCollection() {
    if (!db) throw new Error('Firestore not initialized')
    return collection(db, LISTINGS_COLLECTION)
  }

  // Create a new listing
  async createListing(listingData: ListingInput, userId: string): Promise<string> {
    try {
      const now = serverTimestamp()
      const listing = {
        ...listingData,
        userId,
        status: 'active' as ListingStatus,
        createdAt: now,
        updatedAt: now,
        views: 0,
        favoriteCount: 0,
        isPromoted: false,
        promotedUntil: null,
      }

      const docRef = await addDoc(this.getListingsCollection(), listing)
      return docRef.id
    } catch (error) {
      console.error('Error creating listing:', error)
      throw new Error('Failed to create listing')
    }
  }

  // Get a single listing by ID
  async getListing(id: string): Promise<Listing | null> {
    try {
      if (!db) return null

      const docRef = doc(db, LISTINGS_COLLECTION, id)
      const docSnap = await getDoc(docRef)

      if (docSnap.exists()) {
        const data = docSnap.data()
        return {
          id: docSnap.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
          promotedUntil: data.promotedUntil?.toDate?.() || null,
        } as Listing
      }

      return null
    } catch (error) {
      console.error('Error getting listing:', error)
      throw new Error('Failed to get listing')
    }
  }

  // Update a listing
  async updateListing(id: string, updates: Partial<ListingInput>, userId: string): Promise<void> {
    try {
      if (!db) throw new Error('Firestore not initialized')

      // First verify the user owns this listing
      const listing = await this.getListing(id)
      if (!listing || listing.userId !== userId) {
        throw new Error('Unauthorized: Cannot update this listing')
      }

      const docRef = doc(db, LISTINGS_COLLECTION, id)
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error updating listing:', error)
      throw error
    }
  }

  // Delete a listing
  async deleteListing(id: string, userId: string): Promise<void> {
    try {
      if (!db) throw new Error('Firestore not initialized')

      // First verify the user owns this listing
      const listing = await this.getListing(id)
      if (!listing || listing.userId !== userId) {
        throw new Error('Unauthorized: Cannot delete this listing')
      }

      const docRef = doc(db, LISTINGS_COLLECTION, id)
      await deleteDoc(docRef)
    } catch (error) {
      console.error('Error deleting listing:', error)
      throw error
    }
  }

  // Search listings with filters
  async searchListings(
    filters: SearchFilters,
    page: number = 1,
    pageSize: number = 20,
    lastDoc?: DocumentSnapshot
  ): Promise<PaginatedResult<Listing>> {
    try {
      if (!db) return { items: [], hasMore: false, total: 0 }

      const constraints: QueryConstraint[] = []

      // Status filter - only show active listings by default
      constraints.push(where('status', '==', 'active'))

      // Category filter
      if (filters.category) {
        constraints.push(where('category', '==', filters.category))
      }

      // Price range filter
      if (filters.minPrice !== undefined) {
        constraints.push(where('price', '>=', filters.minPrice))
      }
      if (filters.maxPrice !== undefined) {
        constraints.push(where('price', '<=', filters.maxPrice))
      }

      // Year range filter
      if (filters.minYear !== undefined) {
        constraints.push(where('year', '>=', filters.minYear))
      }
      if (filters.maxYear !== undefined) {
        constraints.push(where('year', '<=', filters.maxYear))
      }

      // Maker filter
      if (filters.maker) {
        constraints.push(where('maker', '==', filters.maker))
      }

      // Model filter
      if (filters.model) {
        constraints.push(where('model', '==', filters.model))
      }

      // City filter
      if (filters.city) {
        constraints.push(where('city', '==', filters.city))
      }

      // Sorting
      const sortField = filters.sortBy || 'createdAt'
      const sortDirection = filters.sortOrder || 'desc'
      constraints.push(orderBy(sortField, sortDirection))

      // Pagination
      constraints.push(limit(pageSize))
      if (lastDoc) {
        constraints.push(startAfter(lastDoc))
      }

      const q = query(this.getListingsCollection(), ...constraints)
      const querySnapshot = await getDocs(q)

      const items: Listing[] = querySnapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
          promotedUntil: data.promotedUntil?.toDate?.() || null,
        } as Listing
      })

      return {
        items,
        hasMore: querySnapshot.docs.length === pageSize,
        total: querySnapshot.size,
        lastDoc: querySnapshot.docs[querySnapshot.docs.length - 1],
      }
    } catch (error) {
      console.error('Error searching listings:', error)
      throw new Error('Failed to search listings')
    }
  }

  // Get listings by user
  async getUserListings(userId: string, page: number = 1, pageSize: number = 20): Promise<PaginatedResult<Listing>> {
    try {
      if (!db) return { items: [], hasMore: false, total: 0 }

      const constraints: QueryConstraint[] = [
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      ]

      const q = query(this.getListingsCollection(), ...constraints)
      const querySnapshot = await getDocs(q)

      const items: Listing[] = querySnapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
          promotedUntil: data.promotedUntil?.toDate?.() || null,
        } as Listing
      })

      return {
        items,
        hasMore: querySnapshot.docs.length === pageSize,
        total: querySnapshot.size,
      }
    } catch (error) {
      console.error('Error getting user listings:', error)
      throw new Error('Failed to get user listings')
    }
  }

  // Increment view count
  async incrementViews(id: string): Promise<void> {
    try {
      if (!db) return

      const listing = await this.getListing(id)
      if (!listing) return

      const docRef = doc(db, LISTINGS_COLLECTION, id)
      await updateDoc(docRef, {
        views: (listing.views || 0) + 1,
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error incrementing views:', error)
    }
  }

  // Update listing status
  async updateListingStatus(id: string, status: ListingStatus, userId: string): Promise<void> {
    try {
      if (!db) throw new Error('Firestore not initialized')

      // Verify ownership
      const listing = await this.getListing(id)
      if (!listing || listing.userId !== userId) {
        throw new Error('Unauthorized: Cannot update this listing status')
      }

      const docRef = doc(db, LISTINGS_COLLECTION, id)
      await updateDoc(docRef, {
        status,
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error updating listing status:', error)
      throw error
    }
  }

  // Get featured/promoted listings
  async getFeaturedListings(limit: number = 10): Promise<Listing[]> {
    try {
      if (!db) return []

      const now = Timestamp.now()
      const constraints: QueryConstraint[] = [
        where('status', '==', 'active'),
        where('isPromoted', '==', true),
        where('promotedUntil', '>', now),
        orderBy('promotedUntil', 'desc'),
        orderBy('createdAt', 'desc')
      ]

      const q = query(this.getListingsCollection(), ...constraints)
      const querySnapshot = await getDocs(q)

      return querySnapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
          promotedUntil: data.promotedUntil?.toDate?.() || null,
        } as Listing
      })
    } catch (error) {
      console.error('Error getting featured listings:', error)
      return []
    }
  }
}

// Export singleton instance
export const listingService = new ListingService()