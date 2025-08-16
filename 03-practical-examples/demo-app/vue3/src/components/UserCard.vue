<template>
  <div class="user-card">
    <div class="user-info">
      <div class="user-header">
        <h3 class="user-name">{{ user.name }}</h3>
        <span :class="['user-role', `role-${user.role}`]">
          {{ user.role === 'admin' ? '👑 Админ' : '👤 Пользователь' }}
        </span>
      </div>
      
      <div class="user-details">
        <p class="user-email">
          <span class="label">Email:</span>
          <a :href="`mailto:${user.email}`">{{ user.email }}</a>
        </p>
        <p class="user-created">
          <span class="label">Создан:</span>
          {{ formatDate(user.createdAt) }}
        </p>
      </div>
    </div>
    
    <div class="user-actions">
      <button 
        @click="handleDelete" 
        class="btn btn-danger"
        :disabled="isDeleting"
      >
        {{ isDeleting ? 'Удаление...' : '🗑️ Удалить' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, inject } from 'vue'

// Props
const props = defineProps({
  user: {
    type: Object,
    required: true
  }
})

// Получаем методы для работы с пользователями
const { deleteUser } = inject('users')

// Локальное состояние
const isDeleting = ref(false)

// Форматирование даты
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Обработка удаления пользователя
const handleDelete = async () => {
  if (confirm(`Вы уверены, что хотите удалить пользователя "${props.user.name}"?`)) {
    try {
      isDeleting.value = true
      await deleteUser(props.user.id)
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Ошибка при удалении пользователя: ' + error.message)
    } finally {
      isDeleting.value = false
    }
  }
}
</script>

<style scoped>
/* Карточка пользователя */
.user-card {
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  border: 2px solid #f8f9fa;
  transition: all 0.3s ease;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
}

.user-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  border-color: #42b883;
}

.user-info {
  flex: 1;
}

.user-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.user-name {
  font-size: 1.4rem;
  color: #2c3e50;
  margin: 0;
}

.user-role {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  text-transform: uppercase;
}

.role-admin {
  background: #e74c3c;
  color: white;
}

.role-user {
  background: #3498db;
  color: white;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-details p {
  margin: 0;
  color: #666;
  font-size: 1rem;
}

.user-details .label {
  font-weight: 600;
  color: #2c3e50;
  margin-right: 8px;
}

.user-details a {
  color: #42b883;
  text-decoration: none;
  font-weight: 500;
}

.user-details a:hover {
  text-decoration: underline;
}

.user-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Кнопки */
.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
  text-align: center;
}

.btn-danger {
  background: #e74c3c;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #c0392b;
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(231, 76, 60, 0.3);
}

.btn-danger:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
  transform: none;
}

/* Адаптивность */
@media (max-width: 768px) {
  .user-card {
    flex-direction: column;
    align-items: stretch;
  }
  
  .user-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .user-actions {
    align-items: stretch;
  }
}
</style>
