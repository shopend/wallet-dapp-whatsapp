import Link from 'next/link'
import Image from 'next/image'
import {
  Truck,
  Shield,
  ArrowRight,
  Sparkles,
  Layers,
  Palette,
  Home,
  Gamepad2,
  Gift,
  Star,
} from 'lucide-react'

const categories = [
  { name: 'Art & Sculptures', icon: Palette, href: '/shop?category=Art', color: 'bg-rose-100 text-rose-600' },
  { name: 'Home Decor', icon: Home, href: '/shop?category=Home', color: 'bg-amber-100 text-amber-600' },
  { name: 'Gadgets', icon: Gamepad2, href: '/shop?category=Gadgets', color: 'bg-blue-100 text-blue-600' },
  { name: 'Toys & Games', icon: Gift, href: '/shop?category=Toys', color: 'bg-purple-100 text-purple-600' },
]

const featuredProducts = [
  {
    id: '1',
    name: 'Geometric Vase Collection',
    price: 29.99,
    image: '/placeholder-design.png',
    category: 'Home Decor',
    rating: 4.8,
  },
  {
    id: '2',
    name: 'Dragon Sculpture',
    price: 49.99,
    image: '/placeholder-design.png',
    category: 'Art',
    rating: 4.9,
  },
  {
    id: '3',
    name: 'Phone Stand Pro',
    price: 14.99,
    image: '/placeholder-design.png',
    category: 'Gadgets',
    rating: 4.7,
  },
  {
    id: '4',
    name: 'Puzzle Cube Set',
    price: 19.99,
    image: '/placeholder-design.png',
    category: 'Toys',
    rating: 4.6,
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - Clean E-commerce Style */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                Unique 3D Printed Products
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Discover Unique
                <span className="text-emerald-600"> Creations</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8 max-w-lg">
                Shop one-of-a-kind 3D printed products. From stunning art pieces to
                practical gadgets, find something special for every occasion.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/shop"
                  className="bg-emerald-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-emerald-700 transition-colors inline-flex items-center justify-center gap-2"
                >
                  Shop Now
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/shop?sort=new"
                  className="bg-white text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-colors border border-gray-200"
                >
                  New Arrivals
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-3xl blur-2xl opacity-20" />
              <div className="relative bg-white rounded-3xl p-8 shadow-xl">
                <div className="grid grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center"
                    >
                      <Layers className="w-12 h-12 text-gray-400" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              Shop by Category
            </h2>
            <Link
              href="/shop"
              className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={cat.href}
                className="group bg-gray-50 rounded-2xl p-6 hover:bg-gray-100 transition-colors text-center"
              >
                <div
                  className={`w-16 h-16 ${cat.color} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}
                >
                  <cat.icon className="w-8 h-8" />
                </div>
                <h3 className="font-semibold text-gray-900">{cat.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              Featured Products
            </h2>
            <Link
              href="/shop?sort=popular"
              className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/shop/${product.id}`}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow"
              >
                <div className="aspect-square bg-gray-100 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Layers className="w-16 h-16 text-gray-300" />
                  </div>
                  <div className="absolute top-3 left-3">
                    <span className="bg-white/90 backdrop-blur-sm text-xs font-medium px-2 py-1 rounded-full text-gray-600">
                      {product.category}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-1 mt-1 mb-2">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm text-gray-600">{product.rating}</span>
                  </div>
                  <p className="text-lg font-bold text-emerald-600">
                    ${product.price}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-12 bg-white border-t border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Truck className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Fast Shipping</h3>
              <p className="text-sm text-gray-500">Local printing, quick delivery</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Shield className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Quality Assured</h3>
              <p className="text-sm text-gray-500">Verified before shipping</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Unique Items</h3>
              <p className="text-sm text-gray-500">One-of-a-kind designs</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Palette className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Customizable</h3>
              <p className="text-sm text-gray-500">Choose colors & materials</p>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals Banner */}
      <section className="py-16 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="md:flex items-center justify-between">
            <div className="mb-6 md:mb-0">
              <h2 className="text-3xl md:text-4xl font-bold mb-2">
                New Arrivals Every Week
              </h2>
              <p className="text-emerald-100 text-lg">
                Fresh designs from talented creators worldwide
              </p>
            </div>
            <Link
              href="/shop?sort=new"
              className="inline-flex items-center gap-2 bg-white text-emerald-600 px-8 py-4 rounded-xl font-semibold hover:bg-emerald-50 transition-colors"
            >
              Shop New Arrivals
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                  <Layers className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl text-white">Graphoam</span>
              </div>
              <p className="text-sm">
                Your destination for unique 3D printed products.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Shop</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/shop" className="hover:text-white">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Art" className="hover:text-white">
                    Art & Sculptures
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Home" className="hover:text-white">
                    Home Decor
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Gadgets" className="hover:text-white">
                    Gadgets
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Account</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/orders" className="hover:text-white">
                    My Orders
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-white">
                    My Account
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-white">
                    Shopping Cart
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Creators</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/for-designers" className="hover:text-white">
                    Sell Your Designs
                  </Link>
                </li>
                <li>
                  <Link href="/for-printers" className="hover:text-white">
                    Become a Printer
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2024 Graphoam. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
