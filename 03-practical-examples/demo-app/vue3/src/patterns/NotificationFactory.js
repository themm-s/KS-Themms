// Factory Pattern - создание различных типов уведомлений

class Notification {
  constructor(type, data) {
    this.type = type
    this.data = data
    this.id = Date.now().toString()
    this.createdAt = new Date().toISOString()
  }

  getMessage() {
    return this.data.message || 'Уведомление'
  }

  getTimestamp() {
    return this.data.timestamp || this.createdAt
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      message: this.getMessage(),
      timestamp: this.getTimestamp(),
      createdAt: this.createdAt,
      ...this.data
    }
  }
}

class SuccessNotification extends Notification {
  constructor(data) {
    super('success', data)
    this.icon = '✅'
    this.color = '#27ae60'
  }
}

class ErrorNotification extends Notification {
  constructor(data) {
    super('error', data)
    this.icon = '❌'
    this.color = '#e74c3c'
  }
}

class WarningNotification extends Notification {
  constructor(data) {
    super('warning', data)
    this.icon = '⚠️'
    this.color = '#f39c12'
  }
}

// Factory для создания уведомлений
export class NotificationFactory {
  static createNotification(type, data = {}) {
    switch (type) {
      case 'success':
        return new SuccessNotification(data)
      case 'error':
        return new ErrorNotification(data)
      case 'warning':
        return new WarningNotification(data)
      default:
        throw new Error(`Неизвестный тип уведомления: ${type}`)
    }
  }

  static getAvailableTypes() {
    return ['success', 'error', 'warning']
  }

  static validateType(type) {
    return this.getAvailableTypes().includes(type)
  }
}
