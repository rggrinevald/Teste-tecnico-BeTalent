import type { HttpContext } from '@adonisjs/core/http'
import { createProductValidator, updateProductValidator } from '#validators/product_validator'
import prisma from '#services/prisma_service'

export default class ProductsController {
  /**
   * @index
   * @summary Listar produtos
   * @tag Products
   * @responseBody 200 - [{"id": 1, "name": "Produto X", "amount": 2990, "createdAt": "2024-01-01T00:00:00.000Z", "updatedAt": "2024-01-01T00:00:00.000Z"}]
   */
  async index({ response }: HttpContext) {
    const products = await prisma.product.findMany()
    return response.ok(products)
  }

  /**
   * @store
   * @summary Criar produto
   * @tag Products
   * @requestBody {"name": "Produto X", "amount": 2990}
   * @responseBody 201 - {"id": 1, "name": "Produto X", "amount": 2990, "createdAt": "2024-01-01T00:00:00.000Z", "updatedAt": "2024-01-01T00:00:00.000Z"}
   */
  async store({ request, response }: HttpContext) {
    const data = await request.validateUsing(createProductValidator)

    const product = await prisma.product.create({ data })
    return response.created(product)
  }

  /**
   * @show
   * @summary Detalhe do produto
   * @tag Products
   * @responseBody 200 - {"id": 1, "name": "Produto X", "amount": 2990, "createdAt": "2024-01-01T00:00:00.000Z", "updatedAt": "2024-01-01T00:00:00.000Z"}
   * @responseBody 404 - {"message": "Product not found"}
   */
  async show({ params, response }: HttpContext) {
    const product = await prisma.product.findUnique({
      where: { id: Number(params.id) },
    })

    if (!product) {
      return response.notFound({ message: 'Product not found' })
    }

    return response.ok(product)
  }

  /**
   * @update
   * @summary Atualizar produto
   * @tag Products
   * @requestBody {"name": "Novo Nome", "amount": 3500}
   * @responseBody 200 - {"id": 1, "name": "Novo Nome", "amount": 3500, "createdAt": "2024-01-01T00:00:00.000Z", "updatedAt": "2024-01-01T00:00:00.000Z"}
   * @responseBody 404 - {"message": "Product not found"}
   */
  async update({ params, request, response }: HttpContext) {
    const data = await request.validateUsing(updateProductValidator)

    const existing = await prisma.product.findUnique({ where: { id: Number(params.id) } })
    if (!existing) {
      return response.notFound({ message: 'Product not found' })
    }

    const product = await prisma.product.update({
      where: { id: Number(params.id) },
      data,
    })

    return response.ok(product)
  }

  /**
   * @destroy
   * @summary Remover produto
   * @tag Products
   * @responseBody 404 - {"message": "Product not found"}
   */
  async destroy({ params, response }: HttpContext) {
    const existing = await prisma.product.findUnique({ where: { id: Number(params.id) } })
    if (!existing) {
      return response.notFound({ message: 'Product not found' })
    }

    await prisma.product.delete({ where: { id: Number(params.id) } })
    return response.noContent()
  }
}
