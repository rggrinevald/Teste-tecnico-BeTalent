import path from 'node:path'
import url from 'node:url'

export default {
  path: path.dirname(url.fileURLToPath(import.meta.url)) + '/../',
  title: 'Payment API - Multi-Gateway',
  version: '1.0.0',
  description: 'API de pagamentos com suporte a múltiplos gateways e fallback automático',
  tagIndex: 1,
  productionEnv: 'production',
  info: {
    title: 'Payment API - Multi-Gateway',
    version: '1.0.0',
    description: 'API de pagamentos com suporte a múltiplos gateways e fallback automático',
  },
  snakeCase: true,
  debug: false,
  ignore: ['/swagger', '/docs'],
  preferredPutPatch: 'PUT',
  common: {
    parameters: {},
    headers: {},
  },
  securitySchemes: {
    BearerAuth: {
      type: 'http',
      scheme: 'bearer',
    },
  },
  authMiddlewares: ['auth'],
  defaultSecurityScheme: 'BearerAuth',
  persistAuthorization: true,
  showFullPath: false,
}
