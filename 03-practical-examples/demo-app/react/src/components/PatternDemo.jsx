import { useState } from 'react'
import { NotificationFactory } from '../patterns/NotificationFactory'
import { PaymentProcessor } from '../patterns/PaymentProcessor'

function PatternDemo() {
  const [notifications, setNotifications] = useState([])
  const [paymentResult, setPaymentResult] = useState('')

  // Демонстрация фабричного паттерна
  const showNotification = (type, message) => {
    const notification = NotificationFactory.create(type, message)
    const id = Date.now()
    
    setNotifications(prev => [...prev, { id, notification }])
    
    // Автоматическое удаление уведомления через 5 секунд
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id))
    }, 5000)
  }

  // Демонстрация паттерна стратегия
  const handlePayment = () => {
    const amount = document.getElementById('paymentAmount')?.value || 1000
    const method = document.getElementById('paymentMethod')?.value || 'credit'
    
    try {
      const processor = new PaymentProcessor()
      const result = processor.processPayment(parseInt(amount), method)
      setPaymentResult(result)
    } catch (error) {
      setPaymentResult(`Ошибка: ${error.message}`)
    }
  }

  return (
    <div className="pattern-demo">
      <section className="pattern-section">
        <h2>🎯 Демонстрация паттернов проектирования</h2>
        
        <div className="pattern-item">
          <h3>🏭 Фабричный паттерн (Factory Pattern)</h3>
          <p>Создание объектов без указания их точных классов</p>
          
          <div className="demo-controls">
            <button 
              onClick={() => showNotification('success', 'Операция выполнена успешно!')}
              className="btn btn-success"
            >
              Показать успех
            </button>
            
            <button 
              onClick={() => showNotification('error', 'Произошла ошибка!')}
              className="btn btn-danger"
            >
              Показать ошибку
            </button>
            
            <button 
              onClick={() => showNotification('warning', 'Внимание! Это предупреждение.')}
              className="btn btn-warning"
            >
              Показать предупреждение
            </button>
          </div>
          
          <div className="notification-area">
            {notifications.map(({ id, notification }) => (
              <div key={id} className={`notification ${notification.type}`}>
                {notification.icon} {notification.message}
              </div>
            ))}
          </div>
        </div>

        <div className="pattern-item">
          <h3>⚡ Паттерн Стратегия (Strategy Pattern)</h3>
          <p>Определение семейства алгоритмов и инкапсуляция каждого из них</p>
          
          <div className="payment-demo">
            <div className="demo-controls">
              <input
                type="number"
                id="paymentAmount"
                placeholder="Сумма"
                defaultValue="1000"
                className="payment-input"
              />
              
              <select id="paymentMethod" className="payment-select">
                <option value="credit">💳 Кредитная карта</option>
                <option value="debit">💳 Дебетовая карта</option>
                <option value="paypal">🔗 PayPal</option>
                <option value="crypto">₿ Криптовалюта</option>
              </select>
              
              <button 
                onClick={handlePayment}
                className="btn btn-primary"
              >
                Обработать оплату
              </button>
            </div>
            
            {paymentResult && (
              <div className="payment-result">
                <strong>Результат:</strong> {paymentResult}
              </div>
            )}
          </div>
        </div>

        <div className="pattern-item">
          <h3>🔍 Наблюдатель (Observer Pattern)</h3>
          <p>Механизм подписки, позволяющий объектам следить за изменениями</p>
          
          <div className="observer-demo">
            <p>В данном приложении используется React Context API, который реализует паттерн Наблюдатель:</p>
            <ul>
              <li>Компоненты подписываются на изменения состояния через <code>useUsers()</code></li>
              <li>При изменении состояния все подписчики автоматически обновляются</li>
              <li>Нет необходимости вручную уведомлять компоненты об изменениях</li>
            </ul>
          </div>
        </div>

        <div className="pattern-item">
          <h3>🏗️ Композиция (Composition Pattern)</h3>
          <p>Сборка сложных объектов из простых компонентов</p>
          
          <div className="composition-demo">
            <p>Архитектура приложения построена на композиции:</p>
            <ul>
              <li><strong>App</strong> = UserProvider + UserDashboard + PatternDemo</li>
              <li><strong>UserDashboard</strong> = UserForm + UserControls + UserList + UserStats</li>
              <li><strong>UserList</strong> = UserCard + UserCard + UserCard...</li>
              <li>Каждый компонент имеет одну ответственность и может быть легко заменен</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}

export default PatternDemo
