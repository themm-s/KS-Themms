<template>
  <section class="stats-section">
    <h2>Статистика</h2>
    <div v-if="!stats || stats.total === 0" class="loading-stats">
      <p>Загрузка данных...</p>
    </div>
    <div v-else class="stats">
      <div class="stat-item">
        <span class="stat-label">Всего пользователей:</span>
        <span class="stat-value">{{ stats.total || 0 }}</span>
      </div>
      
      <div class="stat-item">
        <span class="stat-label">Админов:</span>
        <span class="stat-value admin">{{ stats.admins || 0 }}</span>
      </div>
      
      <div class="stat-item">
        <span class="stat-label">Обычных пользователей:</span>
        <span class="stat-value user">{{ stats.regularUsers || 0 }}</span>
      </div>
      
      <div class="stat-item">
        <span class="stat-label">Процент админов:</span>
        <span class="stat-value percentage">
          {{ (stats.total > 0 && stats.admins > 0) ? Math.round((stats.admins / stats.total) * 100) : 0 }}%
        </span>
      </div>
    </div>
  </section>
</template>

<script setup>
import { inject, computed } from 'vue'

// Получаем данные о пользователях
const users = inject('users')

// Создаем computed для статистики с правильным доступом к computed свойствам
const stats = computed(() => {
  
  if (!users || !users.stats) {
    return { total: 0, admins: 0, regularUsers: 0 }
  }
  
  // В Vue 3, когда stats это computed, нужно использовать .value
  const statsValue = users.stats.value
  
  return {
    total: statsValue.total || 0,
    admins: statsValue.admins || 0,
    regularUsers: statsValue.regularUsers || 0
  }
})

</script>

<style scoped>
/* Статистика */
.stats-section {
  background: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 15px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.stats-section h2 {
  margin-bottom: 25px;
  color: #2c3e50;
  font-size: 1.8rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 25px;
}

.stat-item {
  text-align: center;
  padding: 25px;
  background: #f8f9fa;
  border-radius: 12px;
  border: 2px solid #e1e8ed;
  transition: all 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.stat-label {
  display: block;
  font-weight: 600;
  color: #7f8c8d;
  margin-bottom: 15px;
  font-size: 1rem;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
  color: #42b883;
}

.stat-value.admin {
  color: #e74c3c;
}

.stat-value.user {
  color: #3498db;
}

.stat-value.percentage {
  color: #27ae60;
}

/* Адаптивность */
@media (max-width: 768px) {
  .stats {
    grid-template-columns: 1fr;
  }
}

.loading-stats {
  text-align: center;
  padding: 40px;
  color: #7f8c8d;
  font-size: 1.1rem;
}

.loading-stats p {
  margin: 0;
}
</style>
