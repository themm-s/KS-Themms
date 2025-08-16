<template>
  <div class="user-dashboard">
    <UserForm />
    
    <UserControls 
      :search-term="searchTerm"
      :filter-role="filterRole"
      :sort-by="sortBy"
      @search="handleSearch"
    />
    
    <UserList 
      :search-term="searchTerm"
      :filter-role="filterRole"
      :sort-by="sortBy"
    />
    
    <UserStats />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import UserForm from './UserForm.vue'
import UserControls from './UserControls.vue'
import UserList from './UserList.vue'
import UserStats from './UserStats.vue'

// Локальное состояние для поиска и фильтрации
const searchTerm = ref('')
const filterRole = ref('all')
const sortBy = ref('name')

// Обработка поиска и фильтрации
const handleSearch = (term, role, sort) => {
  searchTerm.value = term
  filterRole.value = role
  sortBy.value = sort
}
</script>

<style scoped>
.user-dashboard {
  display: flex;
  flex-direction: column;
  gap: 30px;
}
</style>
