import prisma from './prisma_service.js'
import Gateway1Service from './gateway1_service.js'
import Gateway2Service from './gateway2_service.js'
import type { GatewayInterface, GatewayPaymentData } from './gateway_interface.js'

const gatewayServices: Record<string, GatewayInterface> = {
  'Gateway 1': new Gateway1Service(),
  'Gateway 2': new Gateway2Service(),
}

interface PurchaseData {
  clientId: number
  products: { id: number; quantity: number }[]
  card: {
    number: string
    cvv: string
  }
}

export default class PaymentService {
  async processPayment(data: PurchaseData) {
    const client = await prisma.client.findUnique({ where: { id: data.clientId } })
    if (!client) {
      throw new Error('Client not found')
    }

    const productIds = data.products.map((p) => p.id)
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } })
    if (products.length !== productIds.length) {
      throw new Error('One or more products not found')
    }

    let totalAmount = 0
    for (const item of data.products) {
      const product = products.find((p) => p.id === item.id)
      if (product) {
        totalAmount += product.amount * item.quantity
      }
    }

    const activeGateways = await prisma.gateway.findMany({
      where: { isActive: true },
      orderBy: { priority: 'asc' },
    })

    if (activeGateways.length === 0) {
      throw new Error('No active gateways available')
    }

    const paymentData: GatewayPaymentData = {
      name: client.name,
      email: client.email,
      cardNumber: data.card.number,
      cvv: data.card.cvv,
      amount: totalAmount,
    }

    for (const gateway of activeGateways) {
      const service = gatewayServices[gateway.name]
      if (!service) continue

      try {
        const result = await service.createTransaction(paymentData)

        if (result.status === 'PAID') {
          const transaction = await prisma.transaction.create({
            data: {
              clientId: client.id,
              gatewayId: gateway.id,
              externalId: result.externalId,
              status: 'PAID',
              amount: totalAmount,
              cardLastNumbers: result.cardLastNumbers,
              products: {
                create: data.products.map((p) => ({
                  productId: p.id,
                  quantity: p.quantity,
                })),
              },
            },
            include: { products: true },
          })

          return transaction
        }
      } catch {
        continue
      }
    }

    throw new Error('All gateways failed to process the payment')
  }

  async refundTransaction(transactionId: number) {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { gateway: true },
    })

    if (!transaction) {
      throw new Error('Transaction not found')
    }

    if (transaction.status !== 'PAID') {
      throw new Error('Only paid transactions can be refunded')
    }

    const service = gatewayServices[transaction.gateway.name]
    if (!service) {
      throw new Error('Gateway service not found')
    }

    const result = await service.refund(transaction.externalId)
    if (!result.success) {
      throw new Error('Refund failed on gateway')
    }

    const updated = await prisma.transaction.update({
      where: { id: transactionId },
      data: { status: 'REFUNDED' },
    })

    return updated
  }
}
