# 🟢 Vue 3 Composition API примеры архитектуры

## 1. Композиция и разделение ответственности

### ❌ Плохо: Один большой компонент
```vue
<template>
  <div class="user-dashboard">
    <h1>Управление пользователями</h1>
    
    <!-- Поиск и фильтры -->
    <div class="controls">
      <input
        v-model="searchTerm"
        type="text"
        placeholder="Поиск по имени..."
      />
      <select v-model="filterByRole">
        <option value="all">Все роли</option>
        <option value="admin">Админ</option>
        <option value="user">Пользователь</option>
      </select>
      <select v-model="sortBy">
        <option value="name">По имени</option>
        <option value="email">По email</option>
        <option value="role">По роли</option>
      </select>
    </div>

    <!-- Список пользователей -->
    <div v-if="loading" class="loading">Загрузка...</div>
    <div v-else-if="error" class="error">Ошибка: {{ error }}</div>
    <div v-else class="user-list">
      <div
        v-for="user in filteredUsers"
        :key="user.id"
        class="user-card"
      >
        <h3>{{ user.name }}</h3>
        <p>{{ user.email }}</p>
        <span :class="['role', user.role]">{{ user.role }}</span>
        <button @click="deleteUser(user.id)">Удалить</button>
      </div>
    </div>

    <!-- Статистика -->
    <div class="stats">
      <p>Всего пользователей: {{ users.length }}</p>
      <p>Админов: {{ adminCount }}</p>
      <p>Обычных пользователей: {{ userCount }}</p>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'

export default {
  name: 'UserDashboard',
  setup() {
    const users = ref([])
    const loading = ref(false)
    const error = ref(null)
    const searchTerm = ref('')
    const sortBy = ref('name')
    const filterByRole = ref('all')

    const fetchUsers = async () => {
      loading.value = true
      try {
        const response = await fetch('/api/users')
        const data = await response.json()
        users.value = data
      } catch (err) {
        error.value = err.message
      } finally {
        loading.value = false
      }
    }

    const deleteUser = async (userId) => {
      try {
        await fetch(`/api/users/${userId}`, { method: 'DELETE' })
        users.value = users.value.filter(user => user.id !== userId)
      } catch (err) {
        error.value = err.message
      }
    }

    const filteredUsers = computed(() => {
      return users.value
        .filter(user => 
          user.name.toLowerCase().includes(searchTerm.value.toLowerCase()) &&
          (filterByRole.value === 'all' || user.role === filterByRole.value)
        )
        .sort((a, b) => a[sortBy.value].localeCompare(b[sortBy.value]))
    })

    const adminCount = computed(() => 
      users.value.filter(u => u.role === 'admin').length
    )

    const userCount = computed(() => 
      users.value.filter(u => u.role === 'user').length
    )

    onMounted(() => {
      fetchUsers()
    })

    return {
      users,
      loading,
      error,
      searchTerm,
      sortBy,
      filterByRole,
      filteredUsers,
      adminCount,
      userCount,
      deleteUser
    }
  }
}
</script>
```

### ✅ Хорошо: Разделение на композаблы и компоненты
```vue
<!-- Главный компонент - только координация -->
<template>
  <div class="user-dashboard">
    <h1>Управление пользователями</h1>
    <UserControls />
    <UserList />
    <UserStats />
  </div>
</template>

<script>
import { provide } from 'vue'
import { useUsers } from '@/composables/useUsers'
import UserControls from './UserControls.vue'
import UserList from './UserList.vue'
import UserStats from './UserStats.vue'

export default {
  name: 'UserDashboard',
  components: {
    UserControls,
    UserList,
    UserStats
  },
  setup() {
    const userState = useUsers()
    
    // Предоставляем состояние всем дочерним компонентам
    provide('users', userState)
    
    return {}
  }
}
</script>
```

```vue
<!-- Компонент управления поиском и фильтрами -->
<template>
  <div class="controls">
    <input
      v-model="searchTerm"
      type="text"
      placeholder="Поиск по имени..."
    />
    <select v-model="filterByRole">
      <option value="all">Все роли</option>
      <option value="admin">Админ</option>
      <option value="user">Пользователь</option>
    </select>
    <select v-model="sortBy">
      <option value="name">По имени</option>
      <option value="email">По email</option>
      <option value="role">По роли</option>
    </select>
  </div>
</template>

<script>
import { ref, provide } from 'vue'

export default {
  name: 'UserControls',
  setup() {
    const searchTerm = ref('')
    const filterByRole = ref('all')
    const sortBy = ref('name')

    // Предоставляем фильтры дочерним компонентам
    provide('filters', {
      searchTerm,
      filterByRole,
      sortBy
    })

    return {
      searchTerm,
      filterByRole,
      sortBy
    }
  }
}
</script>
```

```vue
<!-- Компонент списка пользователей -->
<template>
  <div class="user-list">
    <LoadingSpinner v-if="loading" />
    <ErrorMessage v-else-if="error" :error="error" />
    <div v-else>
      <UserCard
        v-for="user in filteredUsers"
        :key="user.id"
        :user="user"
        @delete="deleteUser"
      />
    </div>
  </div>
</template>

<script>
import { computed, inject } from 'vue'
import { useFilters } from '@/composables/useFilters'
import UserCard from './UserCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'

export default {
  name: 'UserList',
  components: {
    UserCard,
    LoadingSpinner,
    ErrorMessage
  },
  setup() {
    const { users, loading, error, deleteUser } = inject('users')
    const { searchTerm, filterByRole, sortBy } = inject('filters')

    const filteredUsers = computed(() => {
      return users.value
        .filter(user => 
          user.name.toLowerCase().includes(searchTerm.value.toLowerCase()) &&
          (filterByRole.value === 'all' || user.role === filterByRole.value)
        )
        .sort((a, b) => a[sortBy.value].localeCompare(b[sortBy.value]))
    })

    return {
      users,
      loading,
      error,
      filteredUsers,
      deleteUser
    }
  }
}
</script>
```

```vue
<!-- Компонент карточки пользователя -->
<template>
  <div class="user-card">
    <h3>{{ user.name }}</h3>
    <p>{{ user.email }}</p>
    <span :class="['role', user.role]">{{ user.role }}</span>
    <button @click="$emit('delete', user.id)">Удалить</button>
  </div>
</template>

<script>
export default {
  name: 'UserCard',
  props: {
    user: {
      type: Object,
      required: true
    }
  },
  emits: ['delete']
}
</script>
```

```vue
<!-- Компонент статистики -->
<template>
  <div class="stats">
    <p>Всего пользователей: {{ stats.total }}</p>
    <p>Админов: {{ stats.admins }}</p>
    <p>Обычных пользователей: {{ stats.regularUsers }}</p>
  </div>
</template>

<script>
import { computed, inject } from 'vue'

export default {
  name: 'UserStats',
  setup() {
    const { users } = inject('users')
    
    const stats = computed(() => ({
      total: users.value.length,
      admins: users.value.filter(u => u.role === 'admin').length,
      regularUsers: users.value.filter(u => u.role === 'user').length
    }))

    return { stats }
  }
}
</script>
```

## 2. Композаблы для переиспользования логики

### ❌ Плохо: Дублирование логики в компонентах
```vue
<script>
// В UserList.vue
export default {
  setup() {
    const users = ref([])
    const loading = ref(false)
    const error = ref(null)

    const fetchUsers = async () => {
      loading.value = true
      try {
        const response = await fetch('/api/users')
        const data = await response.json()
        users.value = data
      } catch (err) {
        error.value = err.message
      } finally {
        loading.value = false
      }
    }

    onMounted(() => {
      fetchUsers()
    })

    return { users, loading, error, fetchUsers }
  }
}
</script>
```

```vue
<script>
// В ProductList.vue - дублирование логики!
export default {
  setup() {
    const products = ref([])
    const loading = ref(false)
    const error = ref(null)

    const fetchProducts = async () => {
      loading.value = true
      try {
        const response = await fetch('/api/products')
        const data = await response.json()
        products.value = data
      } catch (err) {
        error.value = err.message
      } finally {
        loading.value = false
      }
    }

    onMounted(() => {
      fetchProducts()
    })

    return { products, loading, error, fetchProducts }
  }
}
</script>
```

### ✅ Хорошо: Композаблы для API и форм
```javascript
// composables/useApi.js
import { ref, computed } from 'vue'

export function useApi(endpoint, options = {}) {
  const data = ref(null)
  const loading = ref(false)
  const error = ref(null)

  const fetchData = async () => {
    loading.value = true
    error.value = null
    
    try {
      const response = await fetch(endpoint, options)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const result = await response.json()
      data.value = result
      return result
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  const mutate = async (newData) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData)
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const result = await response.json()
      data.value = result
      return result
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  const update = async (id, updateData) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await fetch(`${endpoint}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const result = await response.json()
      data.value = result
      return result
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  const remove = async (id) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await fetch(`${endpoint}/${id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      // Обновляем локальные данные
      if (data.value && Array.isArray(data.value)) {
        data.value = data.value.filter(item => item.id !== id)
      }
      
      return true
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    data,
    loading,
    error,
    fetchData,
    mutate,
    update,
    remove
  }
}
```

```javascript
// composables/useForm.js
import { ref, computed } from 'vue'

export function useForm(initialValues = {}, validationSchema = null) {
  const values = ref({ ...initialValues })
  const errors = ref({})
  const touched = ref({})
  const isSubmitting = ref(false)

  const isValid = computed(() => {
    return Object.keys(errors.value).length === 0 || 
           Object.values(errors.value).every(error => !error)
  })

  const handleChange = (name, value) => {
    values.value[name] = value
    
    // Валидация при изменении
    if (validationSchema && touched.value[name]) {
      validateField(name)
    }
  }

  const handleBlur = (name) => {
    touched.value[name] = true
    
    // Валидация при потере фокуса
    if (validationSchema) {
      validateField(name)
    }
  }

  const validateField = (name) => {
    if (!validationSchema) return
    
    try {
      validationSchema.validateSyncAt(name, values.value)
      errors.value[name] = ''
    } catch (err) {
      errors.value[name] = err.message
    }
  }

  const validateForm = async () => {
    if (!validationSchema) return true
    
    try {
      await validationSchema.validate(values.value, { abortEarly: false })
      errors.value = {}
      return true
    } catch (err) {
      const validationErrors = {}
      err.inner.forEach(error => {
        validationErrors[error.path] = error.message
      })
      errors.value = validationErrors
      return false
    }
  }

  const handleSubmit = async (onSubmit) => {
    isSubmitting.value = true
    
    try {
      const isValid = await validateForm()
      if (isValid) {
        await onSubmit(values.value)
      }
    } catch (err) {
      console.error('Form submission error:', err)
    } finally {
      isSubmitting.value = false
    }
  }

  const reset = () => {
    values.value = { ...initialValues }
    errors.value = {}
    touched.value = {}
    isSubmitting.value = false
  }

  const setFieldValue = (name, value) => {
    values.value[name] = value
  }

  const setFieldError = (name, error) => {
    errors.value[name] = error
  }

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isValid,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setFieldValue,
    setFieldError,
    validateField,
    validateForm
  }
}
```

```javascript
// composables/useUsers.js
import { ref, computed } from 'vue'
import { useApi } from './useApi'

export function useUsers() {
  const { data: users, loading, error, fetchData, mutate, update, remove } = useApi('/api/users')

  const adminUsers = computed(() => 
    users.value?.filter(user => user.role === 'admin') || []
  )

  const regularUsers = computed(() => 
    users.value?.filter(user => user.role === 'user') || []
  )

  const userCount = computed(() => users.value?.length || 0)
  const adminCount = computed(() => adminUsers.value.length)
  const regularUserCount = computed(() => regularUsers.value.length)

  const addUser = async (userData) => {
    return await mutate(userData)
  }

  const updateUser = async (userId, userData) => {
    return await update(userId, userData)
  }

  const deleteUser = async (userId) => {
    return await remove(userId)
  }

  const getUserById = (userId) => {
    return users.value?.find(user => user.id === userId)
  }

  const searchUsers = (query) => {
    if (!query) return users.value
    
    return users.value?.filter(user => 
      user.name.toLowerCase().includes(query.toLowerCase()) ||
      user.email.toLowerCase().includes(query.toLowerCase())
    ) || []
  }

  return {
    users,
    loading,
    error,
    adminUsers,
    regularUsers,
    userCount,
    adminCount,
    regularUserCount,
    fetchData,
    addUser,
    updateUser,
    deleteUser,
    getUserById,
    searchUsers
  }
}
```

## 3. Использование композаблов в компонентах

```vue
<template>
  <div class="user-management">
    <UserForm @submit="handleUserSubmit" />
    <UserList />
  </div>
</template>

<script>
import { inject } from 'vue'
import { useForm } from '@/composables/useForm'
import UserForm from './UserForm.vue'
import UserList from './UserList.vue'

export default {
  name: 'UserManagement',
  components: {
    UserForm,
    UserList
  },
  setup() {
    const { addUser } = inject('users')
    
    const handleUserSubmit = async (userData) => {
      await addUser(userData)
    }

    return {
      handleUserSubmit
    }
  }
}
</script>
```

```vue
<template>
  <form @submit.prevent="handleSubmit(onSubmit)">
    <div class="form-group">
      <label for="name">Имя</label>
      <input
        id="name"
        v-model="values.name"
        @input="handleChange('name', $event.target.value)"
        @blur="handleBlur('name')"
        type="text"
        placeholder="Введите имя"
        :class="{ 'error': touched.name && errors.name }"
      />
      <span v-if="touched.name && errors.name" class="error-message">
        {{ errors.name }}
      </span>
    </div>

    <div class="form-group">
      <label for="email">Email</label>
      <input
        id="email"
        v-model="values.email"
        @input="handleChange('email', $event.target.value)"
        @blur="handleBlur('email')"
        type="email"
        placeholder="Введите email"
        :class="{ 'error': touched.email && errors.email }"
      />
      <span v-if="touched.email && errors.email" class="error-message">
        {{ errors.email }}
      </span>
    </div>

    <div class="form-group">
      <label for="role">Роль</label>
      <select
        id="role"
        v-model="values.role"
        @change="handleChange('role', $event.target.value)"
      >
        <option value="user">Пользователь</option>
        <option value="admin">Админ</option>
      </select>
    </div>

    <button type="submit" :disabled="isSubmitting || !isValid">
      {{ isSubmitting ? 'Сохранение...' : 'Сохранить' }}
    </button>
  </form>
</template>

<script>
import { useForm } from '@/composables/useForm'

export default {
  name: 'UserForm',
  emits: ['submit'],
  setup(props, { emit }) {
    const { values, errors, touched, isSubmitting, isValid, handleChange, handleBlur, handleSubmit } = useForm(
      { name: '', email: '', role: 'user' }
    )

    const onSubmit = (formData) => {
      emit('submit', formData)
    }

    return {
      values,
      errors,
      touched,
      isSubmitting,
      isValid,
      handleChange,
      handleBlur,
      handleSubmit,
      onSubmit
    }
  }
}
</script>
```

## 🎯 Ключевые выводы

1. **Композаблы** позволяют переиспользовать логику между компонентами
2. **Разделение компонентов** по ответственности делает код понятнее
3. **Provide/Inject** помогает избежать prop drilling
4. **Реактивность Vue 3** автоматически обновляет UI при изменении данных
5. **Composition API** делает код более читаемым и тестируемым
