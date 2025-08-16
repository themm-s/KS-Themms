<template>
  <div class="app">
    <header class="app-header">
      <h1>🏗️ Vue 3 Архитектура на практике</h1>
      <p>Демонстрация принципов SOLID, паттернов проектирования и модульной архитектуры</p>
    </header>

    <nav class="app-nav">
      <button 
        :class="['nav-btn', { active: activeTab === 'users' }]"
        @click="activeTab = 'users'"
      >
        👥 Управление пользователями
      </button>
      <button 
        :class="['nav-btn', { active: activeTab === 'patterns' }]"
        @click="activeTab = 'patterns'"
      >
        🎯 Паттерны проектирования
      </button>
    </nav>

    <main class="app-main">
      <UserProvider>
        <UserDashboard v-if="activeTab === 'users'" />
        <PatternDemo v-else-if="activeTab === 'patterns'" />
      </UserProvider>
    </main>

    <footer class="app-footer">
      <p>Демонстрация архитектурных принципов фронтенд-разработки на Vue 3</p>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import UserProvider from './components/UserProvider.vue'
import UserDashboard from './components/UserDashboard.vue'
import PatternDemo from './components/PatternDemo.vue'

const activeTab = ref('users')
</script>

<style scoped>
/* Основные стили приложения */
.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #42b883 0%, #35495e 100%);
  color: #333;
}

/* Заголовок */
.app-header {
  text-align: center;
  padding: 40px 20px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  margin-bottom: 30px;
}

.app-header h1 {
  font-size: 2.5rem;
  margin-bottom: 15px;
  background: linear-gradient(135deg, #42b883, #35495e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.app-header p {
  font-size: 1.2rem;
  color: #666;
  max-width: 600px;
  margin: 0 auto;
}

/* Навигация */
.app-nav {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 30px;
  padding: 0 20px;
}

.nav-btn {
  padding: 15px 30px;
  border: none;
  border-radius: 25px;
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 1);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.nav-btn.active {
  background: #42b883;
  color: white;
  box-shadow: 0 4px 15px rgba(66, 184, 131, 0.4);
}

/* Основной контент */
.app-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Футер */
.app-footer {
  text-align: center;
  padding: 30px;
  margin-top: 50px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  color: #666;
}

/* Адаптивность */
@media (max-width: 768px) {
  .app-header h1 {
    font-size: 2rem;
  }
  
  .app-nav {
    flex-direction: column;
    align-items: center;
  }
}
</style>
