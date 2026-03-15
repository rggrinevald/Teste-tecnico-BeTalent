import { BaseSeeder } from '@adonisjs/lucid/seeders'
import hash from '@adonisjs/core/services/hash'
import prisma from '#services/prisma_service'

export default class extends BaseSeeder {
  async run() {
    const users = [
      { email: 'admin@betalent.com', password: 'admin123', role: 'ADMIN' },
      { email: 'manager@betalent.com', password: 'manager123', role: 'MANAGER' },
      { email: 'finance@betalent.com', password: 'finance123', role: 'FINANCE' },
      { email: 'user@betalent.com', password: 'user123', role: 'USER' },
    ]

    for (const u of users) {
      await prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: {
          email: u.email,
          password: await hash.make(u.password),
          role: u.role as any,
        },
      })
    }

    console.log('Usuários criados:')
    console.log('  ADMIN   → admin@betalent.com   / admin123')
    console.log('  MANAGER → manager@betalent.com / manager123')
    console.log('  FINANCE → finance@betalent.com / finance123')
    console.log('  USER    → user@betalent.com    / user123')
  }
}