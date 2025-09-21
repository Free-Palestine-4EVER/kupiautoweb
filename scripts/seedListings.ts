#!/usr/bin/env tsx

import { initializeApp, getApps } from 'firebase/app'
import { getFirestore, collection, addDoc, serverTimestamp, GeoPoint } from 'firebase/firestore'
import type {
  ListingCategory,
  FuelType,
  TransmissionType,
  ConditionType,
  BihCity
} from '@kupi-auto/types'

// Firebase config
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// Initialize Firebase
const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig)
const db = getFirestore(app)

// BiH cities with coordinates
const CITY_COORDINATES: Record<BihCity, { lat: number; lng: number }> = {
  'Sarajevo': { lat: 43.8563, lng: 18.4131 },
  'Banja Luka': { lat: 44.7586, lng: 17.1953 },
  'Mostar': { lat: 43.3438, lng: 17.8078 },
  'Tuzla': { lat: 44.5386, lng: 18.6708 },
  'Zenica': { lat: 44.2033, lng: 17.9061 },
  'Bihać': { lat: 44.8167, lng: 15.8708 },
  'Bijeljina': { lat: 44.7589, lng: 19.2142 },
  'Prijedor': { lat: 44.9742, lng: 16.7097 },
  'Doboj': { lat: 44.7317, lng: 18.0856 },
  'Travnik': { lat: 44.2286, lng: 17.6656 },
  'Goražde': { lat: 43.6681, lng: 18.9781 },
  'Trebinje': { lat: 42.7117, lng: 18.3439 },
}

// Sample listings data
const sampleListings = [
  {
    title: "VW Golf 6 1.6 TDI",
    maker: "Volkswagen",
    model: "Golf 6",
    category: "car" as ListingCategory,
    bodyType: "Hatchback",
    year: 2012,
    mileageKm: 175000,
    fuel: "Diesel" as FuelType,
    transmission: "Manual" as TransmissionType,
    condition: "Used" as ConditionType,
    price: 10900,
    currency: "BAM",
    city: "Tuzla" as BihCity,
    description: "Redovno održavan automobil, bez većih kvarova. Kompletan servis izvršen. Registrovan do kraja godine.",
    images: []
  },
  {
    title: "Škoda Octavia 2.0 TDI",
    maker: "Škoda",
    model: "Octavia",
    category: "car" as ListingCategory,
    bodyType: "Sedan",
    year: 2016,
    mileageKm: 145000,
    fuel: "Diesel" as FuelType,
    transmission: "Manual" as TransmissionType,
    condition: "Used" as ConditionType,
    price: 16900,
    currency: "BAM",
    city: "Banja Luka" as BihCity,
    description: "Odličan automobil, uvoz iz Njemačke. Kompletna dokumentacija. Veliki servis uradjen.",
    images: []
  },
  {
    title: "Mercedes Vito 111 CDI",
    maker: "Mercedes-Benz",
    model: "Vito",
    category: "van" as ListingCategory,
    bodyType: "Van",
    year: 2015,
    mileageKm: 220000,
    fuel: "Diesel" as FuelType,
    transmission: "Manual" as TransmissionType,
    condition: "Used" as ConditionType,
    price: 21900,
    currency: "BAM",
    city: "Zenica" as BihCity,
    description: "Komercijalno vozilo u odličnom stanju. Idealno za dostavu i transport.",
    images: []
  },
  {
    title: "Yamaha MT-07",
    maker: "Yamaha",
    model: "MT-07",
    category: "motorcycle" as ListingCategory,
    year: 2019,
    mileageKm: 18000,
    fuel: "Petrol" as FuelType,
    transmission: "Manual" as TransmissionType,
    condition: "Used" as ConditionType,
    price: 11500,
    currency: "BAM",
    city: "Mostar" as BihCity,
    description: "Odlican motocikl, malo vožen. Garažiran, kompletna oprema.",
    images: []
  },
  {
    title: "BMW 320d xDrive",
    maker: "BMW",
    model: "3 Series",
    category: "car" as ListingCategory,
    bodyType: "Sedan",
    year: 2017,
    mileageKm: 95000,
    fuel: "Diesel" as FuelType,
    transmission: "Automatic" as TransmissionType,
    condition: "Used" as ConditionType,
    price: 28500,
    currency: "BAM",
    city: "Sarajevo" as BihCity,
    description: "Luxury sedan sa automatskim menjačem. xDrive sistem. Kompletna oprema.",
    images: []
  }
]

// Generate additional random listings
function generateRandomListings(count: number) {
  const makers = ["Volkswagen", "Škoda", "BMW", "Mercedes-Benz", "Audi", "Opel", "Renault", "Peugeot", "Toyota", "Ford"]
  const models = ["Golf", "Octavia", "A3", "C-Class", "Focus", "Corolla", "Megane", "308", "Astra", "Insignia"]
  const cities = Object.keys(CITY_COORDINATES) as BihCity[]
  const fuels: FuelType[] = ["Petrol", "Diesel", "Electric", "Hybrid"]
  const transmissions: TransmissionType[] = ["Manual", "Automatic"]
  const conditions: ConditionType[] = ["Used", "New"]
  const categories: ListingCategory[] = ["car", "motorcycle", "van"]

  const listings = []

  for (let i = 0; i < count; i++) {
    const maker = makers[Math.floor(Math.random() * makers.length)]
    const model = models[Math.floor(Math.random() * models.length)]
    const category = categories[Math.floor(Math.random() * categories.length)]
    const city = cities[Math.floor(Math.random() * cities.length)]
    const year = 2010 + Math.floor(Math.random() * 14) // 2010-2024
    const mileage = 10000 + Math.floor(Math.random() * 300000) // 10k-310k km
    const basePrice = category === 'motorcycle' ? 5000 : (category === 'van' ? 15000 : 10000)
    const price = basePrice + Math.floor(Math.random() * 50000)

    listings.push({
      title: `${maker} ${model}`,
      maker,
      model,
      category,
      bodyType: category === 'car' ? 'Sedan' : (category === 'van' ? 'Van' : undefined),
      year,
      mileageKm: mileage,
      fuel: fuels[Math.floor(Math.random() * fuels.length)],
      transmission: transmissions[Math.floor(Math.random() * transmissions.length)],
      condition: conditions[Math.floor(Math.random() * conditions.length)],
      price,
      currency: "BAM",
      city,
      description: `Odličan ${maker} ${model} u dobrom stanju. Redovan servis i održavanje.`,
      images: []
    })
  }

  return listings
}

async function seedListings() {
  console.log('🌱 Starting listings seeding...')

  // Combine sample listings with generated ones
  const allListings = [...sampleListings, ...generateRandomListings(25)]

  try {
    let seededCount = 0

    for (const listingData of allListings) {
      const cityCoords = CITY_COORDINATES[listingData.city]

      // Create the listing document
      const listing = {
        title: listingData.title,
        maker: listingData.maker,
        model: listingData.model,
        category: listingData.category,
        bodyType: listingData.bodyType,
        year: listingData.year,
        mileageKm: listingData.mileageKm,
        fuel: listingData.fuel,
        transmission: listingData.transmission,
        condition: listingData.condition,
        price: listingData.price,
        currency: listingData.currency,
        location: {
          geo: new GeoPoint(cityCoords.lat, cityCoords.lng),
          city: listingData.city,
          country: "Bosnia and Herzegovina"
        },
        images: listingData.images,
        description: listingData.description,
        ownerId: "demo-user-id", // In production, this would be actual user IDs
        status: "approved",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }

      await addDoc(collection(db, 'listings'), listing)
      seededCount++

      if (seededCount % 5 === 0) {
        console.log(`📝 Seeded ${seededCount}/${allListings.length} listings...`)
      }
    }

    console.log('🎉 Listings seeding completed successfully!')
    console.log(`📊 Seeded ${seededCount} listings`)

    // Print summary by category
    const summary = allListings.reduce((acc, listing) => {
      acc[listing.category] = (acc[listing.category] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    console.log('📈 Summary by category:')
    Object.entries(summary).forEach(([category, count]) => {
      console.log(`   ${category}: ${count} listings`)
    })

  } catch (error) {
    console.error('❌ Error seeding listings:', error)
    process.exit(1)
  }
}

// Run the seeder
if (require.main === module) {
  seedListings()
    .then(() => {
      console.log('🏁 Listings seeding process finished')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Listings seeding failed:', error)
      process.exit(1)
    })
}

export { seedListings }