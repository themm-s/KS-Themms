import { createContext, useContext, useReducer, useCallback } from 'react';

// Начальное состояние
const initialState = {
  users: [],
  loading: false,
  error: null
};

// Типы действий
const ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_USERS: 'SET_USERS',
  ADD_USER: 'ADD_USER',
  DELETE_USER: 'DELETE_USER',
  UPDATE_USER: 'UPDATE_USER'
};

// Редьюсер для управления состоянием
function userReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };

    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };

    case ACTIONS.SET_USERS:
      return { ...state, users: action.payload, loading: false, error: null };

    case ACTIONS.ADD_USER:
      return {
        ...state,
        users: [...state.users, action.payload],
        loading: false,
        error: null
      };

    case ACTIONS.DELETE_USER:
      return {
        ...state,
        users: state.users.filter(user => user.id !== action.payload),
        loading: false,
        error: null
      };

    case ACTIONS.UPDATE_USER:
      return {
        ...state,
        users: state.users.map(user =>
          user.id === action.payload.id ? action.payload : user
        ),
        loading: false,
        error: null
      };

    default:
      return state;
  }
}

// Создание контекста
const UserContext = createContext();

// Провайдер контекста
export function UserProvider({ children }) {
  const [state, dispatch] = useReducer(userReducer, initialState);

  // Действия для работы с пользователями
  const setLoading = useCallback((loading) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: loading });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: ACTIONS.SET_ERROR, payload: error });
  }, []);

  const setUsers = useCallback((users) => {
    dispatch({ type: ACTIONS.SET_USERS, payload: users });
  }, []);

  const addUser = useCallback(async (userData) => {
    try {
      setLoading(true);

      // Имитация API запроса
      await new Promise(resolve => setTimeout(resolve, 500));

      const newUser = {
        ...userData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      };

      dispatch({ type: ACTIONS.ADD_USER, payload: newUser });

      // Сохранение в localStorage
      const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
      localStorage.setItem('users', JSON.stringify([...existingUsers, newUser]));

      return newUser;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  }, [setLoading, setError]);

  const deleteUser = useCallback(async (userId) => {
    try {
      setLoading(true);

      // Имитация API запроса
      await new Promise(resolve => setTimeout(resolve, 300));

      dispatch({ type: ACTIONS.DELETE_USER, payload: userId });

      // Обновление localStorage
      const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
      const updatedUsers = existingUsers.filter(user => user.id !== userId);
      localStorage.setItem('users', JSON.stringify(updatedUsers));

      return true;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  }, [setLoading, setError]);

  const updateUser = useCallback(async (userId, userData) => {
    try {
      setLoading(true);

      // Имитация API запроса
      await new Promise(resolve => setTimeout(resolve, 500));

      const updatedUser = { ...userData, id: userId };
      dispatch({ type: ACTIONS.UPDATE_USER, payload: updatedUser });

      // Обновление localStorage
      const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
      const updatedUsers = existingUsers.map(user =>
        user.id === userId ? updatedUser : user
      );
      localStorage.setItem('users', JSON.stringify(updatedUsers));

      return updatedUser;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  }, [setLoading, setError]);

  // Загрузка пользователей из localStorage при инициализации
  const loadUsers = useCallback(() => {
    try {
      console.log('React: loadUsers called')
      const savedUsers = localStorage.getItem('users')
      if (savedUsers) {
        const users = JSON.parse(savedUsers)
        console.log('React: Loaded users from localStorage:', users)
        setUsers(users)
      } else {
        // Добавляем тестовых пользователей
        const testUsers = [
          { id: '1', name: 'Иван Иванов', email: 'ivan@example.com', role: 'admin', createdAt: new Date().toISOString() },
          { id: '2', name: 'Мария Петрова', email: 'maria@example.com', role: 'user', createdAt: new Date().toISOString() },
          { id: '3', name: 'Алексей Сидоров', email: 'alex@example.com', role: 'user', createdAt: new Date().toISOString() }
        ]
        console.log('React: Created test users:', testUsers)
        setUsers(testUsers)
        localStorage.setItem('users', JSON.stringify(testUsers))
      }
    } catch (error) {
      console.error('React: Error loading users:', error)
      setError('Ошибка при загрузке пользователей: ' + error.message)
    }
  }, [setUsers, setError])

  // Поиск и фильтрация пользователей
  const searchUsers = useCallback((searchTerm, filterRole, sortBy) => {
    let filteredUsers = [...state.users];

    // Фильтрация по поиску
    if (searchTerm) {
      filteredUsers = filteredUsers.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Фильтрация по роли
    if (filterRole && filterRole !== 'all') {
      filteredUsers = filteredUsers.filter(user => user.role === filterRole);
    }

    // Сортировка
    if (sortBy) {
      filteredUsers.sort((a, b) => {
        if (sortBy === 'name' || sortBy === 'email') {
          return a[sortBy].localeCompare(b[sortBy]);
        }
        if (sortBy === 'role') {
          return a.role.localeCompare(b.role);
        }
        if (sortBy === 'createdAt') {
          return new Date(b.createdAt) - new Date(a.createdAt);
        }
        return 0;
      });
    }

    return filteredUsers;
  }, [state.users]);

  // Статистика
  const getStats = useCallback(() => {
    const total = state.users.length;
    const admins = state.users.filter(user => user.role === 'admin').length;
    const regularUsers = state.users.filter(user => user.role === 'user').length;

    return { total, admins, regularUsers };
  }, [state.users]);

  const value = {
    ...state,
    addUser,
    deleteUser,
    updateUser,
    searchUsers,
    getStats,
    loadUsers
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

// Хук для использования контекста
export function useUsers() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers должен использоваться внутри UserProvider');
  }
  return context;
}
