const http = require('http')
const https = require('https')
const { exec } = require('child_process')

const APP_KEY = 'dmg9o137irkffgp'
const APP_SECRET = '9l2uj9p2flrsomq'
const REDIRECT_URI = 'http://localhost:3001/callback'

const authUrl = `https://www.dropbox.com/oauth2/authorize?client_id=${APP_KEY}&token_access_type=offline&response_type=code&redirect_uri=${encodeURIComponent(REDIRECT_URI)}`

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:3001')
  const code = url.searchParams.get('code')

  if (!code) {
    res.end('No code found')
    return
  }

  res.end('<h2>קיבלנו את הקוד! אפשר לסגור את הטאב הזה ולחזור ל-PowerShell</h2>')

  const postData = new URLSearchParams({
    code,
    grant_type: 'authorization_code',
    client_id: APP_KEY,
    client_secret: APP_SECRET,
    redirect_uri: REDIRECT_URI,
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

  const request = https.request(options, (response) => {
    let data = ''
    response.on('data', (chunk) => (data += chunk))
    response.on('end', () => {
      const json = JSON.parse(data)
      if (json.refresh_token) {
        console.log('\n✅ הצלחה!')
        console.log('REFRESH_TOKEN:', json.refresh_token)
        console.log('\nהעתק את השורה למעלה ושלח אותה בצ\'אט')
      } else {
        console.log('שגיאה:', data)
      }
      server.close()
    })
  })

  request.write(postData)
  request.end()
})

server.listen(3001, () => {
  console.log('פותח דפדפן לאישור...')
  exec(`start "" "${authUrl}"`)
  console.log('אשר את האפליקציה בדפדפן ותחזור לכאן')
})
