import type { HttpContext } from '@adonisjs/core/http'
import { createUserValidator, updateUserValidator } from '#validators/user_validator'
import prisma from '#services/prisma_service'
import hash from '@adonisjs/core/services/hash'

export default class UsersController {
  /**
   * @index
   * @summary Listar usuários
   * @tag Users
   * @responseBody 200 - [{"id": 1, "email": "admin@betalent.com", "role": "ADMIN", "createdAt": "2024-01-01T00:00:00.000Z", "updatedAt": "2024-01-01T00:00:00.000Z"}]
   */
  async index({ response }: HttpContext) {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, role: true, createdAt: true, updatedAt: true },
    })
    return response.ok(users)
  }

  /**
   * @store
   * @summary Criar usuário
   * @tag Users
   * @requestBody {"email": "novo@example.com", "password": "senha123", "role": "USER"}
   * @responseBody 201 - {"id": 1, "email": "novo@example.com", "role": "USER", "createdAt": "2024-01-01T00:00:00.000Z", "updatedAt": "2024-01-01T00:00:00.000Z"}
   */
  async store({ request, response }: HttpContext) {
    const data = await request.validateUsing(createUserValidator)
    const hashedPassword = await hash.make(data.password)

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        role: data.role as any,
      },
      select: { id: true, email: true, role: true, createdAt: true, updatedAt: true },
    })

    return response.created(user)
  }

  /**
   * @show
   * @summary Detalhe do usuário
   * @tag Users
   * @responseBody 200 - {"id": 1, "email": "admin@betalent.com", "role": "ADMIN", "createdAt": "2024-01-01T00:00:00.000Z", "updatedAt": "2024-01-01T00:00:00.000Z"}
   * @responseBody 404 - {"message": "User not found"}
   */
  async show({ params, response }: HttpContext) {
    const user = await prisma.user.findUnique({
      where: { id: Number(params.id) },
      select: { id: true, email: true, role: true, createdAt: true, updatedAt: true },
    })

    if (!user) {
      return response.notFound({ message: 'User not found' })
    }

    return response.ok(user)
  }

  /**
   * @update
   * @summary Atualizar usuário
   * @tag Users
   * @requestBody {"email": "atualizado@example.com", "password": "novasenha", "role": "MANAGER"}
   * @responseBody 200 - {"id": 1, "email": "atualizado@example.com", "role": "MANAGER", "createdAt": "2024-01-01T00:00:00.000Z", "updatedAt": "2024-01-01T00:00:00.000Z"}
   * @responseBody 404 - {"message": "User not found"}
   */
  async update({ params, request, response }: HttpContext) {
    const data = await request.validateUsing(updateUserValidator)

    const existing = await prisma.user.findUnique({ where: { id: Number(params.id) } })
    if (!existing) {
      return response.notFound({ message: 'User not found' })
    }

    const updateData: any = { ...data }
    if (data.password) {
      updateData.password = await hash.make(data.password)
    }

    const user = await prisma.user.update({
      where: { id: Number(params.id) },
      data: updateData,
      select: { id: true, email: true, role: true, createdAt: true, updatedAt: true },
    })

    return response.ok(user)
  }

  /**
   * @destroy
   * @summary Remover usuário
   * @tag Users
   * @responseBody 404 - {"message": "User not found"}
   */
  async destroy({ params, response }: HttpContext) {
    const existing = await prisma.user.findUnique({ where: { id: Number(params.id) } })
    if (!existing) {
      return response.notFound({ message: 'User not found' })
    }

    await prisma.user.delete({ where: { id: Number(params.id) } })
    return response.noContent()
  }
}
