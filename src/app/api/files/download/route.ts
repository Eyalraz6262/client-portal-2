import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getDownloadLink } from '@/lib/dropbox'
import { prisma } from '@/lib/db'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'לא מחובר' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const filePath = searchParams.get('path')

  if (!filePath) {
    return NextResponse.json({ error: 'חסר נתיב קובץ' }, { status: 400 })
  }

  // Security: verify the file is inside the user's assigned folder
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { dropboxFolder: true },
  })

  const folder = user?.dropboxFolder?.toLowerCase()
  if (!folder || !filePath.toLowerCase().startsWith(folder)) {
    return NextResponse.json({ error: 'אין הרשאה לגשת לקובץ זה' }, { status: 403 })
  }

  try {
    const link = await getDownloadLink(filePath)
    return NextResponse.json({ link })
  } catch (err: unknown) {
    const error = err as { message?: string }
    return NextResponse.json({ error: error?.message ?? 'שגיאה בהורדת הקובץ' }, { status: 500 })
  }
}
