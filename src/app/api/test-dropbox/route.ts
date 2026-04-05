import { NextResponse } from 'next/server'
import https from 'https'

export async function GET() {
  const refreshToken = process.env.DROPBOX_REFRESH_TOKEN ?? ''
  const appKey = process.env.DROPBOX_APP_KEY ?? ''
  const appSecret = process.env.DROPBOX_APP_SECRET ?? ''

  const debug = {
    tokenLength: refreshToken.length,
    tokenStart: refreshToken.substring(0, 10),
    tokenEnd: refreshToken.substring(refreshToken.length - 10),
    appKey,
    appSecretLength: appSecret.length,
  }

  return new Promise<NextResponse>((resolve) => {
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

    const req = https.request(options, (res) => {
      let data = ''
      res.on('data', (chunk) => (data += chunk))
      res.on('end', () => {
        resolve(NextResponse.json({ debug, status: res.statusCode, response: data }))
      })
    })

    req.on('error', (e) => resolve(NextResponse.json({ debug, error: e.message })))
    req.write(postData)
    req.end()
  })
}
