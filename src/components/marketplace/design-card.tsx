'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Download, Printer, Star } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

interface DesignCardProps {
  id: string
  title: string
  price: number
  digitalPrice?: number
  previewImages: string[]
  designerName: string
  downloadCount: number
  printCount: number
  allowDigitalSale: boolean
  allowPrintSale: boolean
  reviewCount?: number
  rating?: number
}

export function DesignCard({
  id,
  title,
  price,
  digitalPrice,
  previewImages,
  designerName,
  downloadCount,
  printCount,
  allowDigitalSale,
  allowPrintSale,
  reviewCount = 0,
  rating,
}: DesignCardProps) {
  const primaryImage = previewImages[0] || '/placeholder-design.png'

  return (
    <Link href={`/designs/${id}`}>
      <Card hover className="h-full">
        <div className="relative aspect-square bg-gray-100">
          <Image
            src={primaryImage}
            alt={title}
            fill
            className="object-cover"
          />
          <div className="absolute top-2 right-2 flex gap-1">
            {allowDigitalSale && (
              <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                <Download className="w-3 h-3" />
                Digital
              </span>
            )}
            {allowPrintSale && (
              <span className="bg-purple-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                <Printer className="w-3 h-3" />
                Print
              </span>
            )}
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 truncate">{title}</h3>
          <p className="text-sm text-gray-500">by {designerName}</p>

          <div className="mt-2 flex items-center justify-between">
            <div>
              <p className="text-lg font-bold text-gray-900">
                {formatCurrency(allowPrintSale ? price : digitalPrice || price)}
              </p>
              {allowDigitalSale && allowPrintSale && digitalPrice && (
                <p className="text-xs text-gray-500">
                  Digital: {formatCurrency(digitalPrice)}
                </p>
              )}
            </div>
            {rating !== undefined && (
              <div className="flex items-center gap-1 text-sm">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span>{rating.toFixed(1)}</span>
                <span className="text-gray-400">({reviewCount})</span>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Download className="w-3 h-3" />
              {downloadCount} downloads
            </span>
            <span className="flex items-center gap-1">
              <Printer className="w-3 h-3" />
              {printCount} prints
            </span>
          </div>
        </div>
      </Card>
    </Link>
  )
}
