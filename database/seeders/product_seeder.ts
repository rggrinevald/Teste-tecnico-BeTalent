import { BaseSeeder } from '@adonisjs/lucid/seeders'
import prisma from '#services/prisma_service'

export default class extends BaseSeeder {
  async run() {
    const products = [
      { name: 'Produto 1', amount: 1990 },
      { name: 'Produto 2', amount: 2990 },
      { name: 'Produto 3', amount: 4990 },
      { name: 'Produto 4', amount: 9990 },
      { name: 'Produto 5', amount: 14990 },
    ]

    for (const p of products) {
      const exists = await prisma.product.findFirst({ where: { name: p.name } })
      if (!exists) {
        await prisma.product.create({ data: p })
      }
    }

    console.log('Produtos criados:')
    products.forEach((p) => console.log(`  ${p.name} → R$ ${(p.amount / 100).toFixed(2)}`))
  }
}