<template>
  <section class="controls-section">
    <h2>Поиск и фильтрация</h2>
    <div class="controls-grid">
      <div class="control-group">
        <label for="search">Поиск:</label>
        <input
          id="search"
          v-model="localSearchTerm"
          type="text"
          placeholder="Поиск по имени или email..."
          @input="handleSearchChange"
        />
      </div>

      <div class="control-group">
        <label for="role-filter">Роль:</label>
        <select
          id="role-filter"
          v-model="localFilterRole"
          @change="handleSearchChange"
        >
          <option value="all">Все роли</option>
          <option value="admin">Админы</option>
          <option value="user">Пользователи</option>
        </select>
      </div>

      <div class="control-group">
        <label for="sort">Сортировка:</label>
        <select
          id="sort"
          v-model="localSortBy"
          @change="handleSearchChange"
        >
          <option value="name">По имени</option>
          <option value="email">По email</option>
          <option value="role">По роли</option>
          <option value="createdAt">По дате создания</option>
        </select>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, watch } from 'vue'

// Props
const props = defineProps({
  searchTerm: String,
  filterRole: String,
  sortBy: String
})

// Emits
const emit = defineEmits(['search'])

// Локальное состояние
const localSearchTerm = ref(props.searchTerm || '')
const localFilterRole = ref(props.filterRole || 'all')
const localSortBy = ref(props.sortBy || 'name')

// Debounce для поиска
let searchTimeout = null

const handleSearchChange = () => {
  // Очищаем предыдущий таймаут
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
  
  // Устанавливаем новый таймаут для debounce
  searchTimeout = setTimeout(() => {
    emit('search', localSearchTerm.value, localFilterRole.value, localSortBy.value)
  }, 300)
}

// Синхронизируем локальное состояние с props
watch(() => props.searchTerm, (newValue) => {
  localSearchTerm.value = newValue || ''
})

watch(() => props.filterRole, (newValue) => {
  localFilterRole.value = newValue || 'all'
})

watch(() => props.sortBy, (newValue) => {
  localSortBy.value = newValue || 'name'
})
</script>

<style scoped>
/* Контролы поиска и фильтрации */
.controls-section {
  background: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 15px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.controls-section h2 {
  margin-bottom: 25px;
  color: #2c3e50;
  font-size: 1.8rem;
}

.controls-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 25px;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.control-group label {
  font-weight: 600;
  color: #2c3e50;
  font-size: 1rem;
}

.control-group input,
.control-group select {
  padding: 15px;
  border: 2px solid #e1e8ed;
  border-radius: 10px;
  font-size: 16px;
  transition: all 0.3s ease;
  background: white;
}

.control-group input:focus,
.control-group select:focus {
  outline: none;
  border-color: #42b883;
  box-shadow: 0 0 0 3px rgba(66, 184, 131, 0.1);
}

/* Адаптивность */
@media (max-width: 768px) {
  .controls-grid {
    grid-template-columns: 1fr;
  }
}
</style>
