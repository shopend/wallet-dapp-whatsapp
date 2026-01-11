'use client'

import { useState, useEffect } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { PenTool, Check, ArrowRight, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function BecomeDesignerPage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()

  const [activating, setActivating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.isDesigner) {
      router.push('/dashboard/designs')
    }
  }, [status, session, router])

  const handleBecomeDesigner = async () => {
    if (!session) {
      signIn(undefined, { callbackUrl: '/become-designer' })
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

      if (!res.ok) {
        throw new Error('Failed to activate designer account')
      }

      // Update session
      await update({ isDesigner: true })
      router.push('/dashboard/designs/new')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setActivating(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <PenTool className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Become a Designer
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Share your 3D creations with the world and start earning money from
            digital downloads and printed products.
          </p>
        </div>

        {/* Benefits */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Sell Digital Files</h3>
              <p className="text-gray-600 text-sm">
                Earn money every time someone downloads your design files
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Printed Products</h3>
              <p className="text-gray-600 text-sm">
                Offer your designs as printed products fulfilled by local printers
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-6 h-6 text-pink-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Full Control</h3>
              <p className="text-gray-600 text-sm">
                Set your own prices and choose how your designs are sold
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA */}
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="md:flex">
              <div className="md:w-1/2 p-8 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
                <h2 className="text-2xl font-bold mb-4">How It Works</h2>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <Check className="w-5 h-5 mt-0.5" />
                    <span>Upload your 3D model files (STL, OBJ, 3MF)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-5 h-5 mt-0.5" />
                    <span>Add preview images and descriptions</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-5 h-5 mt-0.5" />
                    <span>Set prices for digital and printed versions</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-5 h-5 mt-0.5" />
                    <span>Start earning from sales immediately</span>
                  </li>
                </ul>
              </div>
              <div className="md:w-1/2 p-8 flex flex-col justify-center">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Ready to start selling?
                </h3>
                <p className="text-gray-600 mb-6">
                  {session
                    ? 'Activate your designer account to upload and sell your 3D designs.'
                    : 'Create an account or sign in to become a designer.'}
                </p>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <Button
                  onClick={handleBecomeDesigner}
                  loading={activating}
                  size="lg"
                  className="w-full"
                >
                  {session ? 'Activate Designer Account' : 'Get Started'}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>

                {!session && (
                  <p className="text-sm text-gray-500 mt-4 text-center">
                    Already have an account?{' '}
                    <Link
                      href="/login?callbackUrl=/become-designer"
                      className="text-blue-600 hover:underline"
                    >
                      Sign in
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
