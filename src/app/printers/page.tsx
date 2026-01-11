'use client'

import { useState, useEffect } from 'react'
import { Search, MapPin, Filter, X } from 'lucide-react'
import { PrinterCard } from '@/components/marketplace/printer-card'
import { Button } from '@/components/ui/button'
import { MATERIALS } from '@/types'

interface PrinterData {
  id: string
  name: string
  model: string
  brand: string
  owner: { name: string }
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

export default function PrintersPage() {
  const [printers, setPrinters] = useState<PrinterData[]>([])
  const [loading, setLoading] = useState(true)
  const [material, setMaterial] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [userLocation, setUserLocation] = useState<{
    lat: number
    lng: number
  } | null>(null)
  const [loadingLocation, setLoadingLocation] = useState(false)

  useEffect(() => {
    fetchPrinters()
  }, [material, userLocation])

  const fetchPrinters = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (material) params.set('material', material)
      if (userLocation) {
        params.set('lat', userLocation.lat.toString())
        params.set('lng', userLocation.lng.toString())
      }

      const res = await fetch(`/api/printers?${params}`)
      const data = await res.json()
      setPrinters(data || [])
    } catch (error) {
      console.error('Error fetching printers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser')
      return
    }

    setLoadingLocation(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        setLoadingLocation(false)
      },
      (error) => {
        console.error('Error getting location:', error)
        alert('Unable to get your location. Please try again.')
        setLoadingLocation(false)
      }
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              Find 3D Printers Near You
            </h1>

            <div className="flex gap-2">
              <Button
                variant={userLocation ? 'primary' : 'outline'}
                onClick={handleGetLocation}
                loading={loadingLocation}
                className="flex items-center gap-2"
              >
                <MapPin className="w-4 h-4" />
                {userLocation ? 'Location Set' : 'Use My Location'}
              </Button>

              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                Filters
                {material && (
                  <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                    1
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium text-gray-700">
                  Filter by Material
                </span>
                {material && (
                  <button
                    onClick={() => setMaterial('')}
                    className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {MATERIALS.map((mat) => (
                  <button
                    key={mat}
                    onClick={() => setMaterial(mat === material ? '' : mat)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      material === mat
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border hover:bg-gray-50'
                    }`}
                  >
                    {mat}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!userLocation && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-blue-600" />
              <p className="text-blue-700">
                Share your location to find printers near you and see estimated
                distances.
              </p>
            </div>
            <Button size="sm" onClick={handleGetLocation}>
              Enable Location
            </Button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-6 animate-pulse"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-2">
                    <div className="h-5 bg-gray-200 rounded w-32" />
                    <div className="h-4 bg-gray-200 rounded w-24" />
                  </div>
                  <div className="w-12 h-12 bg-gray-200 rounded-lg" />
                </div>
                <div className="h-4 bg-gray-200 rounded w-40 mt-4" />
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="h-8 bg-gray-200 rounded" />
                  <div className="h-8 bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : printers.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              No printers found
            </h2>
            <p className="text-gray-600 mb-4">
              {material
                ? 'Try removing the material filter'
                : userLocation
                ? 'No printers available in your area yet'
                : 'Be the first to register your printer!'}
            </p>
            {material && (
              <Button variant="outline" onClick={() => setMaterial('')}>
                Clear filter
              </Button>
            )}
          </div>
        ) : (
          <>
            <p className="text-gray-600 mb-6">
              {printers.length} printer{printers.length !== 1 ? 's' : ''}{' '}
              available
              {userLocation && ' near you'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {printers.map((printer) => (
                <PrinterCard
                  key={printer.id}
                  id={printer.id}
                  name={printer.name}
                  model={printer.model}
                  brand={printer.brand}
                  ownerName={printer.owner.name}
                  location={printer.location}
                  distance={printer.distance}
                  basePrintRate={printer.basePrintRate}
                  hourlyRate={printer.hourlyRate}
                  supportedMaterials={printer.supportedMaterials}
                  services={printer.services}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
