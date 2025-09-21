'use client'

import { Card, CardContent } from '@kupi-auto/ui'
import { Car, Bike, Truck, TrendingUp, Users, Shield } from 'lucide-react'
import Link from 'next/link'

export function CategoryCards() {
  const categories = [
    {
      id: 'car',
      title: 'Automobili',
      description: 'Najveći izbor rabljenih automobila',
      icon: Car,
      count: '2,847',
      href: '/listings?category=car',
      color: 'bg-blue-50 text-blue-600 border-blue-200'
    },
    {
      id: 'motorcycle',
      title: 'Motocikli',
      description: 'Motocikli, skuteri i ATV vozila',
      icon: Bike,
      count: '432',
      href: '/listings?category=motorcycle',
      color: 'bg-green-50 text-green-600 border-green-200'
    },
    {
      id: 'van',
      title: 'Komercijalna vozila',
      description: 'Dostavna i komercijalna vozila',
      icon: Truck,
      count: '651',
      href: '/listings?category=van',
      color: 'bg-orange-50 text-orange-600 border-orange-200'
    }
  ]

  const features = [
    {
      icon: TrendingUp,
      title: 'Tržišne cijene',
      description: 'Pravedne cijene na osnovu tržišnih analiza'
    },
    {
      icon: Users,
      title: 'Provjereni prodavci',
      description: 'Svi prodavci su verificirani'
    },
    {
      icon: Shield,
      title: 'Sigurna kupovina',
      description: 'Zaštićeni plaćanje i prenos vlasništva'
    }
  ]

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Categories */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Kategorije vozila
          </h2>
          <p className="text-lg text-gray-600">
            Pronađi vozilo koje odgovara tvojim potrebama
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {categories.map((category) => (
            <Link key={category.id} href={category.href}>
              <Card className={`hover:shadow-lg transition-all duration-200 border-2 ${category.color} cursor-pointer group`}>
                <CardContent className="p-6 text-center">
                  <div className="mb-4">
                    <div className={`w-16 h-16 mx-auto rounded-full ${category.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <category.icon className="h-8 w-8" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {category.title}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {category.description}
                  </p>
                  <div className="text-2xl font-bold text-gray-900">
                    {category.count}
                  </div>
                  <div className="text-sm text-gray-500">
                    dostupnih oglasa
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="text-center">
              <div className="w-12 h-12 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <feature.icon className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}