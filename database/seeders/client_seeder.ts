import { BaseSeeder } from '@adonisjs/lucid/seeders'
import prisma from '#services/prisma_service'

export default class extends BaseSeeder {
  async run() {
    const clients = [
      { name: 'João Silva', email: 'joao.silva@email.com' },
      { name: 'Maria Souza', email: 'maria.souza@email.com' },
      { name: 'Carlos Oliveira', email: 'carlos.oliveira@email.com' },
      { name: 'Ana Lima', email: 'ana.lima@email.com' },
      { name: 'Pedro Santos', email: 'pedro.santos@email.com' },
    ]

    for (const c of clients) {
      await prisma.client.upsert({
        where: { email: c.email },
        update: {},
        create: c,
      })
    }

    console.log('Clientes criados:')
    clients.forEach((c) => console.log(`  ${c.name} → ${c.email}`))
  }
}