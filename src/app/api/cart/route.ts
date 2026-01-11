import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/db'

// GET cart items
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: {
        design: {
          include: {
            designer: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    })

    // Parse JSON fields
    const parsedItems = cartItems.map((item) => ({
      ...item,
      services: item.services ? JSON.parse(item.services) : [],
      design: item.design
        ? {
            ...item.design,
            previewImages: JSON.parse(item.design.previewImages || '[]'),
            tags: JSON.parse(item.design.tags || '[]'),
          }
        : null,
    }))

    return NextResponse.json(parsedItems)
  } catch (error) {
    console.error('Error fetching cart:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    )
  }
}

// POST add item to cart
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { designId, quantity, orderType, material, color, services } = body

    if (!designId || !orderType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if design exists
    const design = await prisma.design.findUnique({ where: { id: designId } })
    if (!design) {
      return NextResponse.json({ error: 'Design not found' }, { status: 404 })
    }

    // Check if design allows this order type
    if (orderType === 'digital' && !design.allowDigitalSale) {
      return NextResponse.json(
        { error: 'This design is not available for digital download' },
        { status: 400 }
      )
    }
    if (orderType === 'printed' && !design.allowPrintSale) {
      return NextResponse.json(
        { error: 'This design is not available for printing' },
        { status: 400 }
      )
    }

    // Check if item already in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        userId_designId_orderType: {
          userId: session.user.id,
          designId,
          orderType,
        },
      },
    })

    let cartItem

    if (existingItem) {
      // Update quantity
      cartItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: existingItem.quantity + (quantity || 1),
          material,
          color,
          services: services ? JSON.stringify(services) : existingItem.services,
        },
        include: { design: true },
      })
    } else {
      // Create new cart item
      cartItem = await prisma.cartItem.create({
        data: {
          userId: session.user.id,
          designId,
          quantity: quantity || 1,
          orderType,
          material,
          color,
          services: services ? JSON.stringify(services) : null,
        },
        include: { design: true },
      })
    }

    return NextResponse.json(cartItem, { status: 201 })
  } catch (error) {
    console.error('Error adding to cart:', error)
    return NextResponse.json(
      { error: 'Failed to add to cart' },
      { status: 500 }
    )
  }
}

// DELETE clear cart
export async function DELETE() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.cartItem.deleteMany({
      where: { userId: session.user.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error clearing cart:', error)
    return NextResponse.json(
      { error: 'Failed to clear cart' },
      { status: 500 }
    )
  }
}
