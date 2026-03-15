import type { HttpContext } from '@adonisjs/core/http'
import prisma from '#services/prisma_service'

export default class ClientsController {
  /**
   * @index
   * @summary Listar clientes
   * @tag Clients
   * @responseBody 200 - [{"id": 1, "name": "Cliente Exemplo", "email": "cliente@example.com", "createdAt": "2024-01-01T00:00:00.000Z", "updatedAt": "2024-01-01T00:00:00.000Z"}]
   */
  async index({ response }: HttpContext) {
    const clients = await prisma.client.findMany()
    return response.ok(clients)
  }

  /**
   * @show
   * @summary Detalhe do cliente com suas compras
   * @tag Clients
   * @responseBody 200 - {"id": 1, "name": "Cliente Exemplo", "email": "cliente@example.com", "transactions": []}
   * @responseBody 404 - {"message": "Client not found"}
   */
  async show({ params, response }: HttpContext) {
    const client = await prisma.client.findUnique({
      where: { id: Number(params.id) },
      include: {
        transactions: {
          include: {
            products: {
              include: { product: true },
            },
            gateway: true,
          },
        },
      },
    })

    if (!client) {
      return response.notFound({ message: 'Client not found' })
    }

    return response.ok(client)
  }
}
