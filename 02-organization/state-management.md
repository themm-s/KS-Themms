# 🏪 Управление состоянием: от useState до Redux

## 🎯 Что такое состояние?

Состояние (state) — это данные, которые определяют, как выглядит и ведет себя приложение в данный момент времени. Это может быть:

- **Локальное состояние** — данные конкретного компонента
- **Глобальное состояние** — данные, доступные всему приложению
- **Серверное состояние** — данные, полученные с API
- **UI состояние** — состояние интерфейса (модальные окна, формы, загрузка)

## 🔄 Типы состояния

### 1. **Локальное состояние (Local State)**
```typescript
// Простое состояние
function Counter() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <p>Счетчик: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Увеличить
      </button>
    </div>
  );
}

// Сложное состояние
function UserForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: ''
  });
  
  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  return (
    <form>
      <input
        value={formData.name}
        onChange={(e) => handleChange('name', e.target.value)}
        placeholder="Имя"
      />
      <input
        value={formData.email}
        onChange={(e) => handleChange('email', e.target.value)}
        placeholder="Email"
      />
    </form>
  );
}
```

### 2. **Состояние подъема (Lifting State Up)**
```typescript
// Родительский компонент управляет состоянием
function ParentComponent() {
  const [sharedData, setSharedData] = useState('');
  
  return (
    <div>
      <ChildComponent 
        data={sharedData} 
        onDataChange={setSharedData} 
      />
      <AnotherChild data={sharedData} />
    </div>
  );
}

function ChildComponent({ data, onDataChange }: {
  data: string;
  onDataChange: (value: string) => void;
}) {
  return (
    <input
      value={data}
      onChange={(e) => onDataChange(e.target.value)}
    />
  );
}
```

### 3. **Контекст (Context)**
```typescript
// Создание контекста
interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined);

// Провайдер
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);
  
  const value = useMemo(() => ({
    theme,
    toggleTheme
  }), [theme, toggleTheme]);
  
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Хук для использования контекста
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme должен использоваться внутри ThemeProvider');
  }
  return context;
};

// Использование
function App() {
  return (
    <ThemeProvider>
      <Header />
      <MainContent />
      <Footer />
    </ThemeProvider>
  );
}

function Header() {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <header className={`header header--${theme}`}>
      <button onClick={toggleTheme}>
        Переключить тему
      </button>
    </header>
  );
}
```

## 🎣 Кастомные хуки для управления состоянием

### Хук для работы с API
```typescript
// hooks/api/useApi.ts
interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface UseApiReturn<T> extends UseApiState<T> {
  execute: (...args: any[]) => Promise<void>;
  reset: () => void;
}

export const useApi = <T>(
  apiFunction: (...args: any[]) => Promise<T>,
  immediate = false
): UseApiReturn<T> => {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null
  });
  
  const execute = useCallback(async (...args: any[]) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      const data = await apiFunction(...args);
      setState({ data, loading: false, error: null });
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Произошла ошибка'
      }));
    }
  }, [apiFunction]);
  
  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);
  
  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);
  
  return { ...state, execute, reset };
};

// Использование
function UserList() {
  const { data: users, loading, error, execute: fetchUsers } = useApi(userService.getUsers, true);
  
  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error}</div>;
  
  return (
    <div>
      {users?.map(user => <UserCard key={user.id} user={user} />)}
    </div>
  );
}
```

### Хук для работы с формами
```typescript
// hooks/form/useFormState.ts
interface FormState<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isSubmitting: boolean;
  isValid: boolean;
  isDirty: boolean;
}

interface UseFormStateReturn<T> extends FormState<T> {
  setValue: (field: keyof T, value: any) => void;
  setError: (field: keyof T, error: string) => void;
  setTouched: (field: keyof T, touched: boolean) => void;
  handleSubmit: (onSubmit: (values: T) => Promise<void>) => (e: React.FormEvent) => void;
  reset: () => void;
}

export const useFormState = <T extends Record<string, any>>(
  initialValues: T,
  validationSchema?: (values: T) => Partial<Record<keyof T, string>>
): UseFormStateReturn<T> => {
  const [state, setState] = useState<FormState<T>>({
    values: initialValues,
    errors: {},
    touched: {},
    isSubmitting: false,
    isValid: true,
    isDirty: false
  });
  
  const setValue = useCallback((field: keyof T, value: any) => {
    setState(prev => {
      const newValues = { ...prev.values, [field]: value };
      const newErrors = validationSchema ? validationSchema(newValues) : prev.errors;
      
      return {
        ...prev,
        values: newValues,
        errors: newErrors,
        isValid: Object.keys(newErrors).length === 0,
        isDirty: true
      };
    });
  }, [validationSchema]);
  
  const setError = useCallback((field: keyof T, error: string) => {
    setState(prev => ({
      ...prev,
      errors: { ...prev.errors, [field]: error },
      isValid: false
    }));
  }, []);
  
  const setTouched = useCallback((field: keyof T, touched: boolean) => {
    setState(prev => ({
      ...prev,
      touched: { ...prev.touched, [field]: touched }
    }));
  }, []);
  
  const handleSubmit = useCallback((onSubmit: (values: T) => Promise<void>) => {
    return async (e: React.FormEvent) => {
      e.preventDefault();
      
      if (state.isValid) {
        setState(prev => ({ ...prev, isSubmitting: true }));
        try {
          await onSubmit(state.values);
        } finally {
          setState(prev => ({ ...prev, isSubmitting: false }));
        }
      }
    };
  }, [state.isValid, state.values]);
  
  const reset = useCallback(() => {
    setState({
      values: initialValues,
      errors: {},
      touched: {},
      isSubmitting: false,
      isValid: true,
      isDirty: false
    });
  }, [initialValues]);
  
  return {
    ...state,
    setValue,
    setError,
    setTouched,
    handleSubmit,
    reset
  };
};
```

## 🏪 Redux Toolkit для сложного состояния

### Настройка store
```typescript
// store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import authReducer from './slices/authSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    users: userReducer,
    auth: authReducer,
    ui: uiReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE']
      }
    })
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Типизированные хуки
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T>(selector: (state: RootState) => T) => useSelector<RootState, T>(selector);
```

### Создание слайса
```typescript
// store/slices/userSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User } from '@/types/user';
import { userService } from '@/services/userService';

interface UserState {
  users: User[];
  currentUser: User | null;
  loading: boolean;
  error: string | null;
  filters: {
    search: string;
    sortBy: keyof User;
    sortOrder: 'asc' | 'desc';
  };
}

const initialState: UserState = {
  users: [],
  currentUser: null,
  loading: false,
  error: null,
  filters: {
    search: '',
    sortBy: 'name',
    sortOrder: 'asc'
  }
};

// Async thunks
export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      return await userService.getUsers();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Ошибка загрузки');
    }
  }
);

export const createUser = createAsyncThunk(
  'users/createUser',
  async (userData: Omit<User, 'id'>, { rejectWithValue }) => {
    try {
      return await userService.createUser(userData);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Ошибка создания');
    }
  }
);

export const updateUser = createAsyncThunk(
  'users/updateUser',
  async ({ id, data }: { id: string; data: Partial<User> }, { rejectWithValue }) => {
    try {
      return await userService.updateUser(id, data);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Ошибка обновления');
    }
  }
);

export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (id: string, { rejectWithValue }) => {
    try {
      await userService.deleteUser(id);
      return id;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Ошибка удаления');
    }
  }
);

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setCurrentUser: (state, action: PayloadAction<User | null>) => {
      state.currentUser = action.payload;
    },
    setSearchFilter: (state, action: PayloadAction<string>) => {
      state.filters.search = action.payload;
    },
    setSortFilter: (state, action: PayloadAction<{ field: keyof User; order: 'asc' | 'desc' }>) => {
      state.filters.sortBy = action.payload.field;
      state.filters.sortOrder = action.payload.order;
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchUsers
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // createUser
      .addCase(createUser.fulfilled, (state, action) => {
        state.users.push(action.payload);
      })
      // updateUser
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.users.findIndex(user => user.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
        if (state.currentUser?.id === action.payload.id) {
          state.currentUser = action.payload;
        }
      })
      // deleteUser
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter(user => user.id !== action.payload);
        if (state.currentUser?.id === action.payload) {
          state.currentUser = null;
        }
      });
  }
});

export const {
  setCurrentUser,
  setSearchFilter,
  setSortFilter,
  clearFilters,
  clearError
} = userSlice.actions;

export default userSlice.reducer;
```

### Селекторы
```typescript
// store/selectors/userSelectors.ts
import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../index';

// Базовые селекторы
const selectUserState = (state: RootState) => state.users;

export const selectUsers = createSelector(
  selectUserState,
  (userState) => userState.users
);

export const selectCurrentUser = createSelector(
  selectUserState,
  (userState) => userState.currentUser
);

export const selectUserLoading = createSelector(
  selectUserState,
  (userState) => userState.loading
);

export const selectUserError = createSelector(
  selectUserState,
  (userState) => userState.error
);

export const selectUserFilters = createSelector(
  selectUserState,
  (userState) => userState.filters
);

// Сложные селекторы
export const selectFilteredAndSortedUsers = createSelector(
  [selectUsers, selectUserFilters],
  (users, filters) => {
    let filteredUsers = users;
    
    // Фильтрация по поиску
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower)
      );
    }
    
    // Сортировка
    filteredUsers.sort((a, b) => {
      const aValue = a[filters.sortBy];
      const bValue = b[filters.sortBy];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        const comparison = aValue.localeCompare(bValue);
        return filters.sortOrder === 'asc' ? comparison : -comparison;
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        const comparison = aValue - bValue;
        return filters.sortOrder === 'asc' ? comparison : -comparison;
      }
      
      return 0;
    });
    
    return filteredUsers;
  }
);

export const selectUserById = createSelector(
  [selectUsers, (state: RootState, userId: string) => userId],
  (users, userId) => users.find(user => user.id === userId)
);

export const selectUsersCount = createSelector(
  selectUsers,
  (users) => users.length
);
```

### Использование в компонентах
```typescript
// components/UserList.tsx
import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchUsers, setSearchFilter, setSortFilter } from '@/store/slices/userSlice';
import { 
  selectFilteredAndSortedUsers, 
  selectUserLoading, 
  selectUserError 
} from '@/store/selectors/userSelectors';

export const UserList: React.FC = () => {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectFilteredAndSortedUsers);
  const loading = useAppSelector(selectUserLoading);
  const error = useAppSelector(selectUserError);
  
  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);
  
  const handleSearchChange = (search: string) => {
    dispatch(setSearchFilter(search));
  };
  
  const handleSortChange = (field: keyof User, order: 'asc' | 'desc') => {
    dispatch(setSortFilter({ field, order }));
  };
  
  if (loading) return <div>Загрузка пользователей...</div>;
  if (error) return <div>Ошибка: {error}</div>;
  
  return (
    <div className="user-list">
      <div className="user-list__controls">
        <input
          type="text"
          placeholder="Поиск пользователей..."
          onChange={(e) => handleSearchChange(e.target.value)}
        />
        <select onChange={(e) => handleSortChange(e.target.value as keyof User, 'asc')}>
          <option value="name">По имени</option>
          <option value="email">По email</option>
          <option value="createdAt">По дате создания</option>
        </select>
      </div>
      
      <div className="user-list__items">
        {users.map(user => (
          <UserCard key={user.id} user={user} />
        ))}
      </div>
    </div>
  );
};
```

## 🔄 Альтернативы Redux

### Zustand
```typescript
// store/userStore.ts
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface UserState {
  users: User[];
  currentUser: User | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchUsers: () => Promise<void>;
  setCurrentUser: (user: User | null) => void;
  addUser: (user: User) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  deleteUser: (id: string) => void;
}

export const useUserStore = create<UserState>()(
  devtools(
    (set, get) => ({
      users: [],
      currentUser: null,
      loading: false,
      error: null,
      
      fetchUsers: async () => {
        set({ loading: true, error: null });
        try {
          const users = await userService.getUsers();
          set({ users, loading: false });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Ошибка загрузки',
            loading: false 
          });
        }
      },
      
      setCurrentUser: (user) => set({ currentUser: user }),
      
      addUser: (user) => set((state) => ({ 
        users: [...state.users, user] 
      })),
      
      updateUser: (id, data) => set((state) => ({
        users: state.users.map(user => 
          user.id === id ? { ...user, ...data } : user
        ),
        currentUser: state.currentUser?.id === id 
          ? { ...state.currentUser, ...data }
          : state.currentUser
      })),
      
      deleteUser: (id) => set((state) => ({
        users: state.users.filter(user => user.id !== id),
        currentUser: state.currentUser?.id === id ? null : state.currentUser
      }))
    }),
    { name: 'user-store' }
  )
);

// Использование
function UserList() {
  const { users, loading, error, fetchUsers } = useUserStore();
  
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);
  
  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error}</div>;
  
  return (
    <div>
      {users.map(user => <UserCard key={user.id} user={user} />)}
    </div>
  );
}
```

### React Query / TanStack Query
```typescript
// hooks/api/useUsers.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '@/services/userService';

export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: userService.getUsers,
    staleTime: 5 * 60 * 1000, // 5 минут
    cacheTime: 10 * 60 * 1000 // 10 минут
  });
};

export const useUser = (id: string) => {
  return useQuery({
    queryKey: ['users', id],
    queryFn: () => userService.getUser(id),
    enabled: !!id
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: userService.createUser,
    onSuccess: (newUser) => {
      queryClient.setQueryData(['users'], (oldUsers: User[] = []) => [
        ...oldUsers,
        newUser
      ]);
    }
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<User> }) =>
      userService.updateUser(id, data),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(['users'], (oldUsers: User[] = []) =>
        oldUsers.map(user => 
          user.id === updatedUser.id ? updatedUser : user
        )
      );
      queryClient.setQueryData(['users', updatedUser.id], updatedUser);
    }
  });
};

// Использование
function UserList() {
  const { data: users, isLoading, error } = useUsers();
  const createUserMutation = useCreateUser();
  
  const handleCreateUser = (userData: Omit<User, 'id'>) => {
    createUserMutation.mutate(userData);
  };
  
  if (isLoading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error.message}</div>;
  
  return (
    <div>
      {users?.map(user => <UserCard key={user.id} user={user} />)}
      <button onClick={() => handleCreateUser({ name: 'Новый', email: 'new@example.com' })}>
        Добавить пользователя
      </button>
    </div>
  );
}
```

## 📋 Чек-лист выбора подхода к состоянию

### Для простых приложений:
- [ ] useState для локального состояния
- [ ] useContext для глобального состояния
- [ ] Кастомные хуки для логики

### Для средних приложений:
- [ ] useState + useContext
- [ ] React Query для серверного состояния
- [ ] Zustand для клиентского состояния

### Для сложных приложений:
- [ ] Redux Toolkit для сложной бизнес-логики
- [ ] React Query для API состояния
- [ ] Локальное состояние для UI

## 🚀 Следующие шаги

В следующих уроках мы изучим:
- [Практические примеры](../03-examples/README.md)
- [Рефакторинг кода](../03-examples/refactoring.md)
- [Домашние задания](../04-homework/README.md)

---

*Правильное управление состоянием — ключ к предсказуемому приложению!*
