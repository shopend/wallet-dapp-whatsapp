// User types
export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  bio?: string
  location?: string
  latitude?: number
  longitude?: number
  isDesigner: boolean
  isPrinter: boolean
  createdAt: Date
  updatedAt: Date
}

export interface UserWithRelations extends User {
  designs?: Design[]
  printers?: Printer[]
}

// Design types
export interface Design {
  id: string
  title: string
  description: string
  price: number
  digitalPrice?: number
  category: string
  tags: string[]
  modelFile: string
  previewImages: string[]
  downloadCount: number
  printCount: number
  isActive: boolean
  allowDigitalSale: boolean
  allowPrintSale: boolean
  filamentType?: string
  printTime?: number
  weight?: number
  dimensions?: { width: number; height: number; depth: number }
  infillPercent?: number
  supportsNeeded: boolean
  designerId: string
  designer?: User
  createdAt: Date
  updatedAt: Date
}

export interface DesignFormData {
  title: string
  description: string
  price: number
  digitalPrice?: number
  category: string
  tags: string[]
  allowDigitalSale: boolean
  allowPrintSale: boolean
  filamentType?: string
  printTime?: number
  weight?: number
  dimensions?: { width: number; height: number; depth: number }
  infillPercent?: number
  supportsNeeded: boolean
}

// Printer types
export interface Printer {
  id: string
  name: string
  model: string
  brand: string
  buildVolume: { x: number; y: number; z: number }
  supportedMaterials: string[]
  isActive: boolean
  location: string
  latitude?: number
  longitude?: number
  serviceRadius: number
  basePrintRate: number
  hourlyRate: number
  ownerId: string
  owner?: User
  services?: PrinterService[]
  createdAt: Date
  updatedAt: Date
}

export interface PrinterFormData {
  name: string
  model: string
  brand: string
  buildVolume: { x: number; y: number; z: number }
  supportedMaterials: string[]
  location: string
  latitude?: number
  longitude?: number
  serviceRadius: number
  basePrintRate: number
  hourlyRate: number
}

// Printer service types
export interface PrinterService {
  id: string
  printerId: string
  serviceType: 'assembly' | 'painting' | 'finishing' | 'custom_color' | 'shipping'
  name: string
  description?: string
  price: number
  isActive: boolean
}

export type ServiceType = 'assembly' | 'painting' | 'finishing' | 'custom_color' | 'shipping'

// Cart types
export interface CartItem {
  id: string
  userId: string
  designId: string
  design?: Design
  quantity: number
  orderType: 'digital' | 'printed'
  material?: string
  color?: string
  services?: string[]
}

// Order types
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'printing'
  | 'quality_check'
  | 'shipping'
  | 'delivered'
  | 'completed'
  | 'cancelled'

export interface Order {
  id: string
  orderNumber: string
  buyerId: string
  buyer?: User
  printerId?: string
  printer?: Printer
  printerUserId?: string
  printerUser?: User
  status: OrderStatus
  orderType: 'digital' | 'printed'
  subtotal: number
  printingCost: number
  servicesCost: number
  shippingCost: number
  totalAmount: number
  shippingAddress?: string
  shippingMethod?: string
  trackingNumber?: string
  buyerNotes?: string
  printerNotes?: string
  items?: OrderItem[]
  createdAt: Date
  updatedAt: Date
  completedAt?: Date
}

export interface OrderItem {
  id: string
  orderId: string
  designId: string
  design?: Design
  quantity: number
  unitPrice: number
  totalPrice: number
  material?: string
  color?: string
  infillPercent?: number
  services?: PrinterService[]
  downloadUrl?: string
  downloadCount: number
}

// Review types
export interface Review {
  id: string
  rating: number
  comment?: string
  userId: string
  user?: User
  designId: string
  design?: Design
  createdAt: Date
  updatedAt: Date
}

// Category and material constants
export const CATEGORIES = [
  'Art & Sculptures',
  'Home & Garden',
  'Fashion & Accessories',
  'Gadgets & Electronics',
  'Toys & Games',
  'Tools & Functional',
  'Automotive',
  'Jewelry',
  'Miniatures',
  'Education',
  'Other',
] as const

export const MATERIALS = [
  'PLA',
  'ABS',
  'PETG',
  'TPU',
  'Nylon',
  'Resin',
  'Carbon Fiber',
  'Wood Fill',
  'Metal Fill',
] as const

export const COLORS = [
  'White',
  'Black',
  'Red',
  'Blue',
  'Green',
  'Yellow',
  'Orange',
  'Purple',
  'Pink',
  'Gray',
  'Natural',
  'Custom',
] as const

export type Category = (typeof CATEGORIES)[number]
export type Material = (typeof MATERIALS)[number]
export type Color = (typeof COLORS)[number]
