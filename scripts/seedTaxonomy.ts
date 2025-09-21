#!/usr/bin/env tsx

import { initializeApp, getApps } from 'firebase/app'
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore'
import taxonomyData from '../packages/lib/src/data/taxonomy.json'

// Firebase config - you'll need to set these environment variables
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

async function seedTaxonomy() {
  console.log('🌱 Starting taxonomy seeding...')

  try {
    // Seed each category
    for (const [category, makers] of Object.entries(taxonomyData)) {
      console.log(`📝 Seeding ${category}...`)

      const docRef = doc(db, 'taxonomies', category)
      await setDoc(docRef, {
        category,
        makers,
        updatedAt: serverTimestamp(),
      })

      console.log(`✅ ${category} seeded successfully`)
    }

    console.log('🎉 Taxonomy seeding completed successfully!')
    console.log(`📊 Seeded ${Object.keys(taxonomyData).length} categories:`)

    for (const [category, makers] of Object.entries(taxonomyData)) {
      const makerCount = Object.keys(makers).length
      const modelCount = Object.values(makers).reduce((acc, models) => acc + models.length, 0)
      console.log(`   ${category}: ${makerCount} makers, ${modelCount} models`)
    }

  } catch (error) {
    console.error('❌ Error seeding taxonomy:', error)
    process.exit(1)
  }
}

// Run the seeder
if (require.main === module) {
  seedTaxonomy()
    .then(() => {
      console.log('🏁 Taxonomy seeding process finished')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Taxonomy seeding failed:', error)
      process.exit(1)
    })
}

export { seedTaxonomy }