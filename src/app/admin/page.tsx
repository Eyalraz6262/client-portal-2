'use client'
import { useEffect, useState } from 'react'
import { signOut } from 'next-auth/react'
import Image from 'next/image'

type User = {
  id: string
  name: string | null
  email: string
  role: string
  dropboxFolder: string | null
  createdAt: string
}

type FormState = {
  name: string
  email: string
  password: string
  role: string
  dropboxFolder: string
}

const emptyForm: FormState = {
  name: '',
  email: '',
  password: '',
  role: 'CLIENT',
  dropboxFolder: '',
}

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  async function loadUsers() {
    const res = await fetch('/api/admin/users')
    const data = await res.json()
    setUsers(data)
    setLoading(false)
  }

  useEffect(() => {
    loadUsers()
  }, [])

  function openAdd() {
    setEditingUser(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  function openEdit(user: User) {
    setEditingUser(user)
    setForm({
      name: user.name ?? '',
      email: user.email,
      password: '',
      role: user.role,
      dropboxFolder: user.dropboxFolder ?? '',
    })
    setShowModal(true)
  }

  async function handleSave() {
    setSaving(true)
    try {
      if (editingUser) {
        await fetch(`/api/admin/users/${editingUser.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      } else {
        await fetch('/api/admin/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      }
      setShowModal(false)
      loadUsers()
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE' })
    setDeleteConfirm(null)
    loadUsers()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header style={{ backgroundColor: '#1a1a1a' }}>
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={openAdd}
              className="text-white px-4 py-2 rounded-lg text-sm font-bold hover:opacity-90 transition-colors"
              style={{ backgroundColor: '#F5A623' }}
            >
              + הוסף לקוח
            </button>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-sm text-gray-400 hover:text-white"
            >
              התנתקות
            </button>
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

      <main className="max-w-5xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : users.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <p className="text-gray-500">אין לקוחות עדיין. לחץ על "הוסף לקוח" להוספה.</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full table-fixed">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase w-32">
                    שם
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase w-48">
                    אימייל
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                    תיקיית דרופבוקס
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase w-24">
                    תפקיד
                  </th>
                  <th className="px-4 py-3 w-32" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 text-sm font-medium text-gray-800 truncate">
                      {user.name || '—'}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 truncate">{user.email}</td>
                    <td className="px-4 py-4 text-sm text-gray-500 font-mono truncate max-w-0">
                      <span title={user.dropboxFolder || ''}>
                        {user.dropboxFolder || (
                          <span className="text-orange-400 font-sans">לא מוגדר</span>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          user.role === 'ADMIN'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {user.role === 'ADMIN' ? 'מנהל' : 'לקוח'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3 justify-end">
                        <button
                          onClick={() => openEdit(user)}
                          className="text-xs text-white px-3 py-1 rounded font-medium"
                          style={{ backgroundColor: '#F5A623' }}
                        >
                          עריכה
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(user.id)}
                          className="text-xs text-white px-3 py-1 rounded font-medium bg-red-500 hover:bg-red-600"
                        >
                          מחיקה
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Modal - Add/Edit User */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-800 mb-6">
              {editingUser ? 'עריכת לקוח' : 'הוספת לקוח חדש'}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">שם מלא</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="ישראל ישראלי"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">אימייל</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="israel@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  סיסמא {editingUser && <span className="text-gray-400 font-normal">(השאר ריק לא לשנות)</span>}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={editingUser ? '••••••••' : 'סיסמא לכניסה'}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  תיקיית דרופבוקס
                </label>
                <input
                  type="text"
                  value={form.dropboxFolder}
                  onChange={(e) => setForm({ ...form, dropboxFolder: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  placeholder="/לקוחות/ישראל ישראלי"
                  dir="ltr"
                />
                <p className="text-xs text-gray-400 mt-1">
                  הנתיב לתיקיה בדרופבוקס שלך, לדוגמה: /clients/israel
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">תפקיד</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="CLIENT">לקוח</option>
                  <option value="ADMIN">מנהל</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSave}
                disabled={saving || !form.email}
                className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'שומר...' : 'שמור'}
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 border border-gray-300 py-2.5 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl text-center">
            <h2 className="text-lg font-bold text-gray-800 mb-2">מחיקת לקוח</h2>
            <p className="text-gray-500 mb-6">האם אתה בטוח? פעולה זו אינה ניתנת לביטול.</p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 bg-red-600 text-white py-2.5 rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                מחיקה
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-gray-300 py-2.5 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
