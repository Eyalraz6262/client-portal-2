import { Dropbox } from 'dropbox'

async function getAccessToken(): Promise<string> {
  const refreshToken = (process.env.DROPBOX_REFRESH_TOKEN ?? '').trim()
  const appKey = (process.env.DROPBOX_APP_KEY ?? '').trim()
  const appSecret = (process.env.DROPBOX_APP_SECRET ?? '').trim()

  const credentials = Buffer.from(`${appKey}:${appSecret}`).toString('base64')

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  }).toString()

  console.log('Token refresh attempt, token length:', refreshToken.length, 'starts:', refreshToken.substring(0, 8))

  const res = await fetch('https://api.dropboxapi.com/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${credentials}`,
    },
    body,
    cache: 'no-store',
  })

  const text = await res.text()

  if (!res.ok) {
    console.error('Token refresh error:', res.status, text)
    throw new Error(`Failed to refresh Dropbox token: ${res.status}`)
  }

  const data = JSON.parse(text)
  return data.access_token
}

function getClient(accessToken: string) {
  return new Dropbox({ accessToken, fetch })
}

export type FileEntry = {
  name: string
  path: string
  size: number
  modified: string
}

export async function listFiles(folderPath: string): Promise<FileEntry[]> {
  const accessToken = await getAccessToken()
  const dbx = getClient(accessToken)
  const path = folderPath === '/' ? '' : folderPath

  try {
    const response = await dbx.filesListFolder({ path, recursive: false })

    return response.result.entries
      .filter((e) => e['.tag'] === 'file')
      .map((e) => {
        const f = e as { name: string; path_lower?: string; size: number; client_modified: string }
        return {
          name: f.name,
          path: f.path_lower ?? '',
          size: f.size,
          modified: f.client_modified,
        }
      })
  } catch (err: unknown) {
    const error = err as { status?: number; message?: string; error?: string }
    console.error('Dropbox listFiles error:', JSON.stringify(err))
    if (error?.status === 409) {
      throw new Error('תיקיה לא נמצאה בדרופבוקס')
    }
    throw new Error(error?.message || error?.error || 'שגיאה בחיבור לדרופבוקס')
  }
}

export async function getDownloadLink(filePath: string): Promise<string> {
  const accessToken = await getAccessToken()
  const dbx = getClient(accessToken)
  const response = await dbx.filesGetTemporaryLink({ path: filePath })
  return response.result.link
}
