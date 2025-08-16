# 🎨 Паттерны проектирования во фронтенде

## 📚 Что такое паттерны проектирования?

Паттерны проектирования — это проверенные решения типичных проблем в разработке программного обеспечения. Они помогают создавать качественный, читаемый и поддерживаемый код.

## 🏭 Factory Pattern (Фабрика)

**Назначение**: Создание объектов без указания их точного класса.

### Пример: Создание компонентов уведомлений

```javascript
// Базовый класс уведомления
class Notification {
  constructor(message) {
    this.message = message;
  }
  
  render() {
    throw new Error('Метод render должен быть реализован');
  }
}

// Конкретные типы уведомлений
class SuccessNotification extends Notification {
  render() {
    return (
      <div className="notification success">
        <span>✅</span>
        {this.message}
      </div>
    );
  }
}

class ErrorNotification extends Notification {
  render() {
    return (
      <div className="notification error">
        <span>❌</span>
        {this.message}
      </div>
    );
  }
}

class WarningNotification extends Notification {
  render() {
    return (
      <div className="notification warning">
        <span>⚠️</span>
        {this.message}
      </div>
    );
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
function App() {
  const showNotification = (type, message) => {
    const notification = NotificationFactory.create(type, message);
    // Показываем уведомление
    return notification.render();
  };
  
  return (
    <div>
      <button onClick={() => showNotification('success', 'Операция выполнена!')}>
        Успех
      </button>
      <button onClick={() => showNotification('error', 'Что-то пошло не так')}>
        Ошибка
      </button>
    </div>
  );
}
```

## 🎭 Singleton Pattern (Одиночка)

**Назначение**: Обеспечение существования только одного экземпляра класса.

### Пример: Глобальный store

```javascript
class AppStore {
  constructor() {
    if (AppStore.instance) {
      return AppStore.instance;
    }
    
    this.state = {
      user: null,
      theme: 'light',
      language: 'ru'
    };
    
    this.subscribers = [];
    AppStore.instance = this;
  }
  
  subscribe(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }
  
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.subscribers.forEach(callback => callback(this.state));
  }
  
  getState() {
    return this.state;
  }
}

// Использование
const store = new AppStore();
const store2 = new AppStore();

console.log(store === store2); // true - один и тот же экземпляр

// В компоненте
function useAppStore() {
  const [state, setState] = useState(store.getState());
  
  useEffect(() => {
    return store.subscribe(setState);
  }, []);
  
  return [state, store.setState.bind(store)];
}
```

## 🔄 Observer Pattern (Наблюдатель)

**Назначение**: Создание механизма подписки, позволяющего объектам следить за изменениями других объектов.

### Пример: Система событий

```javascript
class EventEmitter {
  constructor() {
    this.events = {};
  }
  
  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }
  
  off(event, callback) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(cb => cb !== callback);
  }
  
  emit(event, data) {
    if (!this.events[event]) return;
    this.events[event].forEach(callback => callback(data));
  }
}

// Использование в компоненте
class UserService extends EventEmitter {
  constructor() {
    super();
    this.users = [];
  }
  
  async fetchUsers() {
    try {
      const response = await fetch('/api/users');
      this.users = await response.json();
      this.emit('usersLoaded', this.users);
    } catch (error) {
      this.emit('error', error);
    }
  }
  
  addUser(user) {
    this.users.push(user);
    this.emit('userAdded', user);
  }
}

// В компоненте
function UserList() {
  const [users, setUsers] = useState([]);
  const userService = useMemo(() => new UserService(), []);
  
  useEffect(() => {
    userService.on('usersLoaded', setUsers);
    userService.on('userAdded', (user) => {
      setUsers(prev => [...prev, user]);
    });
    
    userService.fetchUsers();
    
    return () => {
      userService.off('usersLoaded', setUsers);
      userService.off('userAdded', setUsers);
    };
  }, [userService]);
  
  return (
    <div>
      {users.map(user => <UserCard key={user.id} user={user} />)}
    </div>
  );
}
```

## 🎯 Strategy Pattern (Стратегия)

**Назначение**: Определение семейства алгоритмов, инкапсуляция каждого из них и обеспечение их взаимозаменяемости.

### Пример: Различные способы сортировки

```javascript
// Стратегии сортировки
const sortStrategies = {
  name: (a, b) => a.name.localeCompare(b.name),
  age: (a, b) => a.age - b.age,
  email: (a, b) => a.email.localeCompare(b.email),
  date: (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
};

// Компонент с выбором стратегии
function UserList({ users, sortBy = 'name' }) {
  const [sortedUsers, setSortedUsers] = useState([]);
  
  useEffect(() => {
    const strategy = sortStrategies[sortBy];
    if (strategy) {
      const sorted = [...users].sort(strategy);
      setSortedUsers(sorted);
    }
  }, [users, sortBy]);
  
  return (
    <div>
      <select 
        value={sortBy} 
        onChange={(e) => setSortBy(e.target.value)}
      >
        <option value="name">По имени</option>
        <option value="age">По возрасту</option>
        <option value="email">По email</option>
        <option value="date">По дате</option>
      </select>
      
      {sortedUsers.map(user => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  );
}
```

## 🏗️ Builder Pattern (Строитель)

**Назначение**: Пошаговое создание сложных объектов.

### Пример: Построение запросов к API

```javascript
class ApiRequestBuilder {
  constructor() {
    this.reset();
  }
  
  reset() {
    this.url = '';
    this.method = 'GET';
    this.headers = {};
    this.body = null;
    this.params = {};
  }
  
  setUrl(url) {
    this.url = url;
    return this;
  }
  
  setMethod(method) {
    this.method = method;
    return this;
  }
  
  addHeader(key, value) {
    this.headers[key] = value;
    return this;
  }
  
  setBody(body) {
    this.body = body;
    return this;
  }
  
  addParam(key, value) {
    this.params[key] = value;
    return this;
  }
  
  build() {
    const url = new URL(this.url);
    Object.entries(this.params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });
    
    const config = {
      method: this.method,
      headers: this.headers
    };
    
    if (this.body) {
      config.body = JSON.stringify(this.body);
    }
    
    return { url: url.toString(), config };
  }
}

// Использование
const request = new ApiRequestBuilder()
  .setUrl('https://api.example.com/users')
  .setMethod('POST')
  .addHeader('Content-Type', 'application/json')
  .addHeader('Authorization', 'Bearer token123')
  .setBody({ name: 'John', email: 'john@example.com' })
  .addParam('include', 'posts')
  .build();

// Теперь можно использовать
fetch(request.url, request.config);
```

## 🔌 Adapter Pattern (Адаптер)

**Назначение**: Позволяет объектам с несовместимыми интерфейсами работать вместе.

### Пример: Адаптация разных API

```javascript
// Старый API
class OldUserAPI {
  getUsers() {
    return fetch('/old-api/users').then(res => res.json());
  }
  
  getUserById(id) {
    return fetch(`/old-api/users/${id}`).then(res => res.json());
  }
}

// Новый API
class NewUserAPI {
  async fetchUsers() {
    const response = await fetch('/new-api/users');
    return response.json();
  }
  
  async fetchUser(id) {
    const response = await fetch(`/new-api/users/${id}`);
    return response.json();
  }
}

// Адаптер для нового API
class NewUserAPIAdapter {
  constructor(newAPI) {
    this.api = newAPI;
  }
  
  getUsers() {
    return this.api.fetchUsers();
  }
  
  getUserById(id) {
    return this.api.fetchUser(id);
  }
}

// Использование
const newAPI = new NewUserAPI();
const adaptedAPI = new NewUserAPIAdapter(newAPI);

// Теперь можно использовать новый API как старый
function UserList() {
  const [users, setUsers] = useState([]);
  
  useEffect(() => {
    adaptedAPI.getUsers().then(setUsers);
  }, []);
  
  return (
    <div>
      {users.map(user => <UserCard key={user.id} user={user} />)}
    </div>
  );
}
```

## 🎨 Decorator Pattern (Декоратор)

**Назначение**: Динамическое добавление новых возможностей объекту.

### Пример: Улучшение компонентов

```javascript
// Базовый компонент
function Button({ children, onClick, ...props }) {
  return (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  );
}

// Декоратор для логирования
function withLogging(Component) {
  return function LoggedComponent(props) {
    const handleClick = (...args) => {
      console.log(`Клик по кнопке: ${props.children}`);
      if (props.onClick) {
        props.onClick(...args);
      }
    };
    
    return <Component {...props} onClick={handleClick} />;
  };
}

// Декоратор для задержки
function withDelay(Component, delay = 300) {
  return function DelayedComponent(props) {
    const handleClick = (...args) => {
      setTimeout(() => {
        if (props.onClick) {
          props.onClick(...args);
        }
      }, delay);
    };
    
    return <Component {...props} onClick={handleClick} />;
  };
}

// Декоратор для стилизации
function withStyle(Component, styles) {
  return function StyledComponent(props) {
    return (
      <Component 
        {...props} 
        style={{ ...styles, ...props.style }}
      />
    );
  };
}

// Использование
const LoggedButton = withLogging(Button);
const DelayedButton = withDelay(Button, 500);
const StyledButton = withStyle(Button, { 
  backgroundColor: 'blue', 
  color: 'white' 
});

// Комбинирование декораторов
const FancyButton = withStyle(withLogging(withDelay(Button, 200)), {
  borderRadius: '20px',
  padding: '10px 20px'
});

function App() {
  return (
    <div>
      <Button onClick={() => alert('Обычная кнопка')}>
        Обычная кнопка
      </Button>
      
      <LoggedButton onClick={() => alert('Логируемая кнопка')}>
        Логируемая кнопка
      </LoggedButton>
      
      <DelayedButton onClick={() => alert('Задержанная кнопка')}>
        Задержанная кнопка
      </DelayedButton>
      
      <StyledButton onClick={() => alert('Стилизованная кнопка')}>
        Стилизованная кнопка
      </StyledButton>
      
      <FancyButton onClick={() => alert('Модная кнопка')}>
        Модная кнопка
      </FancyButton>
    </div>
  );
}
```

## 💡 Когда использовать паттерны?

1. **Factory** — когда нужно создавать объекты разных типов
2. **Singleton** — когда нужен только один экземпляр
3. **Observer** — когда компоненты должны реагировать на изменения
4. **Strategy** — когда есть несколько способов решения задачи
5. **Builder** — когда объект сложно создать за один шаг
6. **Adapter** — когда нужно работать с несовместимыми интерфейсами
7. **Decorator** — когда нужно добавлять функциональность без изменения класса

## 🎯 Практические задания

1. **Создайте фабрику для разных типов форм** (логин, регистрация, профиль)
2. **Реализуйте паттерн Observer для управления темой приложения**
3. **Создайте адаптер для работы с разными API**
4. **Примените декоратор для добавления анимаций к компонентам**

---

*Паттерны — это инструменты, а не серебряная пуля. Используйте их с умом!*
