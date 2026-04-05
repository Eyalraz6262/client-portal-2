import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { FilesView } from '@/components/FilesView'
import { SignOutButton } from '@/components/SignOutButton'
import Image from 'next/image'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f5f5f5' }}>
      <header style={{ backgroundColor: '#1a1a1a' }}>
        <div className="max-w-3xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-300">{session.user.name || session.user.email}</span>
            <SignOutButton />
          </div>
          <Image
            src="https://eyalraz.co.il/wp-content/uploads/2021/03/logo_white_on_transparent2.png"
            alt="אייל רז ושות'"
            width={100}
            height={50}
            style={{ objectFit: 'contain' }}
            unoptimized
          />
        </div>
        <div style={{ backgroundColor: '#F5A623', height: '3px' }} />
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">המסמכים שלי</h1>
        <FilesView />
      </main>
    </div>
  )
}
