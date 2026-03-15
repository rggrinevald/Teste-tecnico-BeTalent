import type {
  GatewayInterface,
  GatewayPaymentData,
  GatewayPaymentResult,
  GatewayRefundResult,
} from './gateway_interface.js'

export default class Gateway2Service implements GatewayInterface {
  gatewayName = 'Gateway 2'
  private baseUrl = process.env.GATEWAY2_URL || 'http://localhost:3002'
  private authToken = 'tk_f2198cc671b5289fa856'
  private authSecret = '3d15e8ed6131446ea7e3456728b1211f'

  private getAuthHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Gateway-Auth-Token': this.authToken,
      'Gateway-Auth-Secret': this.authSecret,
    }
  }

  async createTransaction(data: GatewayPaymentData): Promise<GatewayPaymentResult> {
    const response = await fetch(`${this.baseUrl}/transacoes`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        valor: data.amount,
        nome: data.name,
        email: data.email,
        numeroCartao: data.cardNumber,
        cvv: data.cvv,
      }),
    })

    if (!response.ok) {
      throw new Error(`Gateway 2 returned status ${response.status}`)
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
    const response = await fetch(`${this.baseUrl}/transacoes/reembolso`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ id: externalId }),
    })

    if (!response.ok) {
      return { success: false }
    }

    return { success: true }
  }
}
