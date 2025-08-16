<template>
  <div class="error-message">
    <div class="error-icon">❌</div>
    <h3>Произошла ошибка</h3>
    <p>{{ error }}</p>
    <button @click="reloadPage" class="btn btn-primary">
      Обновить страницу
    </button>
  </div>
</template>

<script setup>
// Props
const props = defineProps({
  error: {
    type: String,
    required: true
  }
})

// Методы
const reloadPage = () => {
  window.location.reload()
}
</script>

<style scoped>
.error-message {
  text-align: center;
  padding: 60px;
  color: #e74c3c;
  font-size: 1.2rem;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  backdrop-filter: blur(10px);
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 20px;
}

.error-message h3 {
  margin-bottom: 15px;
  color: #e74c3c;
}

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

.btn-primary:hover {
  background: #3aa876;
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(66, 184, 131, 0.3);
}
</style>
