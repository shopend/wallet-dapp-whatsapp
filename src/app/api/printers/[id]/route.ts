import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/db'

// GET single printer
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const printer = await prisma.printer.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            avatar: true,
            bio: true,
            isDesigner: true,
            isPrinter: true,
          },
        },
        services: {
          where: { isActive: true },
        },
      },
    })

    if (!printer) {
      return NextResponse.json({ error: 'Printer not found' }, { status: 404 })
    }

    // Parse JSON fields
    const parsedPrinter = {
      ...printer,
      buildVolume: JSON.parse(printer.buildVolume || '{}'),
      supportedMaterials: JSON.parse(printer.supportedMaterials || '[]'),
    }

    return NextResponse.json(parsedPrinter)
  } catch (error) {
    console.error('Error fetching printer:', error)
    return NextResponse.json(
      { error: 'Failed to fetch printer' },
      { status: 500 }
    )
  }
}

// PUT update printer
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
    const printer = await prisma.printer.findUnique({ where: { id } })

    if (!printer) {
      return NextResponse.json({ error: 'Printer not found' }, { status: 404 })
    }

    if (printer.ownerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Not authorized to edit this printer' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      name,
      model,
      brand,
      buildVolume,
      supportedMaterials,
      location,
      latitude,
      longitude,
      serviceRadius,
      basePrintRate,
      hourlyRate,
      isActive,
    } = body

    const updatedPrinter = await prisma.printer.update({
      where: { id },
      data: {
        name,
        model,
        brand,
        buildVolume: buildVolume ? JSON.stringify(buildVolume) : undefined,
        supportedMaterials: supportedMaterials
          ? JSON.stringify(supportedMaterials)
          : undefined,
        location,
        latitude,
        longitude,
        serviceRadius,
        basePrintRate,
        hourlyRate,
        isActive,
      },
      include: {
        services: true,
      },
    })

    return NextResponse.json(updatedPrinter)
  } catch (error) {
    console.error('Error updating printer:', error)
    return NextResponse.json(
      { error: 'Failed to update printer' },
      { status: 500 }
    )
  }
}

// DELETE printer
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
    const printer = await prisma.printer.findUnique({ where: { id } })

    if (!printer) {
      return NextResponse.json({ error: 'Printer not found' }, { status: 404 })
    }

    if (printer.ownerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Not authorized to delete this printer' },
        { status: 403 }
      )
    }

    await prisma.printer.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting printer:', error)
    return NextResponse.json(
      { error: 'Failed to delete printer' },
      { status: 500 }
    )
  }
}
