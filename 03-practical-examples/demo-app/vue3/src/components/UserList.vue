<template>
  <section class="users-section">
    <h2>Список пользователей ({{ usersCount }})</h2>
    
    <LoadingSpinner v-if="users.loading.value" />
    
    <ErrorMessage v-else-if="users.error.value" :error="users.error" />
    
    <div v-else-if="filteredUsers.length === 0" class="empty-state">
      <p>Пользователи не найдены</p>
      <p v-if="searchTerm || filterRole !== 'all'">
        Попробуйте изменить параметры поиска
      </p>
      <p v-else>
        Добавьте первого пользователя
      </p>
    </div>
    
    <div v-else class="user-list">
      <UserCard
        v-for="user in filteredUsers"
        :key="user.id"
        :user="user"
      />
    </div>
  </section>
</template>

<script setup>
import { computed, inject } from 'vue'
import UserCard from './UserCard.vue'
import LoadingSpinner from './LoadingSpinner.vue'
import ErrorMessage from './ErrorMessage.vue'

// Props
const props = defineProps({
  searchTerm: String,
  filterRole: String,
  sortBy: String
})

// Получаем данные о пользователях
const users = inject('users')

// Мемоизированная фильтрация и сортировка пользователей
const filteredUsers = computed(() => {
  const usersArray = users.userList
  
  if (!usersArray || usersArray.length === 0) {
    return []
  }
  
  return users.searchUsers(props.searchTerm, props.filterRole, props.sortBy)
})

// Добавляем computed для отображения количества пользователей
const usersCount = computed(() => {
  const usersArray = users.userList.value;
  return usersArray ? usersArray.length : 0
})
</script>

<style scoped>
/* Список пользователей */
.users-section {
  background: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 15px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.users-section h2 {
  margin-bottom: 25px;
  color: #2c3e50;
  font-size: 1.8rem;
}

.user-list {
  display: grid;
  gap: 20px;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #7f8c8d;
}

.empty-state p {
  margin-bottom: 10px;
  font-size: 1.1rem;
}
</style>
