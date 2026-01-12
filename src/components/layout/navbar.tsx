'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import {
  Menu,
  X,
  ShoppingCart,
  User,
  Package,
  LogOut,
  ChevronDown,
  Search,
  Layers,
} from 'lucide-react'

export function Navbar() {
  const { data: session, status } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-gray-900">Graphoam</span>
            </Link>
          </div>

          {/* Desktop Navigation - Shop focused */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              href="/shop"
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              Shop
            </Link>
            <Link
              href="/shop?category=Art"
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              Art
            </Link>
            <Link
              href="/shop?category=Home"
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              Home
            </Link>
            <Link
              href="/shop?category=Gadgets"
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              Gadgets
            </Link>
            <Link
              href="/shop?category=Toys"
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              Toys
            </Link>
          </div>

          {/* Search */}
          <div className="hidden lg:flex items-center flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-full bg-gray-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
              />
            </div>
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center space-x-4">
            {status === 'loading' ? (
              <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
            ) : session ? (
              <>
                <Link
                  href="/cart"
                  className="p-2 text-gray-600 hover:text-gray-900 relative"
                >
                  <ShoppingCart className="w-6 h-6" />
                </Link>
                <Link
                  href="/orders"
                  className="p-2 text-gray-600 hover:text-gray-900"
                >
                  <Package className="w-6 h-6" />
                </Link>

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {session.user.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-600" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border py-2 z-50">
                      <div className="px-4 py-2 border-b">
                        <p className="font-medium text-gray-900">{session.user.name}</p>
                        <p className="text-sm text-gray-500">{session.user.email}</p>
                      </div>
                      <Link
                        href="/account"
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-50"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User className="w-4 h-4" />
                        <span>My Account</span>
                      </Link>
                      <Link
                        href="/orders"
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-50"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Package className="w-4 h-4" />
                        <span>My Orders</span>
                      </Link>
                      <div className="border-t my-1"></div>
                      <Link
                        href="/for-designers"
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-50 text-gray-500"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <span className="text-sm">Sell your designs</span>
                      </Link>
                      <Link
                        href="/for-printers"
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-50 text-gray-500"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <span className="text-sm">Offer print services</span>
                      </Link>
                      <div className="border-t my-1"></div>
                      <button
                        onClick={() => {
                          signOut({ callbackUrl: '/' })
                          setUserMenuOpen(false)
                        }}
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-50 w-full text-red-600"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 font-medium"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {session && (
              <Link href="/cart" className="p-2 text-gray-600">
                <ShoppingCart className="w-6 h-6" />
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-600"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-white">
          <div className="px-4 py-4 space-y-3">
            {/* Mobile Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-full bg-gray-50 text-sm"
              />
            </div>

            <Link
              href="/shop"
              className="block text-gray-900 font-semibold py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Shop All
            </Link>
            <Link
              href="/shop?category=Art"
              className="block text-gray-600 hover:text-gray-900 py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Art
            </Link>
            <Link
              href="/shop?category=Home"
              className="block text-gray-600 hover:text-gray-900 py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/shop?category=Gadgets"
              className="block text-gray-600 hover:text-gray-900 py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Gadgets
            </Link>
            <Link
              href="/shop?category=Toys"
              className="block text-gray-600 hover:text-gray-900 py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Toys
            </Link>

            <div className="border-t pt-3 mt-3">
              {session ? (
                <>
                  <Link
                    href="/orders"
                    className="block text-gray-600 hover:text-gray-900 py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    My Orders
                  </Link>
                  <Link
                    href="/account"
                    className="block text-gray-600 hover:text-gray-900 py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    My Account
                  </Link>
                  <button
                    onClick={() => {
                      signOut({ callbackUrl: '/' })
                      setMobileMenuOpen(false)
                    }}
                    className="block text-red-600 py-2"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="block text-gray-600 hover:text-gray-900 py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="block bg-emerald-600 text-white px-4 py-2 rounded-lg text-center font-medium mt-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
