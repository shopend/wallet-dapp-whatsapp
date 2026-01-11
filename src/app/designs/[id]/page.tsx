'use client'

import { useState, useEffect, use } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  Download,
  Printer,
  Star,
  ShoppingCart,
  MapPin,
  Clock,
  Box,
  ChevronLeft,
  ChevronRight,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'
import { MATERIALS, COLORS } from '@/types'

interface Design {
  id: string
  title: string
  description: string
  price: number
  digitalPrice?: number
  category: string
  tags: string[]
  modelFile: string
  previewImages: string[]
  downloadCount: number
  printCount: number
  allowDigitalSale: boolean
  allowPrintSale: boolean
  filamentType?: string
  printTime?: number
  weight?: number
  dimensions?: { width: number; height: number; depth: number }
  infillPercent?: number
  supportsNeeded: boolean
  designer: {
    id: string
    name: string
    avatar?: string
    bio?: string
    isDesigner: boolean
    isPrinter: boolean
  }
  reviews: Array<{
    id: string
    rating: number
    comment?: string
    user: { id: string; name: string; avatar?: string }
    createdAt: string
  }>
}

export default function DesignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: session } = useSession()
  const router = useRouter()

  const [design, setDesign] = useState<Design | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentImage, setCurrentImage] = useState(0)
  const [orderType, setOrderType] = useState<'digital' | 'printed'>('printed')
  const [selectedMaterial, setSelectedMaterial] = useState('PLA')
  const [selectedColor, setSelectedColor] = useState('White')
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)

  useEffect(() => {
    fetchDesign()
  }, [id])

  const fetchDesign = async () => {
    try {
      const res = await fetch(`/api/designs/${id}`)
      if (!res.ok) throw new Error('Design not found')
      const data = await res.json()
      setDesign(data)

      // Set default order type based on what's available
      if (!data.allowPrintSale && data.allowDigitalSale) {
        setOrderType('digital')
      }
    } catch (error) {
      console.error('Error fetching design:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    if (!session) {
      router.push('/login?callbackUrl=' + encodeURIComponent(`/designs/${id}`))
      return
    }

    setAddingToCart(true)
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          designId: id,
          quantity,
          orderType,
          material: orderType === 'printed' ? selectedMaterial : undefined,
          color: orderType === 'printed' ? selectedColor : undefined,
        }),
      })

      if (res.ok) {
        router.push('/cart')
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
    } finally {
      setAddingToCart(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!design) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Design not found
          </h1>
          <Link href="/marketplace" className="text-blue-600 hover:underline">
            Back to marketplace
          </Link>
        </div>
      </div>
    )
  }

  const averageRating =
    design.reviews.length > 0
      ? design.reviews.reduce((acc, r) => acc + r.rating, 0) /
        design.reviews.length
      : 0

  const price =
    orderType === 'digital' ? design.digitalPrice || design.price : design.price

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link
            href="/marketplace"
            className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to marketplace
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Images */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-white rounded-xl overflow-hidden">
              <Image
                src={design.previewImages[currentImage] || '/placeholder-design.png'}
                alt={design.title}
                fill
                className="object-contain"
              />

              {design.previewImages.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setCurrentImage((prev) =>
                        prev === 0 ? design.previewImages.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() =>
                      setCurrentImage((prev) =>
                        prev === design.previewImages.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {design.previewImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {design.previewImages.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImage(index)}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 ${
                      currentImage === index
                        ? 'border-blue-600'
                        : 'border-transparent'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${design.title} ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <span className="text-blue-600 text-sm font-medium">
                {design.category}
              </span>
              <h1 className="text-3xl font-bold text-gray-900 mt-1">
                {design.title}
              </h1>

              <div className="flex items-center gap-4 mt-3">
                {design.reviews.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-400 fill-current" />
                    <span className="font-medium">{averageRating.toFixed(1)}</span>
                    <span className="text-gray-500">
                      ({design.reviews.length} reviews)
                    </span>
                  </div>
                )}
                <span className="text-gray-500">
                  {design.downloadCount + design.printCount} sales
                </span>
              </div>
            </div>

            {/* Designer */}
            <Link
              href={`/users/${design.designer.id}`}
              className="flex items-center gap-3 p-3 bg-white rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-medium">
                  {design.designer.name.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {design.designer.name}
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  {design.designer.isDesigner && (
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" /> Designer
                    </span>
                  )}
                  {design.designer.isPrinter && (
                    <span className="flex items-center gap-1">
                      <Printer className="w-3 h-3" /> Printer
                    </span>
                  )}
                </div>
              </div>
            </Link>

            {/* Order Type Selection */}
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="flex gap-2">
                  {design.allowDigitalSale && (
                    <button
                      onClick={() => setOrderType('digital')}
                      className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                        orderType === 'digital'
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Download className="w-5 h-5 mx-auto mb-1" />
                      <p className="font-medium">Digital Download</p>
                      <p className="text-sm text-gray-500">
                        {formatCurrency(design.digitalPrice || design.price)}
                      </p>
                    </button>
                  )}
                  {design.allowPrintSale && (
                    <button
                      onClick={() => setOrderType('printed')}
                      className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                        orderType === 'printed'
                          ? 'border-purple-600 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Printer className="w-5 h-5 mx-auto mb-1" />
                      <p className="font-medium">Printed Product</p>
                      <p className="text-sm text-gray-500">
                        From {formatCurrency(design.price)}
                      </p>
                    </button>
                  )}
                </div>

                {/* Print Options */}
                {orderType === 'printed' && (
                  <div className="space-y-3 pt-2 border-t">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Material
                      </label>
                      <select
                        value={selectedMaterial}
                        onChange={(e) => setSelectedMaterial(e.target.value)}
                        className="w-full p-2 border rounded-lg"
                      >
                        {MATERIALS.map((mat) => (
                          <option key={mat} value={mat}>
                            {mat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Color
                      </label>
                      <select
                        value={selectedColor}
                        onChange={(e) => setSelectedColor(e.target.value)}
                        className="w-full p-2 border rounded-lg"
                      >
                        {COLORS.map((color) => (
                          <option key={color} value={color}>
                            {color}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 border rounded-lg hover:bg-gray-50"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                      }
                      className="w-20 text-center p-2 border rounded-lg"
                    />
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-10 border rounded-lg hover:bg-gray-50"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-lg font-medium text-gray-700">Total:</span>
                  <span className="text-2xl font-bold text-gray-900">
                    {formatCurrency(price * quantity)}
                  </span>
                </div>

                <Button
                  onClick={handleAddToCart}
                  loading={addingToCart}
                  className="w-full"
                  size="lg"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
              </CardContent>
            </Card>

            {/* Print Specs */}
            {(design.weight || design.printTime || design.dimensions) && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Print Specifications
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {design.weight && (
                      <div className="flex items-center gap-2">
                        <Box className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Weight:</span>
                        <span className="font-medium">{design.weight}g</span>
                      </div>
                    )}
                    {design.printTime && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Print Time:</span>
                        <span className="font-medium">
                          ~{Math.round(design.printTime / 60)}h
                        </span>
                      </div>
                    )}
                    {design.dimensions && (
                      <div className="flex items-center gap-2 col-span-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Size:</span>
                        <span className="font-medium">
                          {design.dimensions.width} x {design.dimensions.height} x{' '}
                          {design.dimensions.depth} mm
                        </span>
                      </div>
                    )}
                    {design.filamentType && (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">Material:</span>
                        <span className="font-medium">{design.filamentType}</span>
                      </div>
                    )}
                    {design.infillPercent && (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">Infill:</span>
                        <span className="font-medium">{design.infillPercent}%</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="mt-8">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Description
              </h2>
              <div className="prose prose-gray max-w-none">
                <p className="whitespace-pre-wrap">{design.description}</p>
              </div>

              {design.tags.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="font-medium text-gray-900 mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {design.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/marketplace?search=${encodeURIComponent(tag)}`}
                        className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm hover:bg-gray-200"
                      >
                        {tag}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Reviews */}
        <div className="mt-8">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Reviews ({design.reviews.length})
              </h2>

              {design.reviews.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No reviews yet. Be the first to review this design!
                </p>
              ) : (
                <div className="space-y-4">
                  {design.reviews.map((review) => (
                    <div key={review.id} className="border-b pb-4 last:border-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="font-medium text-gray-600">
                            {review.user.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {review.user.name}
                          </p>
                          <div className="flex items-center gap-2">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < review.rating
                                      ? 'text-yellow-400 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-500">
                              {formatDate(review.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-gray-700 ml-13">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
