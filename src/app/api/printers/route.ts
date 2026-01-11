import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/db'

// GET all printers or find nearby
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const latitude = parseFloat(searchParams.get('lat') || '0')
    const longitude = parseFloat(searchParams.get('lng') || '0')
    const radius = parseFloat(searchParams.get('radius') || '50')
    const material = searchParams.get('material')
    const ownerId = searchParams.get('ownerId')

    const where: Record<string, unknown> = {
      isActive: true,
    }

    if (ownerId) {
      where.ownerId = ownerId
    }

    if (material) {
      where.supportedMaterials = { contains: material }
    }

    let printers = await prisma.printer.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        services: {
          where: { isActive: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Filter by distance if location provided
    if (latitude && longitude) {
      printers = printers.filter((printer) => {
        if (!printer.latitude || !printer.longitude) return false
        const distance = calculateDistance(
          latitude,
          longitude,
          printer.latitude,
          printer.longitude
        )
        return distance <= radius && distance <= printer.serviceRadius
      })

      // Sort by distance
      printers.sort((a, b) => {
        const distA = calculateDistance(
          latitude,
          longitude,
          a.latitude!,
          a.longitude!
        )
        const distB = calculateDistance(
          latitude,
          longitude,
          b.latitude!,
          b.longitude!
        )
        return distA - distB
      })
    }

    // Parse JSON fields
    const parsedPrinters = printers.map((printer) => ({
      ...printer,
      buildVolume: JSON.parse(printer.buildVolume || '{}'),
      supportedMaterials: JSON.parse(printer.supportedMaterials || '[]'),
      distance: latitude && longitude && printer.latitude && printer.longitude
        ? calculateDistance(latitude, longitude, printer.latitude, printer.longitude)
        : null,
    }))

    return NextResponse.json(parsedPrinters)
  } catch (error) {
    console.error('Error fetching printers:', error)
    return NextResponse.json(
      { error: 'Failed to fetch printers' },
      { status: 500 }
    )
  }
}

// POST create new printer
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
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
      services,
    } = body

    if (!name || !model || !brand || !location) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create printer
    const printer = await prisma.printer.create({
      data: {
        name,
        model,
        brand,
        buildVolume: JSON.stringify(buildVolume || { x: 200, y: 200, z: 200 }),
        supportedMaterials: JSON.stringify(supportedMaterials || ['PLA']),
        location,
        latitude: latitude || null,
        longitude: longitude || null,
        serviceRadius: serviceRadius || 50,
        basePrintRate: basePrintRate || 0.10,
        hourlyRate: hourlyRate || 5.0,
        ownerId: session.user.id,
      },
    })

    // Mark user as printer if not already
    if (!session.user.isPrinter) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { isPrinter: true },
      })
    }

    // Create services if provided
    if (services && Array.isArray(services)) {
      await prisma.printerService.createMany({
        data: services.map((service: { serviceType: string; name: string; description?: string; price: number }) => ({
          printerId: printer.id,
          serviceType: service.serviceType,
          name: service.name,
          description: service.description,
          price: service.price,
        })),
      })
    }

    // Fetch complete printer with services
    const completePrinter = await prisma.printer.findUnique({
      where: { id: printer.id },
      include: {
        services: true,
        owner: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    })

    return NextResponse.json(completePrinter, { status: 201 })
  } catch (error) {
    console.error('Error creating printer:', error)
    return NextResponse.json(
      { error: 'Failed to create printer' },
      { status: 500 }
    )
  }
}

// Haversine formula to calculate distance between two points
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Earth's radius in km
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
