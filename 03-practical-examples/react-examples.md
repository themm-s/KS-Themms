# ⚛️ React примеры архитектуры

## 1. Компонентный подход и разделение ответственности

### ❌ Плохо: Один большой компонент
```jsx
function UserDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [filterByRole, setFilterByRole] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users
    .filter(user => 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (filterByRole === 'all' || user.role === filterByRole)
    )
    .sort((a, b) => a[sortBy].localeCompare(b[sortBy]));

  const handleDeleteUser = async (userId) => {
    try {
      await fetch(`/api/users/${userId}`, { method: 'DELETE' });
      setUsers(users.filter(user => user.id !== userId));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error}</div>;

  return (
    <div className="user-dashboard">
      <h1>Управление пользователями</h1>
      
      {/* Поиск и фильтры */}
      <div className="controls">
        <input
          type="text"
          placeholder="Поиск по имени..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select value={filterByRole} onChange={(e) => setFilterByRole(e.target.value)}>
          <option value="all">Все роли</option>
          <option value="admin">Админ</option>
          <option value="user">Пользователь</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="name">По имени</option>
          <option value="email">По email</option>
          <option value="role">По роли</option>
        </select>
      </div>

      {/* Список пользователей */}
      <div className="user-list">
        {filteredUsers.map(user => (
          <div key={user.id} className="user-card">
            <h3>{user.name}</h3>
            <p>{user.email}</p>
            <span className={`role ${user.role}`}>{user.role}</span>
            <button onClick={() => handleDeleteUser(user.id)}>Удалить</button>
          </div>
        ))}
      </div>

      {/* Статистика */}
      <div className="stats">
        <p>Всего пользователей: {users.length}</p>
        <p>Админов: {users.filter(u => u.role === 'admin').length}</p>
        <p>Обычных пользователей: {users.filter(u => u.role === 'user').length}</p>
      </div>
    </div>
  );
}
```

### ✅ Хорошо: Разделение на специализированные компоненты
```jsx
// Главный компонент - только координация
function UserDashboard() {
  return (
    <UserProvider>
      <div className="user-dashboard">
        <h1>Управление пользователями</h1>
        <UserControls />
        <UserList />
        <UserStats />
      </div>
    </UserProvider>
  );
}

// Контекст для управления состоянием
const UserContext = createContext();

function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteUser = useCallback(async (userId) => {
    try {
      await fetch(`/api/users/${userId}`, { method: 'DELETE' });
      setUsers(users.filter(user => user.id !== userId));
    } catch (err) {
      setError(err.message);
    }
  }, [users]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const value = {
    users,
    loading,
    error,
    deleteUser,
    refetch: fetchUsers
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

// Хук для использования контекста
function useUsers() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers должен использоваться внутри UserProvider');
  }
  return context;
}

// Компонент управления поиском и фильтрами
function UserControls() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterByRole, setFilterByRole] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  return (
    <div className="controls">
      <input
        type="text"
        placeholder="Поиск по имени..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <select value={filterByRole} onChange={(e) => setFilterByRole(e.target.value)}>
        <option value="all">Все роли</option>
        <option value="admin">Админ</option>
        <option value="user">Пользователь</option>
      </select>
      <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
        <option value="name">По имени</option>
        <option value="email">По email</option>
        <option value="role">По роли</option>
      </select>
    </div>
  );
}

// Компонент списка пользователей
function UserList() {
  const { users, loading, error, deleteUser } = useUsers();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterByRole, setFilterByRole] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  const filteredUsers = useMemo(() => {
    return users
      .filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (filterByRole === 'all' || user.role === filterByRole)
      )
      .sort((a, b) => a[sortBy].localeCompare(b[sortBy]));
  }, [users, searchTerm, filterByRole, sortBy]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <div className="user-list">
      {filteredUsers.map(user => (
        <UserCard key={user.id} user={user} onDelete={deleteUser} />
      ))}
    </div>
  );
}

// Компонент карточки пользователя
function UserCard({ user, onDelete }) {
  return (
    <div className="user-card">
      <h3>{user.name}</h3>
      <p>{user.email}</p>
      <span className={`role ${user.role}`}>{user.role}</span>
      <button onClick={() => onDelete(user.id)}>Удалить</button>
    </div>
  );
}

// Компонент статистики
function UserStats() {
  const { users } = useUsers();
  
  const stats = useMemo(() => ({
    total: users.length,
    admins: users.filter(u => u.role === 'admin').length,
    regularUsers: users.filter(u => u.role === 'user').length
  }), [users]);

  return (
    <div className="stats">
      <p>Всего пользователей: {stats.total}</p>
      <p>Админов: {stats.admins}</p>
      <p>Обычных пользователей: {stats.regularUsers}</p>
    </div>
  );
}

// Переиспользуемые компоненты
function LoadingSpinner() {
  return <div className="loading">Загрузка...</div>;
}

function ErrorMessage({ error }) {
  return <div className="error">Ошибка: {error}</div>;
}
```

## 2. Кастомные хуки для переиспользования логики

### ❌ Плохо: Дублирование логики в компонентах
```jsx
function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/users');
        const data = await response.json();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // ... остальной код
}

function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // ... остальной код
}
```

### ✅ Хорошо: Кастомный хук для API
```jsx
// Хук для работы с API
function useApi(endpoint, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(endpoint, options);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      setData(result);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, options]);

  const mutate = useCallback(async (newData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      setData(result);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchData();
    }
  }, [fetchData, options.autoFetch]);

  return {
    data,
    loading,
    error,
    fetchData,
    mutate,
    setData
  };
}

// Хук для работы с формами
function useForm(initialValues = {}, validationSchema = null) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    
    // Валидация при изменении
    if (validationSchema && touched[name]) {
      try {
        validationSchema.validateSyncAt(name, { [name]: value });
        setErrors(prev => ({ ...prev, [name]: '' }));
      } catch (err) {
        setErrors(prev => ({ ...prev, [name]: err.message }));
      }
    }
  }, [validationSchema, touched]);

  const handleBlur = useCallback((name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Валидация при потере фокуса
    if (validationSchema) {
      try {
        validationSchema.validateSyncAt(name, values);
        setErrors(prev => ({ ...prev, [name]: '' }));
      } catch (err) {
        setErrors(prev => ({ ...prev, [name]: err.message }));
      }
    }
  }, [validationSchema, values]);

  const handleSubmit = useCallback(async (onSubmit) => {
    setIsSubmitting(true);
    
    try {
      // Валидация всей формы
      if (validationSchema) {
        await validationSchema.validate(values, { abortEarly: false });
        setErrors({});
      }
      
      await onSubmit(values);
    } catch (err) {
      if (err.inner) {
        // Ошибки валидации
        const validationErrors = {};
        err.inner.forEach(error => {
          validationErrors[error.path] = error.message;
        });
        setErrors(validationErrors);
      } else {
        // Другие ошибки
        console.error('Form submission error:', err);
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [values, validationSchema]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setValues
  };
}

// Использование хуков
function UserList() {
  const { data: users, loading, error, fetchData } = useApi('/api/users');
  
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  
  return (
    <div>
      {users?.map(user => <UserCard key={user.id} user={user} />)}
    </div>
  );
}

function UserForm() {
  const { values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit, reset } = useForm(
    { name: '', email: '', role: 'user' },
    userValidationSchema
  );

  const onSubmit = async (formData) => {
    await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    reset();
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(onSubmit); }}>
      <input
        name="name"
        value={values.name}
        onChange={(e) => handleChange('name', e.target.value)}
        onBlur={() => handleBlur('name')}
        placeholder="Имя"
      />
      {touched.name && errors.name && <span className="error">{errors.name}</span>}
      
      <input
        name="email"
        type="email"
        value={values.email}
        onChange={(e) => handleChange('email', e.target.value)}
        onBlur={() => handleBlur('email')}
        placeholder="Email"
      />
      {touched.email && errors.email && <span className="error">{errors.email}</span>}
      
      <select
        name="role"
        value={values.role}
        onChange={(e) => handleChange('role', e.target.value)}
      >
        <option value="user">Пользователь</option>
        <option value="admin">Админ</option>
      </select>
      
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Сохранение...' : 'Сохранить'}
      </button>
    </form>
  );
}
```

## 🎯 Ключевые выводы

1. **Разделение компонентов** по ответственности делает код понятнее
2. **Кастомные хуки** позволяют переиспользовать логику между компонентами
3. **Контекст** помогает избежать prop drilling
4. **useMemo и useCallback** оптимизируют производительность
5. **Единообразные интерфейсы** упрощают поддержку кода
