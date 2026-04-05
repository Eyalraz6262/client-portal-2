const http = require('http')
const https = require('https')
const { exec } = require('child_process')
const fs = require('fs')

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

  res.end('<h2>Got the code! Close this tab.</h2>')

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
        // Save to file to avoid terminal truncation
        fs.writeFileSync('dropbox-token.txt', json.refresh_token)
        console.log('\nToken saved to dropbox-token.txt')
        console.log('Token length:', json.refresh_token.length)
        console.log('Token:', json.refresh_token)
      } else {
        console.log('Error:', data)
      }
      server.close()
    })
  })

  request.write(postData)
  request.end()
})

server.listen(3001, () => {
  console.log('Opening browser...')
  exec(`start "" "${authUrl}"`)
})
