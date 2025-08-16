// Базовый класс стратегии платежа
class PaymentStrategy {
  process(amount) {
    throw new Error('Метод process должен быть реализован')
  }
}

// Конкретные стратегии платежей
class CreditCardStrategy extends PaymentStrategy {
  process(amount) {
    return `💳 Оплата кредитной картой: ${amount}₽`
  }
}

class DebitCardStrategy extends PaymentStrategy {
  process(amount) {
    return `💳 Оплата дебетовой картой: ${amount}₽`
  }
}

class PayPalStrategy extends PaymentStrategy {
  process(amount) {
    return `🔗 Оплата через PayPal: ${amount}₽`
  }
}

class CryptoStrategy extends PaymentStrategy {
  process(amount) {
    return `₿ Оплата криптовалютой: ${amount}₽`
  }
}

// Контекст для использования стратегий
export class PaymentProcessor {
  constructor() {
    this.strategies = {
      credit: new CreditCardStrategy(),
      debit: new DebitCardStrategy(),
      paypal: new PayPalStrategy(),
      crypto: new CryptoStrategy()
    }
  }

  // Обработка платежа с использованием выбранной стратегии
  processPayment(amount, paymentType) {
    const strategy = this.strategies[paymentType]
    
    if (!strategy) {
      throw new Error(`Неизвестный тип оплаты: ${paymentType}`)
    }

    if (amount <= 0) {
      throw new Error('Сумма должна быть больше нуля')
    }

    return strategy.process(amount)
  }

  // Добавление новой стратегии
  addStrategy(name, strategy) {
    if (!(strategy instanceof PaymentStrategy)) {
      throw new Error('Стратегия должна наследоваться от PaymentStrategy')
    }
    
    this.strategies[name] = strategy
  }

  // Удаление стратегии
  removeStrategy(name) {
    if (this.strategies[name]) {
      delete this.strategies[name]
    }
  }

  // Получение списка доступных стратегий
  getAvailableStrategies() {
    return Object.keys(this.strategies)
  }

  // Проверка доступности стратегии
  hasStrategy(name) {
    return !!this.strategies[name]
  }
}
