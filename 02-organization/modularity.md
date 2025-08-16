# 🔧 Модульность и переиспользование: создаем качественный код

## 🎯 Что такое модульность?

Модульность — это способ организации кода, при котором функциональность разбивается на независимые, переиспользуемые части (модули). Каждый модуль отвечает за конкретную задачу и может быть легко заменен или переиспользован.

## 🏗️ Принципы модульного кода

### 1. **Единственная ответственность**
Каждый модуль должен решать только одну задачу.

### 2. **Слабая связанность**
Модули должны зависеть друг от друга как можно меньше.

### 3. **Высокая связность**
Связанные функции должны находиться в одном модуле.

### 4. **Инкапсуляция**
Детали реализации скрыты от внешнего мира.

## 📦 Создание переиспользуемых компонентов

### Базовый компонент Button

```typescript
// components/common/Button/Button.tsx
import React from 'react';
import './Button.styles.css';

export interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  className = '',
  ...props
}) => {
  const handleClick = () => {
    if (!disabled && !loading && onClick) {
      onClick();
    }
  };

  const buttonClasses = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    disabled && 'btn--disabled',
    loading && 'btn--loading',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      className={buttonClasses}
      onClick={handleClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="btn__spinner" />}
      <span className="btn__content">{children}</span>
    </button>
  );
};
```

### Специализированные кнопки

```typescript
// components/common/Button/ButtonGroup.tsx
import React from 'react';
import { Button, ButtonProps } from './Button';
import './ButtonGroup.styles.css';

interface ButtonGroupProps {
  children: React.ReactNode;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const ButtonGroup: React.FC<ButtonGroupProps> = ({
  children,
  orientation = 'horizontal',
  className = ''
}) => {
  const groupClasses = [
    'btn-group',
    `btn-group--${orientation}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={groupClasses}>
      {children}
    </div>
  );
};

// Специализированные кнопки
export const PrimaryButton: React.FC<Omit<ButtonProps, 'variant'>> = (props) => (
  <Button variant="primary" {...props} />
);

export const SecondaryButton: React.FC<Omit<ButtonProps, 'variant'>> = (props) => (
  <Button variant="secondary" {...props} />
);

export const DangerButton: React.FC<Omit<ButtonProps, 'variant'>> = (props) => (
  <Button variant="danger" {...props} />
);

export const LoadingButton: React.FC<Omit<ButtonProps, 'loading'> & { loading: boolean }> = (props) => (
  <Button loading={props.loading} {...props} />
);
```

### Использование

```typescript
// pages/UserProfile.tsx
import React from 'react';
import { Button, ButtonGroup, PrimaryButton, DangerButton } from '@/components/common/Button';

function UserProfile() {
  const handleSave = () => {
    console.log('Сохранение профиля');
  };

  const handleDelete = () => {
    console.log('Удаление профиля');
  };

  return (
    <div>
      <h1>Профиль пользователя</h1>
      
      {/* Обычная кнопка */}
      <Button onClick={handleSave}>
        Сохранить
      </Button>
      
      {/* Группа кнопок */}
      <ButtonGroup>
        <PrimaryButton onClick={handleSave}>
          Сохранить
        </PrimaryButton>
        <DangerButton onClick={handleDelete}>
          Удалить
        </DangerButton>
      </ButtonGroup>
      
      {/* Кнопка с загрузкой */}
      <Button loading={true}>
        Загрузка...
      </Button>
    </div>
  );
}
```

## 🎣 Создание переиспользуемых хуков

### Хук для работы с формами

```typescript
// hooks/form/useForm.ts
import { useState, useCallback, useRef } from 'react';

export interface FormField {
  value: string;
  error: string | null;
  touched: boolean;
}

export interface FormState {
  [key: string]: FormField;
}

export interface UseFormReturn<T> {
  values: T;
  errors: { [K in keyof T]: string | null };
  touched: { [K in keyof T]: boolean };
  handleChange: (field: keyof T) => (value: string) => void;
  handleBlur: (field: keyof T) => () => void;
  setFieldValue: (field: keyof T, value: string) => void;
  setFieldError: (field: keyof T, error: string | null) => void;
  resetForm: () => void;
  isValid: boolean;
  isDirty: boolean;
}

export const useForm = <T extends Record<string, any>>(
  initialValues: T,
  validationSchema?: (values: T) => { [K in keyof T]: string | null }
): UseFormReturn<T> => {
  const [formState, setFormState] = useState<FormState>(() => {
    const state: FormState = {};
    Object.keys(initialValues).forEach(key => {
      state[key] = {
        value: initialValues[key] || '',
        error: null,
        touched: false
      };
    });
    return state;
  });

  const initialValuesRef = useRef(initialValues);

  const handleChange = useCallback((field: keyof T) => (value: string) => {
    setFormState(prev => ({
      ...prev,
      [field]: {
        ...prev[field as string],
        value,
        error: null
      }
    }));
  }, []);

  const handleBlur = useCallback((field: keyof T) => () => {
    setFormState(prev => ({
      ...prev,
      [field]: {
        ...prev[field as string],
        touched: true
      }
    }));
  }, []);

  const setFieldValue = useCallback((field: keyof T, value: string) => {
    setFormState(prev => ({
      ...prev,
      [field]: {
        ...prev[field as string],
        value,
        error: null
      }
    }));
  }, []);

  const setFieldError = useCallback((field: keyof T, error: string | null) => {
    setFormState(prev => ({
      ...prev,
      [field]: {
        ...prev[field as string],
        error
      }
    }));
  }, []);

  const resetForm = useCallback(() => {
    const state: FormState = {};
    Object.keys(initialValuesRef.current).forEach(key => {
      state[key] = {
        value: initialValuesRef.current[key] || '',
        error: null,
        touched: false
      };
    });
    setFormState(state);
  }, []);

  // Вычисляем производные значения
  const values = Object.keys(formState).reduce((acc, key) => {
    acc[key as keyof T] = formState[key].value;
    return acc;
  }, {} as T);

  const errors = Object.keys(formState).reduce((acc, key) => {
    acc[key as keyof T] = formState[key].error;
    return acc;
  }, {} as { [K in keyof T]: string | null });

  const touched = Object.keys(formState).reduce((acc, key) => {
    acc[key as keyof T] = formState[key].touched;
    return acc;
  }, {} as { [K in keyof T]: boolean });

  const isValid = Object.values(errors).every(error => !error);
  const isDirty = Object.keys(formState).some(key => 
    formState[key].value !== (initialValuesRef.current[key] || '')
  );

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    setFieldValue,
    setFieldError,
    resetForm,
    isValid,
    isDirty
  };
};
```

### Хук для валидации

```typescript
// hooks/form/useValidation.ts
import { useCallback } from 'react';

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: string) => string | null;
}

export interface ValidationSchema {
  [key: string]: ValidationRule;
}

export const useValidation = () => {
  const validateField = useCallback((value: string, rules: ValidationRule): string | null => {
    if (rules.required && !value.trim()) {
      return 'Это поле обязательно для заполнения';
    }

    if (rules.minLength && value.length < rules.minLength) {
      return `Минимальная длина ${rules.minLength} символов`;
    }

    if (rules.maxLength && value.length > rules.maxLength) {
      return `Максимальная длина ${rules.maxLength} символов`;
    }

    if (rules.pattern && !rules.pattern.test(value)) {
      return 'Неверный формат';
    }

    if (rules.custom) {
      return rules.custom(value);
    }

    return null;
  }, []);

  const validateForm = useCallback((values: Record<string, string>, schema: ValidationSchema) => {
    const errors: Record<string, string | null> = {};
    
    Object.keys(schema).forEach(field => {
      const value = values[field] || '';
      const rules = schema[field];
      errors[field] = validateField(value, rules);
    });

    return errors;
  }, [validateField]);

  return { validateField, validateForm };
};
```

### Использование хуков в форме

```typescript
// components/forms/UserForm.tsx
import React from 'react';
import { useForm } from '@/hooks/form/useForm';
import { useValidation } from '@/hooks/form/useValidation';
import { Button, Input } from '@/components/common';

interface UserFormData {
  name: string;
  email: string;
  phone: string;
}

const validationSchema = {
  name: { required: true, minLength: 2 },
  email: { 
    required: true, 
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    custom: (value: string) => {
      if (value.includes('test')) {
        return 'Email не может содержать "test"';
      }
      return null;
    }
  },
  phone: { 
    pattern: /^\+?[\d\s\-\(\)]+$/,
    custom: (value: string) => {
      if (value && value.replace(/\D/g, '').length < 10) {
        return 'Неверный номер телефона';
      }
      return null;
    }
  }
};

export const UserForm: React.FC = () => {
  const { validateForm } = useValidation();
  
  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    setFieldError,
    resetForm,
    isValid,
    isDirty
  } = useForm<UserFormData>({
    name: '',
    email: '',
    phone: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Валидация всех полей
    const validationErrors = validateForm(values, validationSchema);
    
    // Устанавливаем ошибки
    Object.keys(validationErrors).forEach(field => {
      setFieldError(field as keyof UserFormData, validationErrors[field]);
    });

    if (Object.values(validationErrors).every(error => !error)) {
      console.log('Форма валидна:', values);
      // Отправляем данные
    }
  };

  return (
    <form onSubmit={handleSubmit} className="user-form">
      <Input
        label="Имя"
        value={values.name}
        onChange={handleChange('name')}
        onBlur={handleBlur('name')}
        error={touched.name ? errors.name : null}
        required
      />
      
      <Input
        label="Email"
        type="email"
        value={values.email}
        onChange={handleChange('email')}
        onBlur={handleBlur('email')}
        error={touched.email ? errors.email : null}
        required
      />
      
      <Input
        label="Телефон"
        type="tel"
        value={values.phone}
        onChange={handleChange('phone')}
        onBlur={handleBlur('phone')}
        error={touched.phone ? errors.phone : null}
      />
      
      <div className="form-actions">
        <Button type="submit" disabled={!isValid || !isDirty}>
          Сохранить
        </Button>
        <Button type="button" variant="secondary" onClick={resetForm}>
          Сбросить
        </Button>
      </div>
    </form>
  );
};
```

## 🔧 Создание утилит и хелперов

### Утилиты для работы с датами

```typescript
// utils/date.ts
export const formatDate = (date: string | Date, options?: Intl.DateTimeFormatOptions): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };

  return dateObj.toLocaleDateString('ru-RU', { ...defaultOptions, ...options });
};

export const formatRelativeTime = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'только что';
  }

  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} ${getPluralForm(minutes, 'минуту', 'минуты', 'минут')} назад`;
  }

  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} ${getPluralForm(hours, 'час', 'часа', 'часов')} назад`;
  }

  if (diffInSeconds < 2592000) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} ${getPluralForm(days, 'день', 'дня', 'дней')} назад`;
  }

  return formatDate(dateObj);
};

export const isToday = (date: string | Date): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  
  return dateObj.toDateString() === today.toDateString();
};

export const isYesterday = (date: string | Date): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  return dateObj.toDateString() === yesterday.toDateString();
};

const getPluralForm = (count: number, one: string, few: string, many: string): string => {
  if (count % 10 === 1 && count % 100 !== 11) {
    return one;
  }
  
  if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) {
    return few;
  }
  
  return many;
};
```

### Утилиты для работы с массивами

```typescript
// utils/array.ts
export const groupBy = <T, K extends string | number>(
  array: T[],
  key: (item: T) => K
): Record<K, T[]> => {
  return array.reduce((groups, item) => {
    const groupKey = key(item);
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(item);
    return groups;
  }, {} as Record<K, T[]>);
};

export const sortBy = <T>(
  array: T[],
  key: keyof T | ((item: T) => any),
  direction: 'asc' | 'desc' = 'asc'
): T[] => {
  const sorted = [...array].sort((a, b) => {
    const aValue = typeof key === 'function' ? key(a) : a[key];
    const bValue = typeof key === 'function' ? key(b) : b[key];
    
    if (aValue < bValue) return direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return direction === 'asc' ? 1 : -1;
    return 0;
  });
  
  return sorted;
};

export const uniqueBy = <T, K>(array: T[], key: (item: T) => K): T[] => {
  const seen = new Set<K>();
  return array.filter(item => {
    const keyValue = key(item);
    if (seen.has(keyValue)) {
      return false;
    }
    seen.add(keyValue);
    return true;
  });
};

export const chunk = <T>(array: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};
```

## 🎨 Создание HOC (Higher-Order Components)

### HOC для логирования

```typescript
// hocs/withLogging.tsx
import React, { ComponentType } from 'react';

interface WithLoggingProps {
  componentName?: string;
}

export const withLogging = <P extends object>(
  WrappedComponent: ComponentType<P>,
  options: WithLoggingProps = {}
) => {
  const { componentName = WrappedComponent.displayName || WrappedComponent.name } = options;
  
  const WithLoggingComponent = (props: P) => {
    React.useEffect(() => {
      console.log(`[${componentName}] Компонент смонтирован`);
      
      return () => {
        console.log(`[${componentName}] Компонент размонтирован`);
      };
    }, []);
    
    React.useEffect(() => {
      console.log(`[${componentName}] Пропсы изменились:`, props);
    });
    
    return <WrappedComponent {...props} />;
  };
  
  WithLoggingComponent.displayName = `withLogging(${componentName})`;
  
  return WithLoggingComponent;
};

// Использование
const LoggedUserCard = withLogging(UserCard, { componentName: 'UserCard' });
```

### HOC для обработки ошибок

```typescript
// hocs/withErrorBoundary.tsx
import React, { Component, ComponentType, ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface WithErrorBoundaryProps {
  fallback?: ReactNode | ((error: Error) => ReactNode);
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export const withErrorBoundary = <P extends object>(
  WrappedComponent: ComponentType<P>,
  options: WithErrorBoundaryProps = {}
) => {
  const { fallback, onError } = options;
  
  class ErrorBoundary extends Component<P & { children?: ReactNode }, ErrorBoundaryState> {
    constructor(props: P & { children?: ReactNode }) {
      super(props);
      this.state = { hasError: false };
    }
    
    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
      return { hasError: true, error };
    }
    
    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
      console.error('Ошибка в компоненте:', error, errorInfo);
      onError?.(error, errorInfo);
    }
    
    render() {
      if (this.state.hasError) {
        if (typeof fallback === 'function') {
          return fallback(this.state.error!);
        }
        
        if (fallback) {
          return fallback;
        }
        
        return (
          <div className="error-boundary">
            <h2>Что-то пошло не так</h2>
            <p>Произошла ошибка при загрузке компонента</p>
            <button onClick={() => this.setState({ hasError: false })}>
              Попробовать снова
            </button>
          </div>
        );
      }
      
      return <WrappedComponent {...this.props} />;
    }
  }
  
  ErrorBoundary.displayName = `withErrorBoundary(${WrappedComponent.displayName || WrappedComponent.name})`;
  
  return ErrorBoundary;
};

// Использование
const SafeUserCard = withErrorBoundary(UserCard, {
  fallback: (error) => (
    <div className="error-fallback">
      <p>Ошибка загрузки карточки пользователя: {error.message}</p>
    </div>
  ),
  onError: (error) => {
    // Отправляем ошибку в систему мониторинга
    console.error('Ошибка в UserCard:', error);
  }
});
```

## 📋 Чек-лист для создания модульного кода

- [ ] Компонент решает только одну задачу
- [ ] Пропсы четко типизированы
- [ ] Компонент легко тестировать
- [ ] Логика вынесена в хуки
- [ ] Утилиты переиспользуются
- [ ] HOC применяются обоснованно
- [ ] Код документирован
- [ ] Есть примеры использования

## 🚀 Следующие шаги

В следующих уроках мы изучим:
- [Управление состоянием](./state-management.md)
- [Практические примеры](../03-examples/README.md)
- [Домашние задания](../04-homework/README.md)

---

*Модульность — это искусство создания переиспользуемых блоков!*
