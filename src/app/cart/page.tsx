'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  Trash2,
  ShoppingBag,
  Download,
  Printer,
  MapPin,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

interface CartItem {
  id: string
  quantity: number
  orderType: 'digital' | 'printed'
  material?: string
  color?: string
  design: {
    id: string
    title: string
    price: number
    digitalPrice?: number
    previewImages: string[]
    designer: { name: string }
  }
}

export default function CartPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [removing, setRemoving] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  const [shippingAddress, setShippingAddress] = useState('')
  const [userLocation, setUserLocation] = useState<{
    lat: number
    lng: number
  } | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/cart')
    } else if (status === 'authenticated') {
      fetchCart()
    }
  }, [status, router])

  const fetchCart = async () => {
    try {
      const res = await fetch('/api/cart')
      const data = await res.json()
      setCartItems(data || [])
    } catch (error) {
      console.error('Error fetching cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveItem = async (itemId: string) => {
    setRemoving(itemId)
    try {
      await fetch(`/api/cart/${itemId}`, { method: 'DELETE' })
      setCartItems((prev) => prev.filter((item) => item.id !== itemId))
    } catch (error) {
      console.error('Error removing item:', error)
    } finally {
      setRemoving(null)
    }
  }

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) return

    try {
      await fetch(`/api/cart/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      })
      setCartItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, quantity } : item
        )
      )
    } catch (error) {
      console.error('Error updating quantity:', error)
    }
  }

  const handleCheckout = async () => {
    const printedItems = cartItems.filter((item) => item.orderType === 'printed')

    if (printedItems.length > 0 && !shippingAddress) {
      alert('Please enter a shipping address for printed items')
      return
    }

    setChecking(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            designId: item.design.id,
            quantity: item.quantity,
            material: item.material,
            color: item.color,
          })),
          orderType: cartItems[0]?.orderType || 'printed',
          shippingAddress,
          latitude: userLocation?.lat,
          longitude: userLocation?.lng,
        }),
      })

      if (res.ok) {
        const order = await res.json()
        router.push(`/orders/${order.id}?success=true`)
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to create order')
      }
    } catch (error) {
      console.error('Error creating order:', error)
      alert('Failed to create order. Please try again.')
    } finally {
      setChecking(false)
    }
  }

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        (error) => {
          console.error('Error getting location:', error)
        }
      )
    }
  }

  const digitalItems = cartItems.filter((item) => item.orderType === 'digital')
  const printedItems = cartItems.filter((item) => item.orderType === 'printed')

  const digitalTotal = digitalItems.reduce((sum, item) => {
    const price = item.design.digitalPrice || item.design.price
    return sum + price * item.quantity
  }, 0)

  const printedTotal = printedItems.reduce((sum, item) => {
    return sum + item.design.price * item.quantity
  }, 0)

  const estimatedPrintingCost = printedItems.reduce((sum, item) => {
    return sum + 5 * item.quantity // Rough estimate
  }, 0)

  const shippingCost = printedItems.length > 0 ? 10 : 0

  const total = digitalTotal + printedTotal + estimatedPrintingCost + shippingCost

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-12 h-12 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Your cart is empty
          </h1>
          <p className="text-gray-600 mb-6">
            Start shopping to add items to your cart
          </p>
          <Link href="/marketplace">
            <Button>Browse Designs</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart</h1>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {/* Digital Items */}
            {digitalItems.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Download className="w-5 h-5 text-blue-600" />
                    <h2 className="font-semibold">Digital Downloads</h2>
                    <span className="text-sm text-gray-500">
                      ({digitalItems.length} item{digitalItems.length !== 1 ? 's' : ''})
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {digitalItems.map((item) => (
                    <CartItemRow
                      key={item.id}
                      item={item}
                      onRemove={handleRemoveItem}
                      onUpdateQuantity={handleUpdateQuantity}
                      removing={removing === item.id}
                    />
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Printed Items */}
            {printedItems.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Printer className="w-5 h-5 text-purple-600" />
                    <h2 className="font-semibold">Printed Products</h2>
                    <span className="text-sm text-gray-500">
                      ({printedItems.length} item{printedItems.length !== 1 ? 's' : ''})
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {printedItems.map((item) => (
                    <CartItemRow
                      key={item.id}
                      item={item}
                      onRemove={handleRemoveItem}
                      onUpdateQuantity={handleUpdateQuantity}
                      removing={removing === item.id}
                    />
                  ))}

                  <div className="pt-4 border-t">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Shipping Address
                    </label>
                    <textarea
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Enter your full shipping address..."
                      className="w-full p-3 border rounded-lg"
                      rows={3}
                    />

                    <div className="mt-3 flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleGetLocation}
                        className="flex items-center gap-1"
                      >
                        <MapPin className="w-4 h-4" />
                        {userLocation
                          ? 'Location shared'
                          : 'Share location for local printers'}
                      </Button>
                      {userLocation && (
                        <span className="text-sm text-green-600">
                          Location enabled - we&apos;ll find the best local printer!
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <h2 className="font-semibold">Order Summary</h2>
              </CardHeader>
              <CardContent className="space-y-3">
                {digitalItems.length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Digital downloads</span>
                    <span>{formatCurrency(digitalTotal)}</span>
                  </div>
                )}
                {printedItems.length > 0 && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Product subtotal</span>
                      <span>{formatCurrency(printedTotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Est. printing</span>
                      <span>{formatCurrency(estimatedPrintingCost)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Shipping</span>
                      <span>{formatCurrency(shippingCost)}</span>
                    </div>
                  </>
                )}
                <div className="pt-3 border-t flex justify-between font-semibold">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>

                {printedItems.length > 0 && (
                  <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-700 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                      Final printing cost will be calculated by your local
                      printer based on material and size.
                    </span>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex-col gap-3">
                <Button
                  onClick={handleCheckout}
                  loading={checking}
                  className="w-full"
                  size="lg"
                >
                  Checkout
                </Button>
                <Link
                  href="/marketplace"
                  className="text-sm text-blue-600 hover:text-blue-700 text-center"
                >
                  Continue Shopping
                </Link>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function CartItemRow({
  item,
  onRemove,
  onUpdateQuantity,
  removing,
}: {
  item: CartItem
  onRemove: (id: string) => void
  onUpdateQuantity: (id: string, quantity: number) => void
  removing: boolean
}) {
  const price =
    item.orderType === 'digital'
      ? item.design.digitalPrice || item.design.price
      : item.design.price

  return (
    <div className="flex gap-4">
      <div className="relative w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
        <Image
          src={item.design.previewImages[0] || '/placeholder-design.png'}
          alt={item.design.title}
          fill
          className="object-cover"
        />
      </div>
      <div className="flex-1 min-w-0">
        <Link
          href={`/designs/${item.design.id}`}
          className="font-medium text-gray-900 hover:text-blue-600 truncate block"
        >
          {item.design.title}
        </Link>
        <p className="text-sm text-gray-500">{item.design.designer.name}</p>
        {item.material && (
          <p className="text-sm text-gray-500">
            {item.material} / {item.color}
          </p>
        )}
        <div className="flex items-center gap-4 mt-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              className="w-6 h-6 border rounded hover:bg-gray-50 text-sm"
            >
              -
            </button>
            <span className="w-8 text-center text-sm">{item.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              className="w-6 h-6 border rounded hover:bg-gray-50 text-sm"
            >
              +
            </button>
          </div>
          <button
            onClick={() => onRemove(item.id)}
            disabled={removing}
            className="text-red-600 hover:text-red-700 p-1"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="text-right">
        <p className="font-medium">{formatCurrency(price * item.quantity)}</p>
        {item.quantity > 1 && (
          <p className="text-sm text-gray-500">{formatCurrency(price)} each</p>
        )}
      </div>
    </div>
  )
}
