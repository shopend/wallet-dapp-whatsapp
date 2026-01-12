'use client'

import { useState } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  PenTool,
  Check,
  ArrowRight,
  DollarSign,
  Globe,
  TrendingUp,
  Layers,
  Upload,
  Palette,
  BarChart3,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ForDesignersPage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const [activating, setActivating] = useState(false)
  const [error, setError] = useState('')

  const handleBecomeDesigner = async () => {
    if (!session) {
      signIn(undefined, { callbackUrl: '/for-designers' })
      return
    }

    if (session.user.isDesigner) {
      router.push('/dashboard/designs')
      return
    }

    setActivating(true)
    setError('')

    try {
      const res = await fetch('/api/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDesigner: true }),
      })

      if (!res.ok) throw new Error('Failed to activate')

      await update({ isDesigner: true })
      router.push('/dashboard/designs/new')
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setActivating(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              <PenTool className="w-4 h-4" />
              For Designers
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Turn Your 3D Designs Into Income
            </h1>
            <p className="text-xl text-blue-100 mb-8">
              Upload your designs, set your prices, and earn money every time someone
              buys. We handle printing, shipping, and customer service.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={handleBecomeDesigner}
                loading={activating}
                size="lg"
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                {session?.user?.isDesigner ? 'Go to Dashboard' : 'Start Selling'}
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

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Start earning from your 3D designs in three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Upload className="w-8 h-8 text-blue-600" />
              </div>
              <div className="text-sm font-medium text-blue-600 mb-2">Step 1</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Upload Your Design
              </h3>
              <p className="text-gray-600">
                Upload your STL, OBJ, or 3MF files along with preview images and
                description
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <DollarSign className="w-8 h-8 text-indigo-600" />
              </div>
              <div className="text-sm font-medium text-indigo-600 mb-2">Step 2</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Set Your Price
              </h3>
              <p className="text-gray-600">
                Choose pricing for printed products. You keep 70% of every sale.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
              <div className="text-sm font-medium text-purple-600 mb-2">Step 3</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Earn Money
              </h3>
              <p className="text-gray-600">
                Get paid when customers purchase. We handle printing and shipping.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Why Sell on Graphoam?
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Globe className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Global Reach
                    </h3>
                    <p className="text-gray-600">
                      Your designs are printed locally by our network of printers
                      worldwide, reducing shipping time and costs.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Palette className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Material Options
                    </h3>
                    <p className="text-gray-600">
                      Offer your designs in multiple colors and materials. Customers
                      can customize to their preference.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Analytics Dashboard
                    </h3>
                    <p className="text-gray-600">
                      Track your sales, see which designs perform best, and optimize
                      your portfolio.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-3xl p-8 shadow-xl">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">
                Designer Benefits
              </h3>
              <ul className="space-y-4">
                {[
                  'Keep 70% of every sale',
                  'No upfront costs or fees',
                  'We handle printing & shipping',
                  'Global printer network',
                  'Quality control on all prints',
                  'Customer service handled for you',
                  'Analytics and insights',
                  'Fast payouts',
                ].map((benefit) => (
                  <li key={benefit} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-emerald-500" />
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Layers className="w-16 h-16 mx-auto mb-6 opacity-80" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Selling?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join hundreds of designers already earning on Graphoam
          </p>
          <Button
            onClick={handleBecomeDesigner}
            loading={activating}
            size="lg"
            className="bg-white text-blue-600 hover:bg-blue-50"
          >
            {session?.user?.isDesigner ? 'Go to Dashboard' : 'Create Designer Account'}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </section>
    </div>
  )
}
