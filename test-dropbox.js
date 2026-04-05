const https = require('https')
const fs = require('fs')

const token = fs.readFileSync('dropbox-token.txt', 'utf8').trim()
const APP_KEY = 'dmg9o137irkffgp'
const APP_SECRET = '9l2uj9p2flrsomq'

console.log('Token:', token)
console.log('App Key:', APP_KEY)
console.log('App Secret:', APP_SECRET)

const postData = new URLSearchParams({
  grant_type: 'refresh_token',
  refresh_token: token,
  client_id: APP_KEY,
  client_secret: APP_SECRET,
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
    console.log('Status:', res.statusCode)
    console.log('Response:', data)
  })
})

req.write(postData)
req.end()
