export interface GatewayPaymentData {
  name: string
  email: string
  cardNumber: string
  cvv: string
  amount: number
}

export interface GatewayPaymentResult {
  externalId: string
  status: 'PAID' | 'FAILED'
  cardLastNumbers: string
}

export interface GatewayRefundResult {
  success: boolean
}

export interface GatewayInterface {
  gatewayName: string
  createTransaction(data: GatewayPaymentData): Promise<GatewayPaymentResult>
  refund(externalId: string): Promise<GatewayRefundResult>
}
