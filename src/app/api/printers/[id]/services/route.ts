import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/db'

// GET services for a printer
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const services = await prisma.printerService.findMany({
      where: {
        printerId: id,
        isActive: true,
      },
    })

    return NextResponse.json(services)
  } catch (error) {
    console.error('Error fetching services:', error)
    return NextResponse.json(
      { error: 'Failed to fetch services' },
      { status: 500 }
    )
  }
}

// POST add new service
export async function POST(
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
        { error: 'Not authorized to add services to this printer' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { serviceType, name, description, price } = body

    if (!serviceType || !name || price === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const service = await prisma.printerService.create({
      data: {
        printerId: id,
        serviceType,
        name,
        description,
        price: parseFloat(price),
      },
    })

    return NextResponse.json(service, { status: 201 })
  } catch (error) {
    console.error('Error creating service:', error)
    return NextResponse.json(
      { error: 'Failed to create service' },
      { status: 500 }
    )
  }
}

// PUT update services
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
        { error: 'Not authorized to update services' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { services } = body

    // Delete existing services and create new ones
    await prisma.printerService.deleteMany({
      where: { printerId: id },
    })

    if (services && Array.isArray(services) && services.length > 0) {
      await prisma.printerService.createMany({
        data: services.map((service: { serviceType: string; name: string; description?: string; price: number }) => ({
          printerId: id,
          serviceType: service.serviceType,
          name: service.name,
          description: service.description,
          price: parseFloat(String(service.price)),
        })),
      })
    }

    const updatedServices = await prisma.printerService.findMany({
      where: { printerId: id },
    })

    return NextResponse.json(updatedServices)
  } catch (error) {
    console.error('Error updating services:', error)
    return NextResponse.json(
      { error: 'Failed to update services' },
      { status: 500 }
    )
  }
}
