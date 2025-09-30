export interface VNPayPaymentRequest {
  amount: number
  bankCode?: string
  language?: string
  orderInfo?: string
}

export interface VNPayPaymentResponse {
  success: boolean
  paymentUrl?: string
  orderId?: string
  amount?: number
  error?: string
}

export class VNPayService {
  static async createPayment(request: VNPayPaymentRequest): Promise<VNPayPaymentResponse> {
    try {
      const response = await fetch('/api/vnpay/create-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Failed to create payment'
        }
      }

      return data
    } catch (error) {
      console.error('VNPay payment creation error:', error)
      return {
        success: false,
        error: 'Network error occurred'
      }
    }
  }

  static redirectToPayment(paymentUrl: string) {
    if (typeof window !== 'undefined') {
      window.location.href = paymentUrl
    }
  }

  static getBankCodeLabel(bankCode: string): string {
    const bankLabels: { [key: string]: string } = {
      'NCB': 'Ngân hàng NCB',
      'SACOMBANK': 'Ngân hàng Sacombank',
      'EXIMBANK': 'Ngân hàng Eximbank',
      'MSBANK': 'Ngân hàng MSB',
      'NAMABANK': 'Ngân hàng NamABank',
      'VNMART': 'Vi dien tu VnMart',
      'VIETINBANK': 'Ngân hàng Vietinbank',
      'VIETCOMBANK': 'Ngân hàng Vietcombank',
      'HDBANK': 'Ngân hàng HDBank',
      'AGRIBANK': 'Ngân hàng Agribank',
      'TECHCOMBANK': 'Ngân hàng Techcombank',
      'TPBANK': 'Ngân hàng TPBank',
      'DONGABANK': 'Ngân hàng DongABank',
      'ACB': 'Ngân hàng ACB',
      'OCB': 'Ngân hàng OCB',
      'SHB': 'Ngân hàng SHB',
      'SCB': 'Ngân hàng SCB',
    }
    
    return bankLabels[bankCode] || bankCode
  }

  static getAvailableBanks() {
    return [
      { code: 'NCB', name: 'Ngân hàng NCB' },
      { code: 'SACOMBANK', name: 'Ngân hàng Sacombank' },
      { code: 'EXIMBANK', name: 'Ngân hàng Eximbank' },
      { code: 'MSBANK', name: 'Ngân hàng MSB' },
      { code: 'NAMABANK', name: 'Ngân hàng NamABank' },
      { code: 'VNMART', name: 'Vi dien tu VnMart' },
      { code: 'VIETINBANK', name: 'Ngân hàng Vietinbank' },
      { code: 'VIETCOMBANK', name: 'Ngân hàng Vietcombank' },
      { code: 'HDBANK', name: 'Ngân hàng HDBank' },
      { code: 'AGRIBANK', name: 'Ngân hàng Agribank' },
      { code: 'TECHCOMBANK', name: 'Ngân hàng Techcombank' },
      { code: 'TPBANK', name: 'Ngân hàng TPBank' },
      { code: 'DONGABANK', name: 'Ngân hàng DongABank' },
      { code: 'ACB', name: 'Ngân hàng ACB' },
      { code: 'OCB', name: 'Ngân hàng OCB' },
      { code: 'SHB', name: 'Ngân hàng SHB' },
      { code: 'SCB', name: 'Ngân hàng SCB' },
    ]
  }
} 