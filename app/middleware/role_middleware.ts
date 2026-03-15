import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import prisma from '#services/prisma_service'

export default class RoleMiddleware {
  async handle(ctx: HttpContext, next: NextFn, options: { roles: string[] }) {
    const userId = ctx.auth.user?.id

    if (!userId) {
      return ctx.response.unauthorized({ message: 'Not authenticated' })
    }

    const user = await prisma.user.findUnique({ where: { id: userId } })

    if (!user || !options.roles.includes(user.role)) {
      return ctx.response.forbidden({ message: 'Insufficient permissions' })
    }

    return next()
  }
}
