import type { HttpContext } from '@adonisjs/core/http'
import { createTransactionValidator } from '#validators/transaction_validator'
import prisma from '#services/prisma_service'
import PaymentService from '#services/payment_service'

const paymentService = new PaymentService()

export default class TransactionsController {
  /**
   * @store
   * @summary Realizar uma compra
   * @tag Transactions
   * @requestBody {"clientId": 1, "products": [{"id": 1, "quantity": 2}], "card": {"number": "5569000000006063", "cvv": "010"}}
   * @responseBody 201 - {"id": 1, "clientId": 1, "gatewayId": 1, "externalId": "abc-123", "status": "PAID", "amount": 5000, "cardLastNumbers": "6063"}
   */
  async store({ request, response }: HttpContext) {
    const data = await request.validateUsing(createTransactionValidator)

    try {
      const transaction = await paymentService.processPayment({
        clientId: data.clientId,
        products: data.products,
        card: data.card,
      })
      return response.created(transaction)
    } catch (error) {
      return response.badRequest({ message: (error as Error).message })
    }
  }

  /**
   * @index
   * @summary Listar transações
   * @tag Transactions
   * @responseBody 200 - [{"id": 1, "clientId": 1, "gatewayId": 1, "status": "PAID", "amount": 5000, "cardLastNumbers": "6063"}]
   */
  async index({ response }: HttpContext) {
    const transactions = await prisma.transaction.findMany({
      include: {
        client: true,
        gateway: true,
        products: { include: { product: true } },
      },
    })
    return response.ok(transactions)
  }

  /**
   * @show
   * @summary Detalhe de uma transação
   * @tag Transactions
   * @responseBody 200 - {"id": 1, "clientId": 1, "gatewayId": 1, "status": "PAID", "amount": 5000, "cardLastNumbers": "6063"}
   * @responseBody 404 - {"message": "Transaction not found"}
   */
  async show({ params, response }: HttpContext) {
    const transaction = await prisma.transaction.findUnique({
      where: { id: Number(params.id) },
      include: {
        client: true,
        gateway: true,
        products: { include: { product: true } },
      },
    })

    if (!transaction) {
      return response.notFound({ message: 'Transaction not found' })
    }

    return response.ok(transaction)
  }

  /**
   * @refund
   * @summary Reembolsar uma transação
   * @tag Transactions
   * @responseBody 200 - {"id": 1, "status": "REFUNDED"}
   * @responseBody 400 - {"message": "Only paid transactions can be refunded"}
   */
  async refund({ params, response }: HttpContext) {
    try {
      const transaction = await paymentService.refundTransaction(Number(params.id))
      return response.ok(transaction)
    } catch (error) {
      return response.badRequest({ message: (error as Error).message })
    }
  }
}
