import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/db'

// GET single design
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const design = await prisma.design.findUnique({
      where: { id },
      include: {
        designer: {
          select: {
            id: true,
            name: true,
            avatar: true,
            bio: true,
            isDesigner: true,
            isPrinter: true,
          },
        },
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!design) {
      return NextResponse.json({ error: 'Design not found' }, { status: 404 })
    }

    // Parse JSON fields
    const parsedDesign = {
      ...design,
      tags: JSON.parse(design.tags || '[]'),
      previewImages: JSON.parse(design.previewImages || '[]'),
      dimensions: design.dimensions ? JSON.parse(design.dimensions) : null,
    }

    return NextResponse.json(parsedDesign)
  } catch (error) {
    console.error('Error fetching design:', error)
    return NextResponse.json(
      { error: 'Failed to fetch design' },
      { status: 500 }
    )
  }
}

// PUT update design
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
    const design = await prisma.design.findUnique({ where: { id } })

    if (!design) {
      return NextResponse.json({ error: 'Design not found' }, { status: 404 })
    }

    if (design.designerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Not authorized to edit this design' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      title,
      description,
      price,
      digitalPrice,
      category,
      tags,
      previewImages,
      allowDigitalSale,
      allowPrintSale,
      filamentType,
      printTime,
      weight,
      dimensions,
      infillPercent,
      supportsNeeded,
      isActive,
    } = body

    const updatedDesign = await prisma.design.update({
      where: { id },
      data: {
        title,
        description,
        price: price ? parseFloat(price) : undefined,
        digitalPrice: digitalPrice ? parseFloat(digitalPrice) : undefined,
        category,
        tags: tags ? JSON.stringify(tags) : undefined,
        previewImages: previewImages ? JSON.stringify(previewImages) : undefined,
        allowDigitalSale,
        allowPrintSale,
        filamentType,
        printTime: printTime ? parseInt(printTime) : undefined,
        weight: weight ? parseFloat(weight) : undefined,
        dimensions: dimensions ? JSON.stringify(dimensions) : undefined,
        infillPercent: infillPercent ? parseInt(infillPercent) : undefined,
        supportsNeeded,
        isActive,
      },
    })

    return NextResponse.json(updatedDesign)
  } catch (error) {
    console.error('Error updating design:', error)
    return NextResponse.json(
      { error: 'Failed to update design' },
      { status: 500 }
    )
  }
}

// DELETE design
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const design = await prisma.design.findUnique({ where: { id } })

    if (!design) {
      return NextResponse.json({ error: 'Design not found' }, { status: 404 })
    }

    if (design.designerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Not authorized to delete this design' },
        { status: 403 }
      )
    }

    await prisma.design.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting design:', error)
    return NextResponse.json(
      { error: 'Failed to delete design' },
      { status: 500 }
    )
  }
}
