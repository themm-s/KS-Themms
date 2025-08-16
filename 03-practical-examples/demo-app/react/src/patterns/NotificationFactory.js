// Базовый класс уведомления
class Notification {
  constructor(message) {
    this.message = message
    this.timestamp = new Date()
  }

  show() {
    console.log(`${this.icon} ${this.message}`)
  }
}

// Специализированные классы уведомлений
class SuccessNotification extends Notification {
  constructor(message) {
    super(message)
    this.type = 'success'
    this.icon = '✅'
    this.style = 'success'
  }
}

class ErrorNotification extends Notification {
  constructor(message) {
    super(message)
    this.type = 'error'
    this.icon = '❌'
    this.style = 'error'
  }
}

class WarningNotification extends Notification {
  constructor(message) {
    super(message)
    this.type = 'warning'
    this.icon = '⚠️'
    this.style = 'warning'
  }
}

// Фабрика для создания уведомлений
export class NotificationFactory {
  static create(type, message) {
    switch (type) {
      case 'success':
        return new SuccessNotification(message)
      case 'error':
        return new ErrorNotification(message)
      case 'warning':
        return new WarningNotification(message)
      default:
        throw new Error(`Неизвестный тип уведомления: ${type}`)
    }
  }

  // Метод для получения всех доступных типов
  static getAvailableTypes() {
    return ['success', 'error', 'warning']
  }

  // Метод для проверки валидности типа
  static isValidType(type) {
    return this.getAvailableTypes().includes(type)
  }
}
