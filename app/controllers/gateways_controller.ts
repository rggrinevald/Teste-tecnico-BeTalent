import type { HttpContext } from '@adonisjs/core/http'
import prisma from '#services/prisma_service'
import { updatePriorityValidator } from '#validators/gateway_validator'

export default class GatewaysController {
  /**
   * @toggle
   * @summary Ativar ou desativar gateway
   * @tag Gateways
   * @responseBody 200 - {"id": 1, "name": "Gateway 1", "isActive": false, "priority": 1}
   * @responseBody 404 - {"message": "Gateway not found"}
   */
  async toggle({ params, response }: HttpContext) {
    const gateway = await prisma.gateway.findUnique({ where: { id: Number(params.id) } })

    if (!gateway) {
      return response.notFound({ message: 'Gateway not found' })
    }

    const updated = await prisma.gateway.update({
      where: { id: Number(params.id) },
      data: { isActive: !gateway.isActive },
    })

    return response.ok(updated)
  }

  /**
   * @updatePriority
   * @summary Alterar prioridade do gateway
   * @tag Gateways
   * @requestBody {"priority": 2}
   * @responseBody 200 - {"id": 1, "name": "Gateway 1", "isActive": true, "priority": 2}
   * @responseBody 404 - {"message": "Gateway not found"}
   */
  async updatePriority({ params, request, response }: HttpContext) {
    const gateway = await prisma.gateway.findUnique({ where: { id: Number(params.id) } })

    if (!gateway) {
      return response.notFound({ message: 'Gateway not found' })
    }

    const { priority } = await request.validateUsing(updatePriorityValidator)

    const updated = await prisma.gateway.update({
      where: { id: Number(params.id) },
      data: { priority },
    })

    return response.ok(updated)
  }
}
