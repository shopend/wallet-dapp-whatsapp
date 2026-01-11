'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Printer, Plus, Trash2, ChevronLeft, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { MATERIALS } from '@/types'

const SERVICE_TYPES = [
  { id: 'assembly', name: 'Assembly', description: 'Assemble multi-part prints' },
  { id: 'painting', name: 'Painting', description: 'Paint and finish prints' },
  { id: 'finishing', name: 'Finishing', description: 'Sanding, smoothing, etc.' },
  { id: 'custom_color', name: 'Custom Color', description: 'Print in custom colors' },
  { id: 'shipping', name: 'Shipping', description: 'Ship orders to customers' },
]

export default function RegisterPrinterPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [formData, setFormData] = useState({
    name: '',
    model: '',
    brand: '',
    buildVolume: { x: '200', y: '200', z: '200' },
    supportedMaterials: ['PLA'],
    location: '',
    latitude: null as number | null,
    longitude: null as number | null,
    serviceRadius: '50',
    basePrintRate: '0.10',
    hourlyRate: '5.00',
  })

  const [services, setServices] = useState<
    Array<{ serviceType: string; name: string; description: string; price: string }>
  >([])

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [gettingLocation, setGettingLocation] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/register-printer')
    }
  }, [status, router])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    if (name.startsWith('buildVolume.')) {
      const key = name.split('.')[1]
      setFormData((prev) => ({
        ...prev,
        buildVolume: { ...prev.buildVolume, [key]: value },
      }))
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  const handleMaterialToggle = (material: string) => {
    setFormData((prev) => ({
      ...prev,
      supportedMaterials: prev.supportedMaterials.includes(material)
        ? prev.supportedMaterials.filter((m) => m !== material)
        : [...prev.supportedMaterials, material],
    }))
  }

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser')
      return
    }

    setGettingLocation(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }))
        setGettingLocation(false)
      },
      (error) => {
        console.error('Error getting location:', error)
        alert('Unable to get your location. Please try again.')
        setGettingLocation(false)
      }
    )
  }

  const addService = () => {
    setServices((prev) => [
      ...prev,
      { serviceType: 'assembly', name: '', description: '', price: '' },
    ])
  }

  const updateService = (index: number, field: string, value: string) => {
    setServices((prev) =>
      prev.map((service, i) =>
        i === index ? { ...service, [field]: value } : service
      )
    )
  }

  const removeService = (index: number) => {
    setServices((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!formData.name || !formData.model || !formData.brand || !formData.location) {
      setError('Please fill in all required fields')
      return
    }

    if (formData.supportedMaterials.length === 0) {
      setError('Please select at least one supported material')
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch('/api/printers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          buildVolume: {
            x: parseFloat(formData.buildVolume.x),
            y: parseFloat(formData.buildVolume.y),
            z: parseFloat(formData.buildVolume.z),
          },
          serviceRadius: parseFloat(formData.serviceRadius),
          basePrintRate: parseFloat(formData.basePrintRate),
          hourlyRate: parseFloat(formData.hourlyRate),
          services: services
            .filter((s) => s.name && s.price)
            .map((s) => ({
              ...s,
              price: parseFloat(s.price),
            })),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to register printer')
      }

      // Update session to reflect printer status
      router.push('/dashboard/printers')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setSubmitting(false)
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="text-blue-600 hover:text-blue-700 flex items-center gap-1 mb-6"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
            <Printer className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Register Your 3D Printer
            </h1>
            <p className="text-gray-600">
              Start accepting print jobs from customers
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Printer Info */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold">Printer Information</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Printer Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-lg"
                  placeholder="My 3D Printer"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Brand *
                  </label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    placeholder="Creality"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Model *
                  </label>
                  <input
                    type="text"
                    name="model"
                    value={formData.model}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    placeholder="Ender 3 V2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Build Volume (mm)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <input
                      type="number"
                      name="buildVolume.x"
                      value={formData.buildVolume.x}
                      onChange={handleChange}
                      className="w-full p-2 border rounded-lg"
                      placeholder="X"
                      min="0"
                    />
                    <span className="text-xs text-gray-500">Width (X)</span>
                  </div>
                  <div>
                    <input
                      type="number"
                      name="buildVolume.y"
                      value={formData.buildVolume.y}
                      onChange={handleChange}
                      className="w-full p-2 border rounded-lg"
                      placeholder="Y"
                      min="0"
                    />
                    <span className="text-xs text-gray-500">Depth (Y)</span>
                  </div>
                  <div>
                    <input
                      type="number"
                      name="buildVolume.z"
                      value={formData.buildVolume.z}
                      onChange={handleChange}
                      className="w-full p-2 border rounded-lg"
                      placeholder="Z"
                      min="0"
                    />
                    <span className="text-xs text-gray-500">Height (Z)</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Supported Materials *
                </label>
                <div className="flex flex-wrap gap-2">
                  {MATERIALS.map((material) => (
                    <button
                      key={material}
                      type="button"
                      onClick={() => handleMaterialToggle(material)}
                      className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                        formData.supportedMaterials.includes(material)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {material}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold">Location & Service Area</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location (City, Country) *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-lg"
                  placeholder="New York, USA"
                  required
                />
              </div>

              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGetLocation}
                  loading={gettingLocation}
                  className="flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  {formData.latitude
                    ? 'Location Set'
                    : 'Get Precise Location'}
                </Button>
                {formData.latitude && (
                  <span className="text-sm text-green-600">
                    Location coordinates saved
                  </span>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Radius (km)
                </label>
                <input
                  type="number"
                  name="serviceRadius"
                  value={formData.serviceRadius}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-lg"
                  min="1"
                  max="500"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Maximum distance you&apos;re willing to serve
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold">Pricing</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Base Rate (per gram) $
                  </label>
                  <input
                    type="number"
                    name="basePrintRate"
                    value={formData.basePrintRate}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hourly Rate $
                  </label>
                  <input
                    type="number"
                    name="hourlyRate"
                    value={formData.hourlyRate}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    step="0.01"
                    min="0"
                  />
                </div>
              </div>
              <p className="text-sm text-gray-500">
                Total print cost = (weight × base rate) + (print time × hourly
                rate)
              </p>
            </CardContent>
          </Card>

          {/* Services */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Additional Services (Optional)</h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addService}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Service
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {services.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  Add services like assembly, painting, or finishing to offer
                  more to customers.
                </p>
              ) : (
                <div className="space-y-4">
                  {services.map((service, index) => (
                    <div
                      key={index}
                      className="p-4 border rounded-lg space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <select
                          value={service.serviceType}
                          onChange={(e) =>
                            updateService(index, 'serviceType', e.target.value)
                          }
                          className="p-2 border rounded-lg"
                        >
                          {SERVICE_TYPES.map((type) => (
                            <option key={type.id} value={type.id}>
                              {type.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => removeService(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={service.name}
                          onChange={(e) =>
                            updateService(index, 'name', e.target.value)
                          }
                          className="p-2 border rounded-lg"
                          placeholder="Service name"
                        />
                        <input
                          type="number"
                          value={service.price}
                          onChange={(e) =>
                            updateService(index, 'price', e.target.value)
                          }
                          className="p-2 border rounded-lg"
                          placeholder="Price ($)"
                          step="0.01"
                          min="0"
                        />
                      </div>
                      <input
                        type="text"
                        value={service.description}
                        onChange={(e) =>
                          updateService(index, 'description', e.target.value)
                        }
                        className="w-full p-2 border rounded-lg"
                        placeholder="Description (optional)"
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Link href="/dashboard">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button type="submit" loading={submitting}>
              {submitting ? 'Registering...' : 'Register Printer'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
