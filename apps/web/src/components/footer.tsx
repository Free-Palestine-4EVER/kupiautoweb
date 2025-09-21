import Link from 'next/link'
import { Car, Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Car className="h-8 w-8 text-blue-400" />
              <span className="text-xl font-bold">Kupi Auto</span>
            </div>
            <p className="text-gray-300">
              Najveća tržnica vozila u Bosni i Hercegovini. Sigurno, brzo i povjerljivo.
            </p>
            <div className="flex space-x-4">
              <Facebook className="h-5 w-5 text-gray-400 hover:text-white cursor-pointer" />
              <Instagram className="h-5 w-5 text-gray-400 hover:text-white cursor-pointer" />
              <Twitter className="h-5 w-5 text-gray-400 hover:text-white cursor-pointer" />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Brzi linkovi</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/listings" className="text-gray-300 hover:text-white">
                  Svi oglasi
                </Link>
              </li>
              <li>
                <Link href="/sell" className="text-gray-300 hover:text-white">
                  Objavi oglas
                </Link>
              </li>
              <li>
                <Link href="/search-playground" className="text-gray-300 hover:text-white">
                  Pametna pretraga
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-300 hover:text-white">
                  O nama
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Kategorije</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/listings?category=car" className="text-gray-300 hover:text-white">
                  Automobili
                </Link>
              </li>
              <li>
                <Link href="/listings?category=motorcycle" className="text-gray-300 hover:text-white">
                  Motocikli
                </Link>
              </li>
              <li>
                <Link href="/listings?category=van" className="text-gray-300 hover:text-white">
                  Komercijalna vozila
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Kontakt</h3>
            <ul className="space-y-2">
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-gray-400" />
                <span className="text-gray-300">info@kupi-auto.ba</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-gray-400" />
                <span className="text-gray-300">+387 33 123 456</span>
              </li>
              <li className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span className="text-gray-300">Sarajevo, BiH</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-400 text-sm">
            © 2024 Kupi Auto. Sva prava zadržana.
          </div>
          <div className="flex space-x-6 text-sm text-gray-400 mt-4 md:mt-0">
            <Link href="/legal/terms" className="hover:text-white">
              Uslovi korišćenja
            </Link>
            <Link href="/legal/privacy" className="hover:text-white">
              Politika privatnosti
            </Link>
            <Link href="/legal/cookies" className="hover:text-white">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}