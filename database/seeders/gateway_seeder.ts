import { BaseSeeder } from '@adonisjs/lucid/seeders'
import prisma from '#services/prisma_service'

export default class extends BaseSeeder {
  async run() {
    const gateways = [
      { name: 'Gateway 1', isActive: true, priority: 1 },
      { name: 'Gateway 2', isActive: true, priority: 2 },
    ]

    for (const g of gateways) {
      const exists = await prisma.gateway.findFirst({ where: { name: g.name } })
      if (!exists) {
        await prisma.gateway.create({ data: g })
      }
    }

    console.log('Gateways criados:')
    gateways.forEach((g) => console.log(`  ${g.name} → prioridade ${g.priority}, ativo: ${g.isActive}`))
  }
}