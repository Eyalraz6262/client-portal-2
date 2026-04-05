import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (session?.user.role !== 'ADMIN') return null
  return session
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'אין הרשאה' }, { status: 401 })
  }

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, dropboxFolder: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(users)
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'אין הרשאה' }, { status: 401 })
  }

  const { name, email, password, role, dropboxFolder } = await req.json()

  if (!email) {
    return NextResponse.json({ error: 'אימייל הוא שדה חובה' }, { status: 400 })
  }

  const hashedPassword = password ? await bcrypt.hash(password, 12) : undefined

  try {
    const user = await prisma.user.create({
      data: {
        name: name || null,
        email,
        password: hashedPassword,
        role: role || 'CLIENT',
        dropboxFolder: dropboxFolder || null,
      },
      select: { id: true, name: true, email: true, role: true, dropboxFolder: true, createdAt: true },
    })
    return NextResponse.json(user)
  } catch {
    return NextResponse.json({ error: 'אימייל כבר קיים במערכת' }, { status: 409 })
  }
}
