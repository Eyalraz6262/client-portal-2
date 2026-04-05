'use client'
import { useEffect, useState } from 'react'

type FileEntry = {
  name: string
  path: string
  size: number
  modified: string
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('he-IL', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function FileIcon({ name }: { name: string }) {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''

  if (['pdf'].includes(ext)) {
    return (
      <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
        <span className="text-red-600 text-xs font-bold">PDF</span>
      </div>
    )
  }
  if (['xlsx', 'xls', 'csv'].includes(ext)) {
    return (
      <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
        <span className="text-green-600 text-xs font-bold">XLS</span>
      </div>
    )
  }
  if (['docx', 'doc'].includes(ext)) {
    return (
      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
        <span className="text-blue-600 text-xs font-bold">DOC</span>
      </div>
    )
  }
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
    return (
      <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
        <span className="text-purple-600 text-xs font-bold">IMG</span>
      </div>
    )
  }
  return (
    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
      <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    </div>
  )
}

export function FilesView() {
  const [files, setFiles] = useState<FileEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [downloading, setDownloading] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/files')
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError(data.error)
        } else {
          setFiles(data.files ?? [])
          if (data.message) setMessage(data.message)
        }
      })
      .catch(() => setError('שגיאה בטעינת הקבצים'))
      .finally(() => setLoading(false))
  }, [])

  async function handleDownload(file: FileEntry) {
    setDownloading(file.path)
    try {
      const res = await fetch(`/api/files/download?path=${encodeURIComponent(file.path)}`)
      const data = await res.json()
      if (data.link) {
        window.open(data.link, '_blank')
      } else {
        alert('שגיאה בהורדת הקובץ')
      }
    } catch {
      alert('שגיאה בהורדת הקובץ')
    } finally {
      setDownloading(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  if (message || files.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
        <svg
          className="w-12 h-12 text-gray-300 mx-auto mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
          />
        </svg>
        <p className="text-gray-500">{message || 'אין קבצים להצגה כרגע'}</p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="divide-y divide-gray-100">
        {files.map((file) => (
          <div key={file.path} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50">
            <FileIcon name={file.name} />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-800 truncate">{file.name}</p>
              <p className="text-sm text-gray-400">
                {formatSize(file.size)} · {formatDate(file.modified)}
              </p>
            </div>
            <button
              onClick={() => handleDownload(file)}
              disabled={downloading === file.path}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50 flex-shrink-0"
            >
              {downloading === file.path ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
              )}
              הורדה
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
