'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  Upload,
  X,
  Image as ImageIcon,
  Box,
  ChevronLeft,
  Check,
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { CATEGORIES, MATERIALS } from '@/types'

export default function NewDesignPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    digitalPrice: '',
    category: '',
    tags: '',
    allowDigitalSale: true,
    allowPrintSale: true,
    filamentType: 'PLA',
    printTime: '',
    weight: '',
    dimensions: { width: '', height: '', depth: '' },
    infillPercent: '20',
    supportsNeeded: false,
  })

  const [modelFile, setModelFile] = useState<File | null>(null)
  const [previewImages, setPreviewImages] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked
      setFormData((prev) => ({ ...prev, [name]: checked }))
    } else if (name.startsWith('dimensions.')) {
      const key = name.split('.')[1]
      setFormData((prev) => ({
        ...prev,
        dimensions: { ...prev.dimensions, [key]: value },
      }))
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  const handleModelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setModelFile(file)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setPreviewImages((prev) => [...prev, ...files].slice(0, 5))
  }

  const removeImage = (index: number) => {
    setPreviewImages((prev) => prev.filter((_, i) => i !== index))
  }

  const uploadFile = async (file: File, type: 'model' | 'image') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    })

    if (!res.ok) {
      const error = await res.json()
      throw new Error(error.error || 'Upload failed')
    }

    const data = await res.json()
    return data.url
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!modelFile) {
      setError('Please upload a 3D model file')
      return
    }

    if (previewImages.length === 0) {
      setError('Please upload at least one preview image')
      return
    }

    if (!formData.title || !formData.description || !formData.price || !formData.category) {
      setError('Please fill in all required fields')
      return
    }

    setUploading(true)

    try {
      // Upload model file
      const modelUrl = await uploadFile(modelFile, 'model')

      // Upload preview images
      const imageUrls = await Promise.all(
        previewImages.map((img) => uploadFile(img, 'image'))
      )

      // Create design
      const res = await fetch('/api/designs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          digitalPrice: formData.digitalPrice
            ? parseFloat(formData.digitalPrice)
            : null,
          tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
          modelFile: modelUrl,
          previewImages: imageUrls,
          printTime: formData.printTime ? parseInt(formData.printTime) : null,
          weight: formData.weight ? parseFloat(formData.weight) : null,
          dimensions:
            formData.dimensions.width &&
            formData.dimensions.height &&
            formData.dimensions.depth
              ? {
                  width: parseFloat(formData.dimensions.width),
                  height: parseFloat(formData.dimensions.height),
                  depth: parseFloat(formData.dimensions.depth),
                }
              : null,
          infillPercent: formData.infillPercent
            ? parseInt(formData.infillPercent)
            : null,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to create design')
      }

      router.push('/dashboard/designs')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setUploading(false)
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
          href="/dashboard/designs"
          className="text-blue-600 hover:text-blue-700 flex items-center gap-1 mb-6"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to My Designs
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Upload New Design
        </h1>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold">Basic Information</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-lg"
                  placeholder="Enter design title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-lg"
                  rows={4}
                  placeholder="Describe your design..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-lg"
                  required
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-lg"
                  placeholder="miniature, fantasy, dragon"
                />
              </div>
            </CardContent>
          </Card>

          {/* Files */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold">Files</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  3D Model File * (STL, OBJ, 3MF, GCODE)
                </label>
                <label
                  className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 ${
                    modelFile ? 'border-green-500 bg-green-50' : 'border-gray-300'
                  }`}
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    {modelFile ? (
                      <>
                        <Check className="w-8 h-8 text-green-500 mb-2" />
                        <p className="text-sm text-gray-600">{modelFile.name}</p>
                      </>
                    ) : (
                      <>
                        <Box className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500">
                          Click to upload 3D model
                        </p>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept=".stl,.obj,.3mf,.gcode,.step,.stp"
                    onChange={handleModelUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preview Images * (up to 5)
                </label>
                <div className="grid grid-cols-5 gap-2 mb-2">
                  {previewImages.map((file, index) => (
                    <div
                      key={index}
                      className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden"
                    >
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {previewImages.length < 5 && (
                    <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-50">
                      <ImageIcon className="w-6 h-6 text-gray-400" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        multiple
                      />
                    </label>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold">Pricing & Availability</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Print Price ($) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    step="0.01"
                    min="0"
                    placeholder="29.99"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Digital Download Price ($)
                  </label>
                  <input
                    type="number"
                    name="digitalPrice"
                    value={formData.digitalPrice}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    step="0.01"
                    min="0"
                    placeholder="9.99"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="allowDigitalSale"
                    checked={formData.allowDigitalSale}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <span className="text-sm">Allow digital downloads</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="allowPrintSale"
                    checked={formData.allowPrintSale}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <span className="text-sm">Allow print orders</span>
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Print Specs */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold">Print Specifications (Optional)</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Recommended Filament
                  </label>
                  <select
                    name="filamentType"
                    value={formData.filamentType}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                  >
                    {MATERIALS.map((mat) => (
                      <option key={mat} value={mat}>
                        {mat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Infill Percentage
                  </label>
                  <input
                    type="number"
                    name="infillPercent"
                    value={formData.infillPercent}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    min="0"
                    max="100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Est. Print Time (minutes)
                  </label>
                  <input
                    type="number"
                    name="printTime"
                    value={formData.printTime}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Weight (grams)
                  </label>
                  <input
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dimensions (mm)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    name="dimensions.width"
                    value={formData.dimensions.width}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    placeholder="Width"
                    min="0"
                  />
                  <input
                    type="number"
                    name="dimensions.height"
                    value={formData.dimensions.height}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    placeholder="Height"
                    min="0"
                  />
                  <input
                    type="number"
                    name="dimensions.depth"
                    value={formData.dimensions.depth}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg"
                    placeholder="Depth"
                    min="0"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="supportsNeeded"
                  checked={formData.supportsNeeded}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <span className="text-sm">Requires supports</span>
              </label>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Link href="/dashboard/designs">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button type="submit" loading={uploading}>
              {uploading ? 'Uploading...' : 'Publish Design'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
