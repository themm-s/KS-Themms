# 🎯 Принципы SOLID во фронтенде

## 📚 Что такое SOLID?

SOLID — это аббревиатура пяти принципов объектно-ориентированного программирования, которые помогают создавать качественный и поддерживаемый код. Эти принципы применимы и к фронтенд-разработке!

## 🔤 S - Single Responsibility Principle (Принцип единственной ответственности)

**Принцип**: Класс, компонент или функция должны иметь только одну причину для изменения.

### ❌ Плохо:
```javascript
// Компонент делает слишком много
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Загружает пользователя
  useEffect(() => {
    fetchUser(userId).then(setUser);
  }, [userId]);
  
  // Загружает посты
  useEffect(() => {
    fetchUserPosts(userId).then(setPosts);
  }, [userId]);
  
  // Форматирует дату
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };
  
  // Валидирует email
  const validateEmail = (email) => {
    return email.includes('@');
  };
  
  // Рендерит все
  if (loading) return <Spinner />;
  
  return (
    <div>
      <h1>{user?.name}</h1>
      <p>{user?.email}</p>
      <div>
        {posts.map(post => (
          <div key={post.id}>
            <h3>{post.title}</h3>
            <p>{formatDate(post.createdAt)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### ✅ Хорошо:
```javascript
// Разделяем на специализированные компоненты
function UserProfile({ userId }) {
  return (
    <div>
      <UserInfo userId={userId} />
      <UserPosts userId={userId} />
    </div>
  );
}

function UserInfo({ userId }) {
  const { user, loading } = useUser(userId);
  
  if (loading) return <Spinner />;
  
  return (
    <div>
      <h1>{user?.name}</h1>
      <p>{user?.email}</p>
    </div>
  );
}

function UserPosts({ userId }) {
  const { posts, loading } = useUserPosts(userId);
  
  if (loading) return <Spinner />;
  
  return (
    <div>
      {posts.map(post => <PostCard key={post.id} post={post} />)}
    </div>
  );
}

// Выносим утилиты в отдельные файлы
// utils/date.js
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString();
};

// utils/validation.js
export const validateEmail = (email) => {
  return email.includes('@');
};
```

## 🔓 O - Open/Closed Principle (Принцип открытости/закрытости)

**Принцип**: Программные сущности должны быть открыты для расширения, но закрыты для изменения.

### ❌ Плохо:
```javascript
// При добавлении нового типа уведомления нужно менять существующий код
function Notification({ type, message }) {
  if (type === 'success') {
    return <div className="success">{message}</div>;
  } else if (type === 'error') {
    return <div className="error">{message}</div>;
  } else if (type === 'warning') {
    return <div className="warning">{message}</div>;
  }
  // Нужно добавлять новые if'ы для новых типов
}
```

### ✅ Хорошо:
```javascript
// Используем объект для конфигурации
const notificationTypes = {
  success: { className: 'success', icon: '✅' },
  error: { className: 'error', icon: '❌' },
  warning: { className: 'warning', icon: '⚠️' },
  info: { className: 'info', icon: 'ℹ️' }
};

function Notification({ type, message }) {
  const config = notificationTypes[type] || notificationTypes.info;
  
  return (
    <div className={config.className}>
      <span>{config.icon}</span>
      {message}
    </div>
  );
}

// Теперь можно легко добавлять новые типы без изменения компонента
notificationTypes.custom = { className: 'custom', icon: '🎯' };
```

## 🔄 L - Liskov Substitution Principle (Принцип подстановки Лисков)

**Принцип**: Объекты базового класса могут быть заменены объектами его подклассов без изменения корректности программы.

### ❌ Плохо:
```javascript
// Базовый компонент
function Button({ onClick, children }) {
  return <button onClick={onClick}>{children}</button>;
}

// Подкласс нарушает контракт базового класса
function SubmitButton({ onSubmit, children }) {
  // Нарушение: onClick заменен на onSubmit
  return <button onClick={onSubmit}>{children}</button>;
}

// Использование
function Form() {
  const handleClick = () => console.log('clicked');
  
  // Это может сломаться, если ожидается onClick
  return <SubmitButton onSubmit={handleClick}>Submit</SubmitButton>;
}
```

### ✅ Хорошо:
```javascript
// Базовый компонент
function Button({ onClick, children, ...props }) {
  return <button onClick={onClick} {...props}>{children}</button>;
}

// Подкласс соблюдает контракт
function SubmitButton({ onClick, children, ...props }) {
  return (
    <Button 
      onClick={onClick} 
      type="submit"
      {...props}
    >
      {children}
    </Button>
  );
}

// Использование
function Form() {
  const handleClick = () => console.log('clicked');
  
  // Работает корректно
  return <SubmitButton onClick={handleClick}>Submit</SubmitButton>;
}
```

## 🔌 I - Interface Segregation Principle (Принцип разделения интерфейса)

**Принцип**: Клиенты не должны зависеть от интерфейсов, которые они не используют.

### ❌ Плохо:
```javascript
// Большой интерфейс, который заставляет компоненты реализовывать ненужные методы
const UserInterface = {
  getName: () => string,
  getEmail: () => string,
  getAvatar: () => string,
  getPosts: () => Post[],
  getFollowers: () => User[],
  getFollowing: () => User[],
  updateProfile: (data: UserData) => void,
  deleteAccount: () => void
};

// Компонент вынужден реализовывать все методы
function UserCard({ user }) {
  // Использует только getName и getAvatar, но должен знать о всех остальных
  return (
    <div>
      <h3>{user.getName()}</h3>
      <img src={user.getAvatar()} alt="avatar" />
    </div>
  );
}
```

### ✅ Хорошо:
```javascript
// Разделяем на специализированные интерфейсы
const UserDisplayInterface = {
  getName: () => string,
  getAvatar: () => string
};

const UserManagementInterface = {
  updateProfile: (data: UserData) => void,
  deleteAccount: () => void
};

const UserSocialInterface = {
  getPosts: () => Post[],
  getFollowers: () => User[],
  getFollowing: () => User[]
};

// Компонент зависит только от нужного интерфейса
function UserCard({ user }: { user: UserDisplayInterface }) {
  return (
    <div>
      <h3>{user.getName()}</h3>
      <img src={user.getAvatar()} alt="avatar" />
    </div>
  );
}

// Другой компонент использует другой интерфейс
function UserProfile({ user }: { user: UserManagementInterface }) {
  return (
    <div>
      <button onClick={() => user.updateProfile({})}>Edit</button>
      <button onClick={() => user.deleteAccount()}>Delete</button>
    </div>
  );
}
```

## 🔀 D - Dependency Inversion Principle (Принцип инверсии зависимостей)

**Принцип**: Модули высокого уровня не должны зависеть от модулей низкого уровня. Оба должны зависеть от абстракций.

### ❌ Плохо:
```javascript
// Компонент напрямую зависит от конкретной реализации API
function UserList() {
  const [users, setUsers] = useState([]);
  
  useEffect(() => {
    // Прямая зависимость от конкретного API
    fetch('/api/users')
      .then(res => res.json())
      .then(setUsers);
  }, []);
  
  return (
    <div>
      {users.map(user => <UserCard key={user.id} user={user} />)}
    </div>
  );
}
```

### ✅ Хорошо:
```javascript
// Создаем абстракцию для работы с данными
interface UserRepository {
  getUsers: () => Promise<User[]>;
}

// Конкретная реализация
class ApiUserRepository implements UserRepository {
  async getUsers(): Promise<User[]> {
    const response = await fetch('/api/users');
    return response.json();
  }
}

// Mock для тестирования
class MockUserRepository implements UserRepository {
  async getUsers(): Promise<User[]> {
    return [
      { id: 1, name: 'John', email: 'john@example.com' },
      { id: 2, name: 'Jane', email: 'jane@example.com' }
    ];
  }
}

// Хук использует абстракцию
function useUsers(repository: UserRepository) {
  const [users, setUsers] = useState([]);
  
  useEffect(() => {
    repository.getUsers().then(setUsers);
  }, [repository]);
  
  return { users };
}

// Компонент
function UserList() {
  // Можно легко заменить реализацию
  const { users } = useUsers(new ApiUserRepository());
  // const { users } = useUsers(new MockUserRepository()); // для тестов
  
  return (
    <div>
      {users.map(user => <UserCard key={user.id} user={user} />)}
    </div>
  );
}
```

## 💡 Практические советы по применению SOLID

1. **Начинайте с S** — разделите большие компоненты на маленькие
2. **Используйте O** — создавайте расширяемые решения
3. **Соблюдайте L** — не нарушайте контракты компонентов
4. **Применяйте I** — создавайте специализированные интерфейсы
5. **Думайте о D** — используйте абстракции вместо конкретных реализаций

## 🎯 Упражнения

1. Найдите в своем коде компонент, который нарушает принцип единственной ответственности
2. Рефакторьте его, разделив на несколько специализированных компонентов
3. Создайте абстракцию для работы с API
4. Напишите тесты для разных реализаций

---

*SOLID принципы — это не правила, а инструменты для создания качественного кода!*
