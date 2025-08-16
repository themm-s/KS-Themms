<template>
  <section class="user-form-section">
    <h2>Добавить пользователя</h2>
    <form @submit.prevent="handleSubmit" class="user-form">
      <div class="form-group">
        <label for="name">Имя:</label>
        <input
          id="name"
          v-model="form.values.name"
          @input="form.handleChange('name', $event.target.value)"
          @blur="form.handleBlur('name')"
          :class="{ 'error': form.touched.name && form.errors.name }"
          type="text"
          placeholder="Введите имя"
          required
        />
        <span v-if="form.touched.name && form.errors.name" class="error-message">
          {{ form.errors.name }}
        </span>
      </div>

      <div class="form-group">
        <label for="email">Email:</label>
        <input
          id="email"
          v-model="form.values.email"
          @input="form.handleChange('email', $event.target.value)"
          @blur="form.handleBlur('email')"
          :class="{ 'error': form.touched.email && form.errors.email }"
          type="email"
          placeholder="Введите email"
          required
        />
        <span v-if="form.touched.email && form.errors.email" class="error-message">
          {{ form.errors.email }}
        </span>
      </div>

      <div class="form-group">
        <label for="role">Роль:</label>
        <select
          id="role"
          v-model="form.values.role"
          @change="form.handleChange('role', $event.target.value)"
        >
          <option value="user">Пользователь</option>
          <option value="admin">Админ</option>
        </select>
      </div>

      <button 
        type="submit" 
        class="btn btn-primary"
        :disabled="form.isSubmitting.value"
      >
        {{ form.isSubmitting.value ? 'Сохранение...' : 'Добавить' }}
      </button>
    </form>
  </section>
</template>

<script setup>
import { inject } from 'vue'
import { useForm } from '../composables/useForm'

// Получаем методы для работы с пользователями
const { addUser } = inject('users')

// Схема валидации
const userValidationSchema = {
  name: (value) => {
    if (!value) return 'Имя обязательно'
    if (value.length < 2) return 'Имя должно содержать минимум 2 символа'
    return null
  },
  email: (value) => {
    if (!value) return 'Email обязателен'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Некорректный email'
    return null
  }
}

// Используем композабл для управления формой
const form = useForm(
  { name: '', email: '', role: 'user' },
  userValidationSchema
)

// Обработка отправки формы
const handleSubmit = async () => {
  try {
    // Проверяем, что форма не в состоянии отправки
    if (form.isSubmitting.value) {
      return
    }
    
    await form.handleSubmit(async (formData) => {
      await addUser(formData)
      // form.reset() вызывается автоматически в useForm после успешной отправки
    })
  } catch (error) {
    console.error('Error adding user:', error)
    // Показываем ошибку пользователю
    alert('Ошибка при добавлении пользователя: ' + error.message)
  }
}
</script>

<style scoped>
/* Форма пользователя */
.user-form-section {
  background: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 15px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.user-form-section h2 {
  margin-bottom: 25px;
  color: #2c3e50;
  font-size: 1.8rem;
}

.user-form {
  display: grid;
  gap: 20px;
  max-width: 500px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 600;
  color: #2c3e50;
  font-size: 1rem;
}

.form-group input,
.form-group select {
  padding: 15px;
  border: 2px solid #e1e8ed;
  border-radius: 10px;
  font-size: 16px;
  transition: all 0.3s ease;
  background: white;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #42b883;
  box-shadow: 0 0 0 3px rgba(66, 184, 131, 0.1);
}

.form-group input.error {
  border-color: #e74c3c;
}

.error-message {
  color: #e74c3c;
  font-size: 0.9rem;
  font-weight: 500;
}

/* Кнопки */
.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
  text-align: center;
}

.btn-primary {
  background: #42b883;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #3aa876;
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(66, 184, 131, 0.3);
}

.btn-primary:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
  transform: none;
}
</style>
