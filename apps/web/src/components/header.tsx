'use client'

import Link from 'next/link'
import { Button } from '@kupi-auto/ui'
import { Car, User, Menu, Search } from 'lucide-react'
import { useAuth } from '@/providers/auth-provider'

export function Header() {
  const { user, signOut } = useAuth()

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <Car className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">Kupi Auto</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/listings" className="text-gray-700 hover:text-gray-900">
              Svi oglasi
            </Link>
            <Link href="/listings?category=car" className="text-gray-700 hover:text-gray-900">
              Automobili
            </Link>
            <Link href="/listings?category=motorcycle" className="text-gray-700 hover:text-gray-900">
              Motocikli
            </Link>
            <Link href="/listings?category=van" className="text-gray-700 hover:text-gray-900">
              Komercijalna vozila
            </Link>
          </nav>

          {/* Search Button - Mobile */}
          <div className="md:hidden">
            <Button variant="ghost" size="icon">
              <Search className="h-5 w-5" />
            </Button>
          </div>

          {/* User Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Link href="/sell">
                  <Button>Objavi oglas</Button>
                </Link>
                <div className="relative group">
                  <Button variant="ghost" className="flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>{user.displayName || 'Profil'}</span>
                  </Button>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Moj profil
                    </Link>
                    <Link
                      href="/profile/listings"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Moji oglasi
                    </Link>
                    <Link
                      href="/profile/favorites"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Omiljeni oglasi
                    </Link>
                    <Link
                      href="/chat"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Poruke
                    </Link>
                    <hr className="my-1" />
                    <button
                      onClick={() => signOut()}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Odjaviť se
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/signin">
                  <Button variant="ghost">Prijavi se</Button>
                </Link>
                <Link href="/auth/signup">
                  <Button>Registruj se</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}