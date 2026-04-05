const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  const name = process.env.ADMIN_NAME || 'מנהל'

  if (!email || !password) {
    throw new Error('חסרים ADMIN_EMAIL ו-ADMIN_PASSWORD')
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    console.log('משתמש אדמין כבר קיים:', email)
    return
  }

  const hashed = await bcrypt.hash(password, 12)
  await prisma.user.create({
    data: { email, password: hashed, name, role: 'ADMIN' },
  })

  console.log('משתמש אדמין נוצר בהצלחה:', email)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
