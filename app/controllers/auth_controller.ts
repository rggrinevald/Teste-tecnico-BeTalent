import type { HttpContext } from '@adonisjs/core/http'
import { loginValidator } from '#validators/auth_validator'
import User from '#models/user'

export default class AuthController {
  /**
   * @login
   * @summary Autenticar usuário
   * @tag Auth
   * @requestBody {"email": "admin@betalent.com", "password": "admin123"}
   * @responseBody 200 - {"type": "bearer", "token": "oat_...", "userId": 1}
   */
  async login({ request, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)

    const user = await User.verifyCredentials(email, password)
    const token = await User.accessTokens.create(user)

    return response.ok({
      type: 'bearer',
      token: token.value!.release(),
      userId: user.id,
    })
  }
}
