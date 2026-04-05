const fs = require('fs')

const token = fs.readFileSync('dropbox-token.txt', 'utf8').trim()
console.log('Token from file:', token)
console.log('Token length:', token.length)

// Update .env
let env = fs.readFileSync('.env', 'utf8')
env = env.replace(/DROPBOX_REFRESH_TOKEN=".*"/, `DROPBOX_REFRESH_TOKEN="${token}"`)
fs.writeFileSync('.env', env)

// Update .env.local
let envLocal = fs.readFileSync('.env.local', 'utf8')
envLocal = envLocal.replace(/DROPBOX_REFRESH_TOKEN=".*"/, `DROPBOX_REFRESH_TOKEN="${token}"`)
fs.writeFileSync('.env.local', envLocal)

console.log('Updated .env and .env.local successfully!')
