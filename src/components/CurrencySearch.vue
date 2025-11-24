// Компонент поиска и фильтрации валют
<template>
  <div class="currency-search">
    <div class="search-container">
      <input
        type="text"
        v-model="searchQuery"
        placeholder="Поиск валюты (USD, EUR, рубль...)"
        class="search-input"
        @input="handleSearch"
      />
      <span class="search-icon">🔍</span>
    </div>

    <div class="search-filters">
      <label class="filter-checkbox">
        <input type="checkbox" v-model="showPopularOnly" @change="handleFilterChange" />
        <span class="checkmark"></span>
        Только популярные
      </label>
    </div>
  </div>
</template>

<script setup>
import { ref, defineEmits } from 'vue'

const emit = defineEmits(['search-change', 'filter-change'])

const searchQuery = ref('')
const showPopularOnly = ref(false)

const handleSearch = () => {
  emit('search-change', searchQuery.value.toLowerCase())
}

const handleFilterChange = () => {
  emit('filter-change', {
    popularOnly: showPopularOnly.value,
  })
}
</script>

<style scoped>
.currency-search {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.search-container {
  position: relative;
  margin-bottom: 15px;
}

.search-input {
  width: 100%;
  padding: 12px 45px 12px 16px;
  border: 2px solid #bdc3c7;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.search-icon {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #7f8c8d;
}

.search-filters {
  display: flex;
  align-items: center;
}

.filter-checkbox {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
  color: #2c3e50;
}

.filter-checkbox input {
  display: none;
}

.checkmark {
  width: 18px;
  height: 18px;
  border: 2px solid #bdc3c7;
  border-radius: 4px;
  margin-right: 8px;
  position: relative;
  transition: all 0.3s;
}

.filter-checkbox input:checked + .checkmark {
  background: #3498db;
  border-color: #3498db;
}

.filter-checkbox input:checked + .checkmark::after {
  content: '✓';
  position: absolute;
  color: white;
  font-size: 12px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
</style>
