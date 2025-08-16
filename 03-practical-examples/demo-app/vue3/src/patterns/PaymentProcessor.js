// Strategy Pattern - обработка различных способов оплаты

// Стратегии оплаты
class CreditCardPaymentStrategy {
  async process(amount) {
    // Имитация обработки оплаты картой
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    return {
      success: true,
      method: 'credit_card',
      amount,
      transactionId: `CC_${Date.now()}`,
      fee: amount * 0.025, // 2.5% комиссия
      total: amount + (amount * 0.025),
      message: 'Оплата картой прошла успешно',
      timestamp: new Date().toISOString()
    }
  }
}

class PayPalPaymentStrategy {
  async process(amount) {
    // Имитация обработки оплаты через PayPal
    await new Promise(resolve => setTimeout(resolve, 800))
    
    return {
      success: true,
      method: 'paypal',
      amount,
      transactionId: `PP_${Date.now()}`,
      fee: amount * 0.029 + 0.30, // 2.9% + $0.30 комиссия
      total: amount + (amount * 0.029) + 0.30,
      message: 'Оплата через PayPal прошла успешно',
      timestamp: new Date().toISOString()
    }
  }
}

class CryptoPaymentStrategy {
  async process(amount) {
    // Имитация обработки оплаты криптовалютой
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    return {
      success: true,
      method: 'crypto',
      amount,
      transactionId: `CR_${Date.now()}`,
      fee: amount * 0.01, // 1% комиссия
      total: amount + (amount * 0.01),
      message: 'Оплата криптовалютой прошла успешно',
      timestamp: new Date().toISOString()
    }
  }
}

// Контекст для обработки оплаты
export class PaymentProcessor {
  constructor() {
    this.strategies = {
      credit: new CreditCardPaymentStrategy(),
      paypal: new PayPalPaymentStrategy(),
      crypto: new CryptoPaymentStrategy()
    }
  }

  async processPayment(method, amount) {
    const strategy = this.strategies[method]
    
    if (!strategy) {
      throw new Error(`Неподдерживаемый способ оплаты: ${method}`)
    }

    try {
      const result = await strategy.process(amount)
      console.log(`Оплата ${method} обработана:`, result)
      return result
    } catch (error) {
      console.error(`Ошибка обработки оплаты ${method}:`, error)
      throw new Error(`Ошибка обработки оплаты: ${error.message}`)
    }
  }

  getAvailableMethods() {
    return Object.keys(this.strategies)
  }

  addStrategy(name, strategy) {
    this.strategies[name] = strategy
  }

  removeStrategy(name) {
    if (this.strategies[name]) {
      delete this.strategies[name]
    }
  }
}
