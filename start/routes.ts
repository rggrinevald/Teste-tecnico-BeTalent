import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import AutoSwagger from 'adonis-autoswagger'
import swagger from '#config/swagger'

const AuthController = () => import('#controllers/auth_controller')
const UsersController = () => import('#controllers/users_controller')
const ProductsController = () => import('#controllers/products_controller')
const ClientsController = () => import('#controllers/clients_controller')
const TransactionsController = () => import('#controllers/transactions_controller')
const GatewaysController = () => import('#controllers/gateways_controller')

router.get('/swagger', async () => {
  return AutoSwagger.default.docs(router.toJSON(), swagger)
})
router.get('/docs', async () => {
  return AutoSwagger.default.ui('/swagger', swagger)
})

router.post('/login', [AuthController, 'login'])
router.post('/transactions', [TransactionsController, 'store'])

router
  .group(() => {
    // ADMIN only
    router
      .group(() => {
        router.put('/gateways/:id/toggle', [GatewaysController, 'toggle'])
        router.put('/gateways/:id/priority', [GatewaysController, 'updatePriority'])
      })
      .use(middleware.role({ roles: ['ADMIN'] }))

    // ADMIN, MANAGER
    router
      .group(() => {
        router.get('/users', [UsersController, 'index'])
        router.post('/users', [UsersController, 'store'])
        router.get('/users/:id', [UsersController, 'show'])
        router.put('/users/:id', [UsersController, 'update'])
        router.delete('/users/:id', [UsersController, 'destroy'])
      })
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER'] }))

    // ADMIN, MANAGER, FINANCE
    router
      .group(() => {
        router.get('/products', [ProductsController, 'index'])
        router.post('/products', [ProductsController, 'store'])
        router.get('/products/:id', [ProductsController, 'show'])
        router.put('/products/:id', [ProductsController, 'update'])
        router.delete('/products/:id', [ProductsController, 'destroy'])
      })
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE'] }))

    // ADMIN, FINANCE
    router
      .post('/transactions/:id/refund', [TransactionsController, 'refund'])
      .use(middleware.role({ roles: ['ADMIN', 'FINANCE'] }))

    // All authenticated users
    router.get('/clients', [ClientsController, 'index'])
    router.get('/clients/:id', [ClientsController, 'show'])
    router.get('/transactions', [TransactionsController, 'index'])
    router.get('/transactions/:id', [TransactionsController, 'show'])
  })
  .use(middleware.auth())
