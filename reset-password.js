const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  const hashed = await bcrypt.hash('eyal6262', 12)
  const user = await prisma.user.update({
    where: { email: 'eyal@erh.co.il' },
    data: { password: hashed },
  })
  console.log('סיסמא עודכנה בהצלחה:', user.email)
}

main().catch(console.error).finally(() => prisma.$disconnect())
