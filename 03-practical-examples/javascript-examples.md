# 🔧 JavaScript примеры архитектуры

## 1. Принцип единственной ответственности (SRP)

### ❌ Плохо: Один класс делает всё
```javascript
class UserManager {
  constructor() {
    this.users = [];
  }
  
  addUser(user) {
    this.users.push(user);
    this.saveToLocalStorage();
    this.sendAnalytics(user);
    this.updateUI();
  }
  
  saveToLocalStorage() {
    localStorage.setItem('users', JSON.stringify(this.users));
  }
  
  sendAnalytics(user) {
    // Отправка аналитики
    analytics.track('user_added', user);
  }
  
  updateUI() {
    // Обновление интерфейса
    document.getElementById('userCount').textContent = this.users.length;
  }
}
```

### ✅ Хорошо: Разделение на специализированные классы
```javascript
// Управление пользователями
class UserManager {
  constructor(storage, analytics, ui) {
    this.users = [];
    this.storage = storage;
    this.analytics = analytics;
    this.ui = ui;
  }
  
  addUser(user) {
    this.users.push(user);
    this.storage.save('users', this.users);
    this.analytics.track('user_added', user);
    this.ui.updateUserCount(this.users.length);
  }
}

// Хранение данных
class StorageManager {
  save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }
  
  load(key) {
    return JSON.parse(localStorage.getItem(key) || '[]');
  }
}

// Аналитика
class AnalyticsManager {
  track(event, data) {
    analytics.track(event, data);
  }
}

// Обновление UI
class UIManager {
  updateUserCount(count) {
    document.getElementById('userCount').textContent = count;
  }
}

// Использование
const storage = new StorageManager();
const analytics = new AnalyticsManager();
const ui = new UIManager();
const userManager = new UserManager(storage, analytics, ui);
```

## 2. Фабричный паттерн

### ❌ Плохо: Прямое создание объектов
```javascript
function createNotification(type, message) {
  if (type === 'success') {
    return {
      type: 'success',
      message,
      icon: '✅',
      style: 'green'
    };
  } else if (type === 'error') {
    return {
      type: 'error',
      message,
      icon: '❌',
      style: 'red'
    };
  } else if (type === 'warning') {
    return {
      type: 'warning',
      message,
      icon: '⚠️',
      style: 'orange'
    };
  }
}
```

### ✅ Хорошо: Фабричный паттерн
```javascript
// Базовый класс уведомления
class Notification {
  constructor(message) {
    this.message = message;
    this.timestamp = new Date();
  }
  
  show() {
    console.log(`${this.icon} ${this.message}`);
  }
}

// Специализированные классы
class SuccessNotification extends Notification {
  constructor(message) {
    super(message);
    this.icon = '✅';
    this.style = 'green';
  }
}

class ErrorNotification extends Notification {
  constructor(message) {
    super(message);
    this.icon = '❌';
    this.style = 'red';
  }
}

class WarningNotification extends Notification {
  constructor(message) {
    super(message);
    this.icon = '⚠️';
    this.style = 'orange';
  }
}

// Фабрика
class NotificationFactory {
  static create(type, message) {
    switch (type) {
      case 'success':
        return new SuccessNotification(message);
      case 'error':
        return new ErrorNotification(message);
      case 'warning':
        return new WarningNotification(message);
      default:
        throw new Error(`Неизвестный тип уведомления: ${type}`);
    }
  }
}

// Использование
const success = NotificationFactory.create('success', 'Операция выполнена!');
const error = NotificationFactory.create('error', 'Что-то пошло не так');
const warning = NotificationFactory.create('warning', 'Внимание!');

success.show(); // ✅ Операция выполнена!
error.show();   // ❌ Что-то пошло не так
warning.show(); // ⚠️ Внимание!
```

## 3. Стратегия (Strategy Pattern)

### ❌ Плохо: Множественные if-else
```javascript
class PaymentProcessor {
  processPayment(amount, paymentType) {
    if (paymentType === 'credit') {
      return this.processCreditCard(amount);
    } else if (paymentType === 'debit') {
      return this.processDebitCard(amount);
    } else if (paymentType === 'paypal') {
      return this.processPayPal(amount);
    } else if (paymentType === 'crypto') {
      return this.processCrypto(amount);
    }
  }
  
  processCreditCard(amount) {
    return `Оплата кредитной картой: ${amount}₽`;
  }
  
  processDebitCard(amount) {
    return `Оплата дебетовой картой: ${amount}₽`;
  }
  
  processPayPal(amount) {
    return `Оплата через PayPal: ${amount}₽`;
  }
  
  processCrypto(amount) {
    return `Оплата криптовалютой: ${amount}₽`;
  }
}
```

### ✅ Хорошо: Паттерн Стратегия
```javascript
// Интерфейс стратегии
class PaymentStrategy {
  process(amount) {
    throw new Error('Метод process должен быть реализован');
  }
}

// Конкретные стратегии
class CreditCardStrategy extends PaymentStrategy {
  process(amount) {
    return `Оплата кредитной картой: ${amount}₽`;
  }
}

class DebitCardStrategy extends PaymentStrategy {
  process(amount) {
    return `Оплата дебетовой картой: ${amount}₽`;
  }
}

class PayPalStrategy extends PaymentStrategy {
  process(amount) {
    return `Оплата через PayPal: ${amount}₽`;
  }
}

class CryptoStrategy extends PaymentStrategy {
  process(amount) {
    return `Оплата криптовалютой: ${amount}₽`;
  }
}

// Контекст
class PaymentProcessor {
  constructor() {
    this.strategies = {
      credit: new CreditCardStrategy(),
      debit: new DebitCardStrategy(),
      paypal: new PayPalStrategy(),
      crypto: new CryptoStrategy()
    };
  }
  
  processPayment(amount, paymentType) {
    const strategy = this.strategies[paymentType];
    if (!strategy) {
      throw new Error(`Неизвестный тип оплаты: ${paymentType}`);
    }
    return strategy.process(amount);
  }
  
  // Добавление новой стратегии
  addStrategy(name, strategy) {
    this.strategies[name] = strategy;
  }
}

// Использование
const processor = new PaymentProcessor();

console.log(processor.processPayment(1000, 'credit')); // Оплата кредитной картой: 1000₽
console.log(processor.processPayment(500, 'paypal'));  // Оплата через PayPal: 500₽

// Легко добавить новую стратегию
class ApplePayStrategy extends PaymentStrategy {
  process(amount) {
    return `Оплата через Apple Pay: ${amount}₽`;
  }
}

processor.addStrategy('applepay', new ApplePayStrategy());
console.log(processor.processPayment(750, 'applepay')); // Оплата через Apple Pay: 750₽
```

## 🎯 Ключевые выводы

1. **Разделение ответственности** делает код понятнее и легче тестировать
2. **Фабричный паттерн** упрощает создание объектов и добавляет гибкость
3. **Стратегия** позволяет легко добавлять новые алгоритмы без изменения существующего кода
4. **Интерфейсы** обеспечивают единообразие и предсказуемость
5. **Композиция** лучше наследования для гибкости
