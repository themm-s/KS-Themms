<template>
  <slot />
</template>

<script setup>
import { ref, computed, provide, onMounted } from 'vue'

// Состояние пользователей
const users = ref([])
const loading = ref(false)
const error = ref(null)

// Вычисляемые свойства для статистики
const stats = computed(() => {
  const total = users.value.length
  const admins = users.value.filter(user => user.role === 'admin').length
  const regularUsers = users.value.filter(user => user.role === 'user').length
  
  const result = { total, admins, regularUsers }
  console.log('UserProvider: stats computed:', result)
  return result
})

// Методы для работы с пользователями
const addUser = async (userData) => {
  try {
    loading.value = true
    error.value = null
    
    // Имитация API запроса
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const newUser = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    }
    
    users.value.push(newUser)
    
    // Сохранение в localStorage
    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]')
    localStorage.setItem('users', JSON.stringify([...existingUsers, newUser]))
    
    return newUser
  } catch (err) {
    error.value = err.message
    throw err
  } finally {
    loading.value = false
  }
}

const deleteUser = async (userId) => {
  try {
    loading.value = true
    error.value = null
    
    // Имитация API запроса
    await new Promise(resolve => setTimeout(resolve, 300))
    
    users.value = users.value.filter(user => user.id !== userId)
    
    // Обновление localStorage
    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]')
    const updatedUsers = existingUsers.filter(user => user.id !== userId)
    localStorage.setItem('users', JSON.stringify(updatedUsers))
    
    return true
  } catch (err) {
    error.value = err.message
    throw err
  } finally {
    loading.value = false
  }
}

const updateUser = async (userId, userData) => {
  try {
    loading.value = true
    error.value = null
    
    // Имитация API запроса
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const updatedUser = { ...userData, id: userId }
    users.value = users.value.map(user => 
      user.id === userId ? updatedUser : user
    )
    
    // Обновление localStorage
    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]')
    const updatedUsers = existingUsers.map(user => 
      user.id === userId ? updatedUser : user
    )
    localStorage.setItem('users', JSON.stringify(updatedUsers))
    
    return updatedUser
  } catch (err) {
    error.value = err.message
    throw err
  } finally {
    loading.value = false
  }
}

// Поиск и фильтрация пользователей
const searchUsers = (searchTerm, filterRole, sortBy) => {
  let filteredUsers = [...users.value]

  // Фильтрация по поиску
  if (searchTerm) {
    filteredUsers = filteredUsers.filter(user =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }

  // Фильтрация по роли
  if (filterRole && filterRole !== 'all') {
    filteredUsers = filteredUsers.filter(user => user.role === filterRole)
  }

  // Сортировка
  if (sortBy) {
    filteredUsers.sort((a, b) => {
      if (sortBy === 'name' || sortBy === 'email') {
        return a[sortBy].localeCompare(b[sortBy])
      }
      if (sortBy === 'role') {
        return a.role.localeCompare(b.role)
      }
      if (sortBy === 'createdAt') {
        return new Date(b.createdAt) - new Date(a.createdAt)
      }
      return 0
    })
  }

  return filteredUsers
}

// Загрузка пользователей из localStorage
const loadUsers = () => {
  try {
    loading.value = true
    error.value = null
    
    const savedUsers = localStorage.getItem('users')
    if (savedUsers) {
      const parsedUsers = JSON.parse(savedUsers)
      users.value = parsedUsers
    } else {
      // Добавляем тестовых пользователей
      const testUsers = [
        { id: '1', name: 'Иван Иванов', email: 'ivan@example.com', role: 'admin', createdAt: new Date().toISOString() },
        { id: '2', name: 'Мария Петрова', email: 'maria@example.com', role: 'user', createdAt: new Date().toISOString() },
        { id: '3', name: 'Алексей Сидоров', email: 'alex@example.com', role: 'user', createdAt: new Date().toISOString() }
      ]
      console.log('UserProvider: Created test users:', testUsers)
      users.value = testUsers
      localStorage.setItem('users', JSON.stringify(testUsers))
    }
    console.log('UserProvider: After setting users, stats should be:', stats.value)
  } catch (err) {
    console.error('Ошибка загрузки пользователей:', err)
    error.value = 'Ошибка при загрузке пользователей: ' + err.message
  } finally {
    loading.value = false
  }
}

// Предоставление данных дочерним компонентам
const providedData = {
  userList: computed(() => users.value),
  loading: computed(() => loading.value),
  error: computed(() => error.value),
  stats: computed(() => stats.value),
  addUser,
  deleteUser,
  updateUser,
  searchUsers,
  loadUsers
}

provide('users', providedData)

// Загружаем пользователей при монтировании
onMounted(() => {
  loadUsers()
})
</script>
