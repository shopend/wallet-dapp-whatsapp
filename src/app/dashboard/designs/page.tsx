'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  Eye,
  EyeOff,
  Download,
  Printer,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/utils'

interface Design {
  id: string
  title: string
  price: number
  digitalPrice?: number
  category: string
  previewImages: string[]
  downloadCount: number
  printCount: number
  isActive: boolean
  allowDigitalSale: boolean
  allowPrintSale: boolean
  createdAt: string
}

export default function MyDesignsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [designs, setDesigns] = useState<Design[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/dashboard/designs')
    } else if (status === 'authenticated') {
      if (!session.user.isDesigner) {
        router.push('/become-designer')
      } else {
        fetchDesigns()
      }
    }
  }, [status, router, session])

  const fetchDesigns = async () => {
    try {
      const res = await fetch(`/api/designs?designerId=${session?.user?.id}`)
      const data = await res.json()
      setDesigns(
        data.designs?.map((d: Design & { previewImages: string | string[] }) => ({
          ...d,
          previewImages:
            typeof d.previewImages === 'string'
              ? JSON.parse(d.previewImages)
              : d.previewImages,
        })) || []
      )
    } catch (error) {
      console.error('Error fetching designs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleActive = async (designId: string, currentState: boolean) => {
    try {
      await fetch(`/api/designs/${designId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !currentState }),
      })
      setDesigns((prev) =>
        prev.map((d) =>
          d.id === designId ? { ...d, isActive: !currentState } : d
        )
      )
    } catch (error) {
      console.error('Error updating design:', error)
    }
  }

  const handleDelete = async (designId: string) => {
    if (!confirm('Are you sure you want to delete this design?')) return

    setDeleting(designId)
    try {
      await fetch(`/api/designs/${designId}`, { method: 'DELETE' })
      setDesigns((prev) => prev.filter((d) => d.id !== designId))
    } catch (error) {
      console.error('Error deleting design:', error)
    } finally {
      setDeleting(null)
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Designs</h1>
            <p className="text-gray-600">Manage your uploaded 3D designs</p>
          </div>
          <Link href="/dashboard/designs/new">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Upload Design
            </Button>
          </Link>
        </div>

        {designs.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              No designs yet
            </h2>
            <p className="text-gray-600 mb-6">
              Upload your first 3D design and start selling
            </p>
            <Link href="/dashboard/designs/new">
              <Button>Upload Your First Design</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {designs.map((design) => (
              <Card key={design.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex flex-col md:flex-row">
                    <div className="relative w-full md:w-48 h-48 bg-gray-100 flex-shrink-0">
                      <Image
                        src={
                          design.previewImages[0] || '/placeholder-design.png'
                        }
                        alt={design.title}
                        fill
                        className="object-cover"
                      />
                      {!design.isActive && (
                        <div className="absolute inset-0 bg-gray-900/60 flex items-center justify-center">
                          <span className="bg-gray-800 text-white px-3 py-1 rounded-full text-sm">
                            Hidden
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg text-gray-900">
                              {design.title}
                            </h3>
                            {design.allowDigitalSale && (
                              <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded">
                                Digital
                              </span>
                            )}
                            {design.allowPrintSale && (
                              <span className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded">
                                Print
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            {design.category} • Added {formatDate(design.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link href={`/designs/${design.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Link href={`/dashboard/designs/${design.id}/edit`}>
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleToggleActive(design.id, design.isActive)
                            }
                          >
                            {design.isActive ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(design.id)}
                            disabled={deleting === design.id}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-gray-500">Print Price</p>
                          <p className="font-semibold">
                            {formatCurrency(design.price)}
                          </p>
                        </div>
                        {design.digitalPrice && (
                          <div>
                            <p className="text-sm text-gray-500">Digital Price</p>
                            <p className="font-semibold">
                              {formatCurrency(design.digitalPrice)}
                            </p>
                          </div>
                        )}
                        <div>
                          <p className="text-sm text-gray-500 flex items-center gap-1">
                            <Download className="w-3 h-3" /> Downloads
                          </p>
                          <p className="font-semibold">{design.downloadCount}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 flex items-center gap-1">
                            <Printer className="w-3 h-3" /> Prints
                          </p>
                          <p className="font-semibold">{design.printCount}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
