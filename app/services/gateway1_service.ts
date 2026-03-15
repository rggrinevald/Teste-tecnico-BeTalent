import type {
  GatewayInterface,
  GatewayPaymentData,
  GatewayPaymentResult,
  GatewayRefundResult,
} from './gateway_interface.js'

export default class Gateway1Service implements GatewayInterface {
  gatewayName = 'Gateway 1'
  private baseUrl = process.env.GATEWAY1_URL || 'http://localhost:3001'
  private token: string | null = null

  private async authenticate(): Promise<string> {
    if (this.token) return this.token

    const response = await fetch(`${this.baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'dev@betalent.tech',
        token: 'FEC9BB078BF338F464F96B48089EB498',
      }),
    })

    if (!response.ok) {
      throw new Error('Gateway 1 authentication failed')
    }

    const result = (await response.json()) as { token: string }
    this.token = result.token
    return this.token
  }

  async createTransaction(data: GatewayPaymentData): Promise<GatewayPaymentResult> {
    const token = await this.authenticate()

    const response = await fetch(`${this.baseUrl}/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        amount: data.amount,
        name: data.name,
        email: data.email,
        cardNumber: data.cardNumber,
        cvv: data.cvv,
      }),
    })

    if (!response.ok) {
      throw new Error(`Gateway 1 returned status ${response.status}`)
    }

    const result = (await response.json()) as {
      id: string
      status?: string
      cardLastNumbers?: string
    }

    return {
      externalId: String(result.id),
      status: result.status === undefined || result.status === 'paid' ? 'PAID' : 'FAILED',
      cardLastNumbers: result.cardLastNumbers ?? data.cardNumber.slice(-4),
    }
  }

  async refund(externalId: string): Promise<GatewayRefundResult> {
    const token = await this.authenticate()

    const response = await fetch(`${this.baseUrl}/transactions/${externalId}/charge_back`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      return { success: false }
    }

    return { success: true }
  }
}
