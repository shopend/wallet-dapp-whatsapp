import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/db'

// GET all designs or filter
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const designerId = searchParams.get('designerId')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: Record<string, unknown> = {
      isActive: true,
    }

    if (category) {
      where.category = category
    }

    if (designerId) {
      where.designerId = designerId
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { tags: { contains: search } },
      ]
    }

    const [designs, total] = await Promise.all([
      prisma.design.findMany({
        where,
        include: {
          designer: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
          _count: {
            select: { reviews: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.design.count({ where }),
    ])

    // Parse JSON fields
    const parsedDesigns = designs.map((design) => ({
      ...design,
      tags: JSON.parse(design.tags || '[]'),
      previewImages: JSON.parse(design.previewImages || '[]'),
      dimensions: design.dimensions ? JSON.parse(design.dimensions) : null,
    }))

    return NextResponse.json({
      designs: parsedDesigns,
      total,
      hasMore: offset + limit < total,
    })
  } catch (error) {
    console.error('Error fetching designs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch designs' },
      { status: 500 }
    )
  }
}

// POST create new design
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!session.user.isDesigner) {
      return NextResponse.json(
        { error: 'Must be registered as a designer' },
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
      modelFile,
      previewImages,
      allowDigitalSale,
      allowPrintSale,
      filamentType,
      printTime,
      weight,
      dimensions,
      infillPercent,
      supportsNeeded,
    } = body

    if (!title || !description || !price || !category || !modelFile) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const design = await prisma.design.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        digitalPrice: digitalPrice ? parseFloat(digitalPrice) : null,
        category,
        tags: JSON.stringify(tags || []),
        modelFile,
        previewImages: JSON.stringify(previewImages || []),
        allowDigitalSale: allowDigitalSale ?? true,
        allowPrintSale: allowPrintSale ?? true,
        filamentType,
        printTime: printTime ? parseInt(printTime) : null,
        weight: weight ? parseFloat(weight) : null,
        dimensions: dimensions ? JSON.stringify(dimensions) : null,
        infillPercent: infillPercent ? parseInt(infillPercent) : null,
        supportsNeeded: supportsNeeded || false,
        designerId: session.user.id,
      },
      include: {
        designer: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    })

    return NextResponse.json(design, { status: 201 })
  } catch (error) {
    console.error('Error creating design:', error)
    return NextResponse.json(
      { error: 'Failed to create design' },
      { status: 500 }
    )
  }
}
