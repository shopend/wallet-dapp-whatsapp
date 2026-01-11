import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/db'
import { v4 as uuid } from 'uuid'

// GET orders (for buyer or printer)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role') || 'buyer' // buyer or printer
    const status = searchParams.get('status')

    const where: Record<string, unknown> = {}

    if (role === 'buyer') {
      where.buyerId = session.user.id
    } else if (role === 'printer') {
      where.printerUserId = session.user.id
    }

    if (status) {
      where.status = status
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        printer: {
          select: {
            id: true,
            name: true,
            model: true,
          },
        },
        printerUser: {
          select: {
            id: true,
            name: true,
          },
        },
        items: {
          include: {
            design: {
              select: {
                id: true,
                title: true,
                previewImages: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Parse design preview images
    const parsedOrders = orders.map((order) => ({
      ...order,
      items: order.items.map((item) => ({
        ...item,
        design: item.design
          ? {
              ...item.design,
              previewImages: JSON.parse(item.design.previewImages || '[]'),
            }
          : null,
        services: item.services ? JSON.parse(item.services) : [],
      })),
    }))

    return NextResponse.json(parsedOrders)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

// POST create new order
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      items,
      orderType,
      shippingAddress,
      shippingMethod,
      buyerNotes,
      selectedPrinterId,
      latitude,
      longitude,
    } = body

    if (!items || !items.length) {
      return NextResponse.json({ error: 'No items in order' }, { status: 400 })
    }

    // Calculate order totals
    let subtotal = 0
    let printingCost = 0
    let servicesCost = 0
    let selectedPrinter = null
    let printerUser = null

    // Get design details for all items
    const designIds = items.map((item: { designId: string }) => item.designId)
    const designs = await prisma.design.findMany({
      where: { id: { in: designIds } },
      include: {
        designer: true,
      },
    })

    const designMap = new Map(designs.map((d) => [d.id, d]))

    // Process each item
    const orderItems = items.map(
      (item: {
        designId: string
        quantity: number
        material?: string
        color?: string
        infillPercent?: number
        services?: string[]
      }) => {
        const design = designMap.get(item.designId)
        if (!design) {
          throw new Error(`Design not found: ${item.designId}`)
        }

        const unitPrice =
          orderType === 'digital'
            ? design.digitalPrice || design.price
            : design.price

        const totalPrice = unitPrice * item.quantity
        subtotal += totalPrice

        return {
          designId: item.designId,
          quantity: item.quantity,
          unitPrice,
          totalPrice,
          material: item.material,
          color: item.color,
          infillPercent: item.infillPercent,
          services: item.services ? JSON.stringify(item.services) : null,
          downloadUrl:
            orderType === 'digital' ? `/api/downloads/${design.id}` : null,
        }
      }
    )

    // For printed orders, find the best printer
    if (orderType === 'printed') {
      if (selectedPrinterId) {
        // Use selected printer
        selectedPrinter = await prisma.printer.findUnique({
          where: { id: selectedPrinterId },
          include: { services: true },
        })
      } else if (latitude && longitude) {
        // Find nearest available printer
        const printers = await prisma.printer.findMany({
          where: { isActive: true },
          include: { services: true },
        })

        // Filter by distance and find closest
        let minDistance = Infinity
        for (const printer of printers) {
          if (printer.latitude && printer.longitude) {
            const distance = calculateDistance(
              latitude,
              longitude,
              printer.latitude,
              printer.longitude
            )
            if (distance <= printer.serviceRadius && distance < minDistance) {
              minDistance = distance
              selectedPrinter = printer
            }
          }
        }
      }

      // If no external printer found, check if any designer is also a printer
      if (!selectedPrinter) {
        for (const design of designs) {
          if (design.designer.isPrinter) {
            const designerPrinters = await prisma.printer.findMany({
              where: {
                ownerId: design.designer.id,
                isActive: true,
              },
              include: { services: true },
            })
            if (designerPrinters.length > 0) {
              selectedPrinter = designerPrinters[0]
              break
            }
          }
        }
      }

      if (selectedPrinter) {
        printerUser = await prisma.user.findUnique({
          where: { id: selectedPrinter.ownerId },
        })

        // Calculate printing cost
        for (const design of designs) {
          const weight = design.weight || 50 // Default 50g
          const printTime = design.printTime || 60 // Default 60 min

          printingCost +=
            weight * selectedPrinter.basePrintRate +
            (printTime / 60) * selectedPrinter.hourlyRate
        }

        // Calculate services cost
        for (const item of items) {
          if (item.services && Array.isArray(item.services)) {
            for (const serviceId of item.services) {
              const service = selectedPrinter.services.find(
                (s) => s.id === serviceId
              )
              if (service) {
                servicesCost += service.price * item.quantity
              }
            }
          }
        }
      }
    }

    // Default shipping cost (would be calculated based on location in production)
    const shippingCost = orderType === 'printed' ? 10.0 : 0

    const totalAmount = subtotal + printingCost + servicesCost + shippingCost

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${uuid().slice(0, 8).toUpperCase()}`

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber,
        buyerId: session.user.id,
        printerId: selectedPrinter?.id,
        printerUserId: printerUser?.id,
        status: orderType === 'digital' ? 'completed' : 'pending',
        orderType,
        subtotal,
        printingCost,
        servicesCost,
        shippingCost,
        totalAmount,
        shippingAddress,
        shippingMethod,
        buyerNotes,
        completedAt: orderType === 'digital' ? new Date() : null,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: {
            design: true,
          },
        },
        printer: true,
        printerUser: true,
      },
    })

    // Update design counts
    for (const item of orderItems) {
      if (orderType === 'digital') {
        await prisma.design.update({
          where: { id: item.designId },
          data: { downloadCount: { increment: item.quantity } },
        })
      } else {
        await prisma.design.update({
          where: { id: item.designId },
          data: { printCount: { increment: item.quantity } },
        })
      }
    }

    // Clear cart for user
    await prisma.cartItem.deleteMany({
      where: { userId: session.user.id },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180)
}
