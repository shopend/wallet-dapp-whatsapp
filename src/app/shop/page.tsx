'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Search, SlidersHorizontal, X, Star, Layers, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CATEGORIES } from '@/types'

interface Product {
  id: string
  title: string
  price: number
  previewImages: string[]
  designer: { name: string }
  category: string
  _count?: { reviews: number }
}

export default function ShopPage() {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get('category') || ''

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(initialCategory)
  const [showFilters, setShowFilters] = useState(false)
  const [sort, setSort] = useState('popular')

  useEffect(() => {
    fetchProducts()
  }, [category, sort])

  useEffect(() => {
    setCategory(searchParams.get('category') || '')
  }, [searchParams])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (category) params.set('category', category)
      if (search) params.set('search', search)
      params.set('printOnly', 'true') // Only show products available for printing

      const res = await fetch(`/api/designs?${params}`)
      const data = await res.json()
      setProducts(
        data.designs?.map((d: Product & { previewImages: string | string[] }) => ({
          ...d,
          previewImages:
            typeof d.previewImages === 'string'
              ? JSON.parse(d.previewImages)
              : d.previewImages,
        })) || []
      )
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchProducts()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Shop</h1>
                <p className="text-gray-500 mt-1">
                  {category ? `${category}` : 'All Products'}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 md:hidden"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </Button>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-gray-50"
                />
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar Filters - Desktop */}
          <div className="hidden md:block w-64 flex-shrink-0">
            <div className="bg-white rounded-xl p-6 sticky top-24">
              <h3 className="font-semibold text-gray-900 mb-4">Categories</h3>
              <div className="space-y-2">
                <button
                  onClick={() => setCategory('')}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    !category
                      ? 'bg-emerald-100 text-emerald-700 font-medium'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                >
                  All Products
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat === category ? '' : cat)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                      category === cat
                        ? 'bg-emerald-100 text-emerald-700 font-medium'
                        : 'hover:bg-gray-100 text-gray-600'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="border-t mt-6 pt-6">
                <h3 className="font-semibold text-gray-900 mb-4">Sort By</h3>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="popular">Most Popular</option>
                  <option value="new">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Mobile Filters */}
          {showFilters && (
            <div className="fixed inset-0 bg-black/50 z-50 md:hidden">
              <div className="absolute right-0 top-0 bottom-0 w-80 bg-white p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-lg">Filters</h3>
                  <button onClick={() => setShowFilters(false)}>
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="space-y-2 mb-6">
                  <button
                    onClick={() => {
                      setCategory('')
                      setShowFilters(false)
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg ${
                      !category ? 'bg-emerald-100 text-emerald-700' : 'hover:bg-gray-100'
                    }`}
                  >
                    All Products
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setCategory(cat)
                        setShowFilters(false)
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg ${
                        category === cat
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Product Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {[...Array(9)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl overflow-hidden animate-pulse"
                  >
                    <div className="aspect-square bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                      <div className="h-5 bg-gray-200 rounded w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShoppingBag className="w-12 h-12 text-gray-400" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  No products found
                </h2>
                <p className="text-gray-600 mb-4">
                  {search || category
                    ? 'Try adjusting your search or filters'
                    : 'Check back soon for new products!'}
                </p>
                {(search || category) && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch('')
                      setCategory('')
                      fetchProducts()
                    }}
                  >
                    Clear filters
                  </Button>
                )}
              </div>
            ) : (
              <>
                <p className="text-gray-500 mb-6">
                  {products.length} product{products.length !== 1 ? 's' : ''}
                </p>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {products.map((product) => (
                    <Link
                      key={product.id}
                      href={`/shop/${product.id}`}
                      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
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
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-1">
                          {product.title}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          by {product.designer.name}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <p className="text-lg font-bold text-emerald-600">
                            ${product.price.toFixed(2)}
                          </p>
                          {product._count?.reviews && product._count.reviews > 0 && (
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                              <span className="text-sm text-gray-500">
                                {product._count.reviews}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
