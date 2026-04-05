import { Dropbox } from 'dropbox'

async function getAccessToken(): Promise<string> {
  return new Promise((resolve, reject) => {
    const https = require('https')

    const refreshToken = process.env.DROPBOX_REFRESH_TOKEN!
    const appKey = process.env.DROPBOX_APP_KEY!
    const appSecret = process.env.DROPBOX_APP_SECRET!

    const postData = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: appKey,
      client_secret: appSecret,
    }).toString()

    const options = {
      hostname: 'api.dropboxapi.com',
      path: '/oauth2/token',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData),
      },
    }

    const req = https.request(options, (res: any) => {
      let data = ''
      res.on('data', (chunk: any) => (data += chunk))
      res.on('end', () => {
        if (res.statusCode !== 200) {
          console.error('Token refresh error:', res.statusCode, data)
          reject(new Error(`Failed to refresh Dropbox token: ${res.statusCode}`))
          return
        }
        const json = JSON.parse(data)
        resolve(json.access_token)
      })
    })

    req.on('error', reject)
    req.write(postData)
    req.end()
  })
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
