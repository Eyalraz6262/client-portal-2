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

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'אין הרשאה' }, { status: 401 })
  }

  const { name, email, password, role, dropboxFolder } = await req.json()

  const data: Record<string, unknown> = {
    name: name || null,
    email,
    role,
    dropboxFolder: dropboxFolder || null,
  }

  if (password) {
    data.password = await bcrypt.hash(password, 12)
  }

  const user = await prisma.user.update({
    where: { id: params.id },
    data,
    select: { id: true, name: true, email: true, role: true, dropboxFolder: true, createdAt: true },
  })

  return NextResponse.json(user)
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'אין הרשאה' }, { status: 401 })
  }

  await prisma.user.delete({ where: { id: params.id } })

  return NextResponse.json({ success: true })
}
