# 📁 Структура проекта: как организовать код правильно

## 🎯 Зачем нужна хорошая структура?

Правильная организация кода помогает:
- **Быстро находить** нужные файлы
- **Легко понимать** архитектуру приложения
- **Просто добавлять** новые функции
- **Эффективно работать** в команде
- **Избежать конфликтов** при слиянии кода

## 🏗️ Основные принципы организации

### 1. **Логическое разделение**
Группируйте файлы по их назначению, а не по типу.

### 2. **Единообразие**
Используйте одинаковые подходы во всем проекте.

### 3. **Масштабируемость**
Структура должна расти вместе с проектом.

### 4. **Читаемость**
Названия папок и файлов должны быть понятными.

## 📂 Классическая структура React-приложения

```
src/
├── components/          # Переиспользуемые UI компоненты
│   ├── common/         # Общие компоненты (Button, Input, Modal)
│   ├── forms/          # Компоненты форм
│   ├── layout/         # Компоненты макета (Header, Sidebar, Footer)
│   └── ui/             # Базовые UI элементы
├── pages/              # Страницы приложения
│   ├── auth/           # Страницы авторизации
│   ├── dashboard/      # Страницы дашборда
│   └── profile/        # Страницы профиля
├── hooks/              # Кастомные React хуки
│   ├── api/            # Хуки для работы с API
│   ├── form/           # Хуки для форм
│   └── ui/             # Хуки для UI логики
├── services/           # Бизнес-логика и API
│   ├── api/            # API клиенты
│   ├── auth/           # Сервисы авторизации
│   └── storage/        # Работа с локальным хранилищем
├── store/              # Управление состоянием
│   ├── slices/         # Слайсы Redux Toolkit
│   ├── middleware/     # Промежуточное ПО
│   └── selectors/      # Селекторы для получения данных
├── utils/              # Вспомогательные функции
│   ├── constants/      # Константы
│   ├── helpers/        # Вспомогательные функции
│   └── validators/     # Валидаторы
├── types/              # TypeScript типы и интерфейсы
├── styles/             # Глобальные стили
├── assets/             # Статические ресурсы (изображения, иконки)
└── tests/              # Тесты
    ├── unit/           # Модульные тесты
    ├── integration/    # Интеграционные тесты
    └── e2e/            # End-to-end тесты
```

## 🎨 Альтернативные подходы к организации

### Feature-First (по функциям)
```
src/
├── features/           # Функциональные модули
│   ├── auth/          # Авторизация
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── index.ts
│   ├── users/         # Пользователи
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── index.ts
│   └── posts/         # Посты
│       ├── components/
│       ├── hooks/
│       ├── services/
│       ├── types/
│       └── index.ts
├── shared/            # Общие ресурсы
│   ├── components/
│   ├── hooks/
│   ├── utils/
│   └── types/
└── app/               # Основное приложение
    ├── components/
    ├── hooks/
    └── store/
```

### Domain-Driven Design (DDD)
```
src/
├── domains/           # Домены бизнеса
│   ├── user/         # Домен пользователя
│   │   ├── entities/
│   │   ├── services/
│   │   ├── repositories/
│   │   └── components/
│   ├── order/        # Домен заказов
│   └── product/      # Домен продуктов
├── shared/           # Общие ресурсы
└── infrastructure/   # Инфраструктурный слой
```

## 📝 Правила именования

### Папки
- **kebab-case** для папок: `user-profile`, `api-client`
- **PascalCase** для компонентов: `UserProfile`, `ApiClient`
- **camelCase** для файлов: `useAuth.ts`, `userService.ts`

### Файлы
```
components/
├── Button/
│   ├── Button.tsx        # Основной компонент
│   ├── Button.test.tsx   # Тесты
│   ├── Button.styles.ts  # Стили
│   └── index.ts          # Экспорт
├── UserCard/
│   ├── UserCard.tsx
│   ├── UserCard.test.tsx
│   └── index.ts
└── index.ts              # Экспорт всех компонентов
```

## 🔄 Импорты и экспорты

### Баррель экспорты (Barrel exports)
```typescript
// components/index.ts
export { Button } from './Button';
export { UserCard } from './UserCard';
export { Modal } from './Modal';

// Использование
import { Button, UserCard, Modal } from '@/components';
```

### Абсолютные импорты
```typescript
// tsconfig.json или jsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@/components/*": ["src/components/*"],
      "@/hooks/*": ["src/hooks/*"],
      "@/services/*": ["src/services/*"]
    }
  }
}

// Использование
import { Button } from '@/components/Button';
import { useAuth } from '@/hooks/useAuth';
import { userService } from '@/services/userService';
```

## 📦 Организация компонентов

### Структура компонента
```typescript
// components/UserCard/UserCard.tsx
import React from 'react';
import { User } from '@/types/user';
import { formatDate } from '@/utils/date';
import './UserCard.styles.css';

interface UserCardProps {
  user: User;
  onEdit?: (user: User) => void;
  onDelete?: (userId: string) => void;
}

export const UserCard: React.FC<UserCardProps> = ({
  user,
  onEdit,
  onDelete
}) => {
  const handleEdit = () => {
    onEdit?.(user);
  };

  const handleDelete = () => {
    onDelete?.(user.id);
  };

  return (
    <div className="user-card">
      <img src={user.avatar} alt={user.name} className="user-avatar" />
      <div className="user-info">
        <h3 className="user-name">{user.name}</h3>
        <p className="user-email">{user.email}</p>
        <p className="user-created">
          Создан: {formatDate(user.createdAt)}
        </p>
      </div>
      <div className="user-actions">
        {onEdit && (
          <button onClick={handleEdit} className="btn-edit">
            Редактировать
          </button>
        )}
        {onDelete && (
          <button onClick={handleDelete} className="btn-delete">
            Удалить
          </button>
        )}
      </div>
    </div>
  );
};
```

### Индексный файл
```typescript
// components/UserCard/index.ts
export { UserCard } from './UserCard';
export type { UserCardProps } from './UserCard';
```

## 🎣 Организация хуков

### Структура хука
```typescript
// hooks/useUsers.ts
import { useState, useEffect, useCallback } from 'react';
import { User } from '@/types/user';
import { userService } from '@/services/userService';

interface UseUsersReturn {
  users: User[];
  loading: boolean;
  error: string | null;
  fetchUsers: () => Promise<void>;
  addUser: (user: Omit<User, 'id'>) => Promise<void>;
  updateUser: (id: string, user: Partial<User>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
}

export const useUsers = (): UseUsersReturn => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await userService.getUsers();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  }, []);

  const addUser = useCallback(async (user: Omit<User, 'id'>) => {
    try {
      const newUser = await userService.createUser(user);
      setUsers(prev => [...prev, newUser]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при добавлении');
    }
  }, []);

  const updateUser = useCallback(async (id: string, user: Partial<User>) => {
    try {
      const updatedUser = await userService.updateUser(id, user);
      setUsers(prev => prev.map(u => u.id === id ? updatedUser : u));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при обновлении');
    }
  }, []);

  const deleteUser = useCallback(async (id: string) => {
    try {
      await userService.deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при удалении');
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    error,
    fetchUsers,
    addUser,
    updateUser,
    deleteUser
  };
};
```

## 🏪 Организация store

### Redux Toolkit структура
```typescript
// store/slices/userSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { User } from '@/types/user';
import { userService } from '@/services/userService';

interface UserState {
  users: User[];
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  users: [],
  loading: false,
  error: null
};

export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async () => {
    return await userService.getUsers();
  }
);

export const addUser = createAsyncThunk(
  'users/addUser',
  async (user: Omit<User, 'id'>) => {
    return await userService.createUser(user);
  }
);

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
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
        state.error = action.error.message || 'Произошла ошибка';
      })
      .addCase(addUser.fulfilled, (state, action) => {
        state.users.push(action.payload);
      });
  }
});

export const { clearError } = userSlice.actions;
export default userSlice.reducer;
```

## 🧪 Организация тестов

### Структура тестов
```typescript
// components/UserCard/UserCard.test.tsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { UserCard } from './UserCard';
import { User } from '@/types/user';

const mockUser: User = {
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  avatar: 'avatar.jpg',
  createdAt: '2023-01-01T00:00:00Z'
};

describe('UserCard', () => {
  it('отображает информацию о пользователе', () => {
    render(<UserCard user={mockUser} />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByAltText('John Doe')).toBeInTheDocument();
  });

  it('вызывает onEdit при клике на кнопку редактирования', () => {
    const mockOnEdit = jest.fn();
    render(<UserCard user={mockUser} onEdit={mockOnEdit} />);
    
    fireEvent.click(screen.getByText('Редактировать'));
    expect(mockOnEdit).toHaveBeenCalledWith(mockUser);
  });

  it('вызывает onDelete при клике на кнопку удаления', () => {
    const mockOnDelete = jest.fn();
    render(<UserCard user={mockUser} onDelete={mockOnDelete} />);
    
    fireEvent.click(screen.getByText('Удалить'));
    expect(mockOnDelete).toHaveBeenCalledWith('1');
  });
});
```

## 📋 Чек-лист для проверки структуры

- [ ] Папки названы понятно и логично
- [ ] Файлы сгруппированы по назначению
- [ ] Используются баррель экспорты
- [ ] Настроены абсолютные импорты
- [ ] Компоненты имеют четкую структуру
- [ ] Хуки вынесены в отдельные файлы
- [ ] Сервисы разделены по доменам
- [ ] Store организован по слайсам
- [ ] Тесты находятся рядом с кодом
- [ ] Документация актуальна

## 🚀 Следующие шаги

В следующих уроках мы изучим:
- [Модульность и переиспользование](./modularity.md)
- [Управление состоянием](./state-management.md)
- [Практические примеры](../03-examples/README.md)

---

*Хорошая структура — это половина успеха проекта!*
