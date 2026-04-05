import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { listFiles } from '@/lib/dropbox'
import { prisma } from '@/lib/db'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'לא מחובר' }, { status: 401 })
  }

  // Fetch fresh folder path from DB so admin changes take effect immediately
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { dropboxFolder: true },
  })

  const folder = user?.dropboxFolder
  if (!folder) {
    return NextResponse.json({ files: [], message: 'תיקיית המסמכים טרם הוגדרה. אנא צור קשר עם המשרד.' })
  }

  try {
    const files = await listFiles(folder)
    return NextResponse.json({ files })
  } catch (err: unknown) {
    const error = err as { message?: string }
    return NextResponse.json({ error: error?.message ?? 'שגיאה בטעינת הקבצים' }, { status: 500 })
  }
}
