'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Package,
  Printer,
  PenTool,
  DollarSign,
  Download,
  TrendingUp,
  Plus,
  Settings,
  ArrowRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'

interface DashboardStats {
  designs: number
  printers: number
  orders: number
  totalEarnings: number
  totalSales: number
  printJobs: number
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [stats, setStats] = useState<DashboardStats>({
    designs: 0,
    printers: 0,
    orders: 0,
    totalEarnings: 0,
    totalSales: 0,
    printJobs: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/dashboard')
    } else if (status === 'authenticated') {
      fetchStats()
    }
  }, [status, router])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/users/me')
      const data = await res.json()
      setStats({
        designs: data._count?.designs || 0,
        printers: data._count?.printers || 0,
        orders: data._count?.orders || 0,
        totalEarnings: 0, // Would need additional calculation
        totalSales: 0,
        printJobs: 0,
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {session?.user?.name}!
          </h1>
          <p className="text-gray-600 mt-1">
            Here&apos;s an overview of your Print3D Market activity
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {session?.user?.isDesigner && (
            <Link href="/dashboard/designs/new">
              <Card hover className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <CardContent className="p-0 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-lg">Upload New Design</p>
                    <p className="text-blue-100 text-sm">
                      Share your 3D creations
                    </p>
                  </div>
                  <Plus className="w-8 h-8" />
                </CardContent>
              </Card>
            </Link>
          )}

          {session?.user?.isPrinter && (
            <Link href="/dashboard/printers/new">
              <Card hover className="p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <CardContent className="p-0 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-lg">Register Printer</p>
                    <p className="text-purple-100 text-sm">
                      Add a new 3D printer
                    </p>
                  </div>
                  <Printer className="w-8 h-8" />
                </CardContent>
              </Card>
            </Link>
          )}

          <Link href="/marketplace">
            <Card hover className="p-6 bg-gradient-to-br from-pink-500 to-pink-600 text-white">
              <CardContent className="p-0 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-lg">Browse Designs</p>
                  <p className="text-pink-100 text-sm">Discover new models</p>
                </div>
                <TrendingUp className="w-8 h-8" />
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">My Designs</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.designs}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <PenTool className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">My Printers</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.printers}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Printer className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">My Orders</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.orders}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Package className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Earnings</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(stats.totalEarnings)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Links */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Designer Section */}
          {session?.user?.isDesigner && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                    <PenTool className="w-5 h-5 text-blue-600" />
                    Designer Hub
                  </h2>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link
                  href="/dashboard/designs"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                >
                  <span>Manage Designs</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  href="/dashboard/designs/new"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                >
                  <span>Upload New Design</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  href="/dashboard/sales"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                >
                  <span>View Sales</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Printer Section */}
          {session?.user?.isPrinter && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Printer className="w-5 h-5 text-purple-600" />
                    Printer Hub
                  </h2>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link
                  href="/dashboard/printers"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                >
                  <span>Manage Printers</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  href="/dashboard/orders?role=printer"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                >
                  <span>Print Jobs</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  href="/dashboard/printers/new"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                >
                  <span>Register New Printer</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Orders Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Package className="w-5 h-5 text-green-600" />
                  Orders
                </h2>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link
                href="/orders"
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
              >
                <span>My Purchases</span>
                <ArrowRight className="w-4 h-4 text-gray-400" />
              </Link>
              <Link
                href="/cart"
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
              >
                <span>Shopping Cart</span>
                <ArrowRight className="w-4 h-4 text-gray-400" />
              </Link>
            </CardContent>
          </Card>

          {/* Get Started Section - Show if not designer or printer */}
          {!session?.user?.isDesigner && !session?.user?.isPrinter && (
            <>
              <Card>
                <CardHeader>
                  <h2 className="font-semibold text-gray-900">
                    Start Selling Designs
                  </h2>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">
                    Upload your 3D designs and start earning money from digital
                    downloads and printed products.
                  </p>
                  <Link href="/become-designer">
                    <Button className="w-full">Become a Designer</Button>
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <h2 className="font-semibold text-gray-900">
                    Offer Print Services
                  </h2>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">
                    Register your 3D printer and start fulfilling orders from
                    customers in your area.
                  </p>
                  <Link href="/register-printer">
                    <Button variant="outline" className="w-full">
                      Register as Printer
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
