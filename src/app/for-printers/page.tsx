'use client'

import { useState } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Printer,
  Check,
  ArrowRight,
  DollarSign,
  MapPin,
  Wrench,
  Paintbrush,
  Truck,
  Clock,
  BarChart3,
  Layers,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ForPrintersPage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const [activating, setActivating] = useState(false)
  const [error, setError] = useState('')

  const handleBecomePrinter = async () => {
    if (!session) {
      signIn(undefined, { callbackUrl: '/for-printers' })
      return
    }

    if (session.user.isPrinter) {
      router.push('/dashboard/printers')
      return
    }

    setActivating(true)
    setError('')

    try {
      const res = await fetch('/api/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPrinter: true }),
      })

      if (!res.ok) throw new Error('Failed to activate')

      await update({ isPrinter: true })
      router.push('/dashboard/printers/new')
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setActivating(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-purple-600 via-fuchsia-600 to-pink-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              <Printer className="w-4 h-4" />
              For Print Services
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Turn Your 3D Printer Into a Business
            </h1>
            <p className="text-xl text-purple-100 mb-8">
              Register your printers, set your service area, and receive orders from
              customers in your region. Offer additional services like painting and
              assembly to increase earnings.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={handleBecomePrinter}
                loading={activating}
                size="lg"
                className="bg-white text-purple-600 hover:bg-purple-50"
              >
                {session?.user?.isPrinter ? 'Go to Dashboard' : 'Register Your Printer'}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Link href="/shop">
                <Button variant="outline" size="lg" className="border-white/30 text-white hover:bg-white/10">
                  Browse Marketplace
                </Button>
              </Link>
            </div>
            {error && (
              <p className="mt-4 text-red-200 bg-red-500/20 px-4 py-2 rounded-lg inline-block">
                {error}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Services You Can Offer */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Services You Can Offer
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Expand your offerings and increase earnings with additional services
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-gray-50 rounded-2xl p-6 text-center">
              <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Printer className="w-7 h-7 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">3D Printing</h3>
              <p className="text-sm text-gray-600">
                Core service - print customer orders with quality materials
              </p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-6 text-center">
              <div className="w-14 h-14 bg-pink-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Paintbrush className="w-7 h-7 text-pink-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Painting</h3>
              <p className="text-sm text-gray-600">
                Add custom colors and finishes for premium pricing
              </p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-6 text-center">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Wrench className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Assembly</h3>
              <p className="text-sm text-gray-600">
                Assemble multi-part prints and add hardware
              </p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-6 text-center">
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Truck className="w-7 h-7 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Shipping</h3>
              <p className="text-sm text-gray-600">
                Handle packaging and delivery to customers
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8">
              <div className="w-12 h-12 bg-purple-600 text-white rounded-xl flex items-center justify-center text-xl font-bold mb-6">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Register Your Printer
              </h3>
              <p className="text-gray-600">
                Add your 3D printer details including model, build volume, and
                supported materials. Set your location and service radius.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-8">
              <div className="w-12 h-12 bg-purple-600 text-white rounded-xl flex items-center justify-center text-xl font-bold mb-6">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Set Your Pricing
              </h3>
              <p className="text-gray-600">
                Define your base rate per gram and hourly rate. Add pricing for
                additional services like painting and assembly.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-8">
              <div className="w-12 h-12 bg-purple-600 text-white rounded-xl flex items-center justify-center text-xl font-bold mb-6">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Receive Orders
              </h3>
              <p className="text-gray-600">
                When customers in your area purchase products, you&apos;ll receive
                the order with design files and specifications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">
                Printer Benefits
              </h3>
              <ul className="space-y-4">
                {[
                  'Steady stream of orders',
                  'Set your own pricing',
                  'Work from your location',
                  'Flexible schedule',
                  'No customer acquisition needed',
                  'Secure payments',
                  'Order management dashboard',
                  'Rating and review system',
                ].map((benefit) => (
                  <li key={benefit} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-purple-500" />
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Earn More With Your 3D Printer
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Local Orders
                    </h3>
                    <p className="text-gray-600">
                      Get orders from customers in your area. Less shipping costs and
                      faster delivery means happier customers.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Flexible Schedule
                    </h3>
                    <p className="text-gray-600">
                      Accept orders when you have capacity. Mark yourself as busy
                      during vacations or heavy workloads.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <DollarSign className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Multiple Revenue Streams
                    </h3>
                    <p className="text-gray-600">
                      Earn from printing, plus additional services like painting,
                      assembly, and premium shipping.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Layers className="w-16 h-16 mx-auto mb-6 opacity-80" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Printing?
          </h2>
          <p className="text-xl text-purple-100 mb-8">
            Join our network of print service providers and start earning today
          </p>
          <Button
            onClick={handleBecomePrinter}
            loading={activating}
            size="lg"
            className="bg-white text-purple-600 hover:bg-purple-50"
          >
            {session?.user?.isPrinter ? 'Go to Dashboard' : 'Register Your Printer'}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </section>
    </div>
  )
}
