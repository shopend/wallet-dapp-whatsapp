'use client'

import Link from 'next/link'
import { MapPin, Star, Wrench, Paintbrush, Truck, Check } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

interface PrinterCardProps {
  id: string
  name: string
  model: string
  brand: string
  ownerName: string
  location: string
  distance?: number
  basePrintRate: number
  hourlyRate: number
  supportedMaterials: string[]
  services: Array<{
    serviceType: string
    name: string
    price: number
  }>
}

export function PrinterCard({
  id,
  name,
  model,
  brand,
  ownerName,
  location,
  distance,
  basePrintRate,
  hourlyRate,
  supportedMaterials,
  services,
}: PrinterCardProps) {
  const serviceIcons: Record<string, React.ReactNode> = {
    assembly: <Wrench className="w-4 h-4" />,
    painting: <Paintbrush className="w-4 h-4" />,
    finishing: <Check className="w-4 h-4" />,
    shipping: <Truck className="w-4 h-4" />,
  }

  return (
    <Link href={`/printers/${id}`}>
      <Card hover className="h-full">
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-lg text-gray-900">{name}</h3>
              <p className="text-sm text-gray-500">
                {brand} {model}
              </p>
              <p className="text-sm text-gray-500">by {ownerName}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-xl">🖨️</span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1 text-gray-600">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">{location}</span>
            {distance !== undefined && (
              <span className="text-sm text-blue-600 ml-2">
                ({distance.toFixed(1)} km away)
              </span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500">Per Gram</p>
              <p className="font-semibold">{formatCurrency(basePrintRate)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Per Hour</p>
              <p className="font-semibold">{formatCurrency(hourlyRate)}</p>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2">Supported Materials</p>
            <div className="flex flex-wrap gap-1">
              {supportedMaterials.slice(0, 4).map((material) => (
                <span
                  key={material}
                  className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded"
                >
                  {material}
                </span>
              ))}
              {supportedMaterials.length > 4 && (
                <span className="text-gray-500 text-xs px-2 py-1">
                  +{supportedMaterials.length - 4} more
                </span>
              )}
            </div>
          </div>

          {services.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-gray-500 mb-2">Services Offered</p>
              <div className="flex flex-wrap gap-2">
                {services.map((service) => (
                  <span
                    key={service.serviceType}
                    className="flex items-center gap-1 bg-purple-50 text-purple-700 text-xs px-2 py-1 rounded"
                  >
                    {serviceIcons[service.serviceType]}
                    {service.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>
    </Link>
  )
}
