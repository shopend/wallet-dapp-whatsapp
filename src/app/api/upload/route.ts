import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { v4 as uuid } from 'uuid'
import { existsSync } from 'fs'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const type = formData.get('type') as string // 'model' or 'image'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    const allowedModelTypes = ['.stl', '.obj', '.3mf', '.gcode', '.step', '.stp']
    const allowedImageTypes = ['.jpg', '.jpeg', '.png', '.gif', '.webp']

    const extension = '.' + file.name.split('.').pop()?.toLowerCase()

    if (type === 'model' && !allowedModelTypes.includes(extension)) {
      return NextResponse.json(
        { error: 'Invalid model file type. Allowed: ' + allowedModelTypes.join(', ') },
        { status: 400 }
      )
    }

    if (type === 'image' && !allowedImageTypes.includes(extension)) {
      return NextResponse.json(
        { error: 'Invalid image file type. Allowed: ' + allowedImageTypes.join(', ') },
        { status: 400 }
      )
    }

    // Check file size (50MB max)
    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 50MB' },
        { status: 400 }
      )
    }

    // Create directories if they don't exist
    const uploadDir = join(process.cwd(), 'public', 'uploads', type === 'model' ? 'designs' : 'images')
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    // Generate unique filename
    const filename = `${uuid()}${extension}`
    const filepath = join(uploadDir, filename)

    // Write file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filepath, buffer)

    // Return public URL
    const publicUrl = `/uploads/${type === 'model' ? 'designs' : 'images'}/${filename}`

    return NextResponse.json({
      url: publicUrl,
      filename,
      originalName: file.name,
      size: file.size,
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
}
