import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/db'

// GET single order
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        printer: {
          include: {
            services: true,
          },
        },
        printerUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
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
        },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Check authorization
    if (
      order.buyerId !== session.user.id &&
      order.printerUserId !== session.user.id
    ) {
      return NextResponse.json(
        { error: 'Not authorized to view this order' },
        { status: 403 }
      )
    }

    // Parse JSON fields
    const parsedOrder = {
      ...order,
      items: order.items.map((item) => ({
        ...item,
        services: item.services ? JSON.parse(item.services) : [],
        design: item.design
          ? {
              ...item.design,
              previewImages: JSON.parse(item.design.previewImages || '[]'),
              tags: JSON.parse(item.design.tags || '[]'),
              dimensions: item.design.dimensions
                ? JSON.parse(item.design.dimensions)
                : null,
            }
          : null,
      })),
    }

    return NextResponse.json(parsedOrder)
  } catch (error) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    )
  }
}

// PUT update order status
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const order = await prisma.order.findUnique({ where: { id } })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Check authorization - only printer can update most statuses
    const isPrinter = order.printerUserId === session.user.id
    const isBuyer = order.buyerId === session.user.id

    if (!isPrinter && !isBuyer) {
      return NextResponse.json(
        { error: 'Not authorized to update this order' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { status, trackingNumber, printerNotes, buyerNotes } = body

    // Validate status transitions
    const validTransitions: Record<string, string[]> = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['printing', 'cancelled'],
      printing: ['quality_check', 'cancelled'],
      quality_check: ['shipping', 'printing'],
      shipping: ['delivered'],
      delivered: ['completed'],
      completed: [],
      cancelled: [],
    }

    if (status && !validTransitions[order.status]?.includes(status)) {
      return NextResponse.json(
        { error: `Cannot transition from ${order.status} to ${status}` },
        { status: 400 }
      )
    }

    // Only printer can update certain fields
    const updateData: Record<string, unknown> = {}

    if (isPrinter) {
      if (status) updateData.status = status
      if (trackingNumber) updateData.trackingNumber = trackingNumber
      if (printerNotes !== undefined) updateData.printerNotes = printerNotes
      if (status === 'completed') updateData.completedAt = new Date()
    }

    if (isBuyer) {
      if (buyerNotes !== undefined) updateData.buyerNotes = buyerNotes
      // Buyer can only mark as completed (confirm receipt)
      if (status === 'completed' && order.status === 'delivered') {
        updateData.status = status
        updateData.completedAt = new Date()
      }
      // Buyer can cancel pending orders
      if (status === 'cancelled' && order.status === 'pending') {
        updateData.status = status
      }
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json(updatedOrder)
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    )
  }
}
