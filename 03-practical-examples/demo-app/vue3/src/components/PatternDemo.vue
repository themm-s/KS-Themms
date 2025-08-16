<template>
  <div class="pattern-demo">
    <h2>🎯 Демонстрация паттернов проектирования</h2>
    
    <!-- Factory Pattern -->
    <section class="pattern-section">
      <h3>🏭 Factory Pattern</h3>
      <p>Создание различных типов уведомлений</p>
      <div class="demo-controls">
        <button @click="createNotification('success')" class="btn btn-success">
          Создать Success уведомление
        </button>
        <button @click="createNotification('error')" class="btn btn-danger">
          Создать Error уведомление
        </button>
        <button @click="createNotification('warning')" class="btn btn-warning">
          Создать Warning уведомление
        </button>
      </div>
      <div v-if="currentNotification" class="notification-demo">
        <h4>Созданное уведомление:</h4>
        <pre>{{ JSON.stringify(currentNotification, null, 2) }}</pre>
      </div>
    </section>

    <!-- Strategy Pattern -->
    <section class="pattern-section">
      <h3>🎯 Strategy Pattern</h3>
      <p>Обработка различных способов оплаты</p>
      <div class="demo-controls">
        <button @click="processPayment('credit')" class="btn btn-primary">
          Оплата картой
        </button>
        <button @click="processPayment('paypal')" class="btn btn-info">
          Оплата PayPal
        </button>
        <button @click="processPayment('crypto')" class="btn btn-secondary">
          Оплата криптовалютой
        </button>
      </div>
      <div v-if="paymentResult" class="payment-demo">
        <h4>Результат обработки:</h4>
        <pre>{{ JSON.stringify(paymentResult, null, 2) }}</pre>
      </div>
    </section>

    <!-- Observer Pattern (через Vue Reactivity) -->
    <section class="pattern-section">
      <h3>👁️ Observer Pattern (Vue Reactivity)</h3>
      <p>Реактивное обновление счетчика</p>
      <div class="counter-demo">
        <p>Счетчик: <strong>{{ counter }}</strong></p>
        <button @click="increment" class="btn btn-primary">Увеличить</button>
        <button @click="decrement" class="btn btn-secondary">Уменьшить</button>
        <button @click="reset" class="btn btn-warning">Сбросить</button>
      </div>
      <div class="computed-demo">
        <p>Квадрат счетчика: <strong>{{ squaredCounter }}</strong></p>
        <p>Четный/нечетный: <strong>{{ counterParity }}</strong></p>
      </div>
    </section>

    <!-- Composition Pattern -->
    <section class="pattern-section">
      <h3>🧩 Composition Pattern</h3>
      <p>Композиция различных функций</p>
      <div class="composition-demo">
        <button @click="executeComposition" class="btn btn-success">
          Выполнить композицию
        </button>
        <div v-if="compositionResult" class="composition-result">
          <h4>Результат композиции:</h4>
          <pre>{{ JSON.stringify(compositionResult, null, 2) }}</pre>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { NotificationFactory } from '../patterns/NotificationFactory'
import { PaymentProcessor } from '../patterns/PaymentProcessor'

// Состояние для демонстрации
const currentNotification = ref(null)
const paymentResult = ref(null)
const counter = ref(0)
const compositionResult = ref(null)

// Computed свойства для демонстрации реактивности
const squaredCounter = computed(() => counter.value ** 2)
const counterParity = computed(() => counter.value % 2 === 0 ? 'Четный' : 'Нечетный')

// Factory Pattern демонстрация
const createNotification = (type) => {
  const notification = NotificationFactory.createNotification(type, {
    message: `Это ${type} уведомление`,
    timestamp: new Date().toISOString()
  })
  currentNotification.value = notification
}

// Strategy Pattern демонстрация
const processPayment = async (method) => {
  const processor = new PaymentProcessor()
  const result = await processor.processPayment(method, 100)
  paymentResult.value = result
}

// Observer Pattern демонстрация (через Vue Reactivity)
const increment = () => {
  counter.value++
}

const decrement = () => {
  counter.value--
}

const reset = () => {
  counter.value = 0
}

// Composition Pattern демонстрация
const executeComposition = () => {
  // Простая композиция функций
  const addOne = (x) => x + 1
  const multiplyByTwo = (x) => x * 2
  const square = (x) => x ** 2
  
  const composition = (x) => square(multiplyByTwo(addOne(x)))
  
  const result = {
    input: counter.value,
    step1: addOne(counter.value),
    step2: multiplyByTwo(addOne(counter.value)),
    final: composition(counter.value),
    explanation: `(${counter.value} + 1) * 2 = ${addOne(counter.value) * 2}, затем ${addOne(counter.value) * 2}² = ${composition(counter.value)}`
  }
  
  compositionResult.value = result
}
</script>

<style scoped>
.pattern-demo {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.pattern-demo > h2 {
  text-align: center;
  color: #2c3e50;
  font-size: 2.2rem;
  margin-bottom: 20px;
}

.pattern-section {
  background: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 15px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.pattern-section h3 {
  color: #2c3e50;
  font-size: 1.6rem;
  margin-bottom: 15px;
}

.pattern-section p {
  color: #666;
  margin-bottom: 20px;
  font-size: 1.1rem;
}

.demo-controls {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.notification-demo,
.payment-demo,
.composition-result {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  border: 2px solid #e1e8ed;
  margin-top: 20px;
}

.notification-demo h4,
.payment-demo h4,
.composition-result h4 {
  color: #2c3e50;
  margin-bottom: 15px;
}

.notification-demo pre,
.payment-demo pre,
.composition-result pre {
  background: white;
  padding: 15px;
  border-radius: 8px;
  border: 1px solid #e1e8ed;
  overflow-x: auto;
  font-size: 0.9rem;
}

.counter-demo {
  display: flex;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.counter-demo p {
  margin: 0;
  font-size: 1.2rem;
}

.computed-demo {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  border: 2px solid #e1e8ed;
}

.computed-demo p {
  margin: 10px 0;
  font-size: 1.1rem;
}

/* Кнопки */
.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
  text-align: center;
}

.btn-primary {
  background: #42b883;
  color: white;
}

.btn-success {
  background: #27ae60;
  color: white;
}

.btn-danger {
  background: #e74c3c;
  color: white;
}

.btn-warning {
  background: #f39c12;
  color: white;
}

.btn-info {
  background: #3498db;
  color: white;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

/* Адаптивность */
@media (max-width: 768px) {
  .demo-controls {
    flex-direction: column;
  }
  
  .counter-demo {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
