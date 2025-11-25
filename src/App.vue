<template>
  <div id="app">
    <header class="app-header">
      <h1>{{ appTitle }}</h1>
      <p>Актуальные курсы валют в реальном времени</p>
      <p v-if="apiSource" class="api-source">Источник данных: {{ apiSource }}</p>
    </header>

    <main class="app-main">
      <CurrencySelector @currency-change="handleCurrencyChange" />

      <!-- Уведомление о демо-режиме -->
      <div v-if="isDemoData" class="demo-notice">
        ⚠️ Используются демо-данные. API временно недоступно.
      </div>

      <!-- Поиск и фильтры -->
      <CurrencySearch @search-change="handleSearchChange" @filter-change="handleFilterChange" />

      <!-- Избранные валюты -->
      <FavoriteCurrencies
        :favorites="favoriteCurrencies"
        :rates="apiData.rates"
        @remove-favorite="removeFromFavorites"
      />

      <!-- Конвертер -->
      <CurrencyConverter :rates="apiData.rates" :base-currency="baseCurrency" />

      <!-- Состояние загрузки -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Загрузка курсов валют...</p>
      </div>

      <!-- Отображение ошибок -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">⚠️</div>
        <h3>Ошибка загрузки</h3>
        <p>{{ error }}</p>
        <div class="error-actions">
          <button @click="fetchRates" class="retry-btn">Попробовать снова</button>
          <button @click="useDemoData" class="demo-btn">Использовать демо-данные</button>
        </div>
      </div>

      <!-- Основной контент -->
      <div v-else class="content">
        <div class="rates-info">
          <p class="last-update">{{ ratesDate }}</p>
          <p class="rates-count">
            Показано валют: {{ filteredCurrencies.length }} из
            {{ Object.keys(apiData.rates).length }}
          </p>
        </div>

        <div class="currency-grid">
          <CurrencyCard
            v-for="currency in filteredCurrencies"
            :key="currency.code"
            :currency-code="currency.code"
            :rate="currency.rate"
            :base-currency="baseCurrency"
            :is-favorite="favoriteCurrencies.some((fav) => fav.code === currency.code)"
            :previous-rates="previousRates"
            @toggle-favorite="toggleFavorite"
          />
        </div>

        <div v-if="filteredCurrencies.length === 0" class="no-results">
          <p>😔 Ничего не найдено</p>
          <p>Попробуйте изменить поисковый запрос или фильтры</p>
        </div>

        <div class="actions">
          <button @click="fetchRates" class="refresh-btn" :disabled="loading">
            {{ loading ? 'Обновление...' : '🔄 Обновить курсы' }}
          </button>
        </div>
      </div>
    </main>

    <footer class="app-footer">
      <p>Курсы валют обновляются в реальном времени</p>
      <p class="footer-note">
        Создано с помощью Vue 3 •
        <a href="https://github.com/" target="_blank" class="github-link">GitHub</a>
      </p>
    </footer>
  </div>
</template>

<script setup>
import axios from 'axios'
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { fetchExchangeRates, demoRates } from './api/currencyApi'
import CurrencyCard from './components/CurrencyCard.vue'
import CurrencySelector from './components/CurrencySelector.vue'
import CurrencyConverter from './components/CurrencyConverter.vue'
import CurrencySearch from './components/CurrencySearch.vue'
import FavoriteCurrencies from './components/FavoriteCurrencies.vue'

// Реактивные переменные
const loading = ref(false)
const error = ref(null)
const baseCurrency = ref('EUR')
const ratesDate = ref('')
const isDemoData = ref(false)
const apiSource = ref('')
const searchQuery = ref('')
const showPopularOnly = ref(false)
const previousRates = ref({})

// Избранные валюты (храним в localStorage)
const favoriteCurrencies = ref(JSON.parse(localStorage.getItem('favoriteCurrencies')) || [])

// Реактивный объект для данных API
const apiData = reactive({
  rates: {},
})

// Вычисляемые свойства
const currencyRates = computed(() => {
  return apiData.rates
})

const appTitle = computed(() => {
  return `Курс валют • ${baseCurrency.value}`
})

// Фильтрация валют
const filteredCurrencies = computed(() => {
  let currencies = Object.entries(apiData.rates).map(([code, rate]) => ({
    code,
    rate,
  }))

  // Применяем поиск
  if (searchQuery.value) {
    currencies = currencies.filter(
      (currency) =>
        currency.code.toLowerCase().includes(searchQuery.value) ||
        currency.code.toLowerCase().replace(' ', '').includes(searchQuery.value),
    )
  }

  // Применяем фильтр популярных
  if (showPopularOnly.value) {
    const popularCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'CAD', 'AUD', 'CHF']
    currencies = currencies.filter((currency) => popularCurrencies.includes(currency.code))
  }

  return currencies
})

// Методы
const fetchRates = async () => {
  loading.value = true
  error.value = null
  isDemoData.value = false
  apiSource.value = ''

  // Сохраняем предыдущие курсы для сравнения
  previousRates.value = { ...apiData.rates }

  try {
    const result = await fetchExchangeRates(baseCurrency.value)
    apiData.rates = result.rates
    apiSource.value = result.source
    ratesDate.value =
      new Date().toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }) + ` (${result.source})`

    console.log('Данные получены:', result)
  } catch (err) {
    console.error('Все API недоступны:', err)
    error.value = 'Не удалось загрузить данные. Проверьте интернет-соединение или попробуйте позже.'
  } finally {
    loading.value = false
  }
}

const useDemoData = () => {
  previousRates.value = { ...apiData.rates }
  apiData.rates = { ...demoRates }
  ratesDate.value = new Date().toLocaleTimeString('ru-RU') + ' (демо-данные)'
  error.value = null
  isDemoData.value = true
  apiSource.value = 'demo'
}

const handleCurrencyChange = (newCurrency) => {
  baseCurrency.value = newCurrency
  if (isDemoData.value) {
    useDemoData()
  } else {
    fetchRates()
  }
}

const handleSearchChange = (query) => {
  searchQuery.value = query
}

const handleFilterChange = (filters) => {
  showPopularOnly.value = filters.popularOnly
}

const toggleFavorite = (currencyCode) => {
  const existingIndex = favoriteCurrencies.value.findIndex((fav) => fav.code === currencyCode)

  if (existingIndex > -1) {
    // Удаляем из избранного
    favoriteCurrencies.value.splice(existingIndex, 1)
  } else {
    // Добавляем в избранное
    favoriteCurrencies.value.push({
      code: currencyCode,
      rate: apiData.rates[currencyCode],
    })
  }

  // Сохраняем в localStorage
  localStorage.setItem('favoriteCurrencies', JSON.stringify(favoriteCurrencies.value))
}

const removeFromFavorites = (currencyCode) => {
  const index = favoriteCurrencies.value.findIndex((fav) => fav.code === currencyCode)
  if (index > -1) {
    favoriteCurrencies.value.splice(index, 1)
    localStorage.setItem('favoriteCurrencies', JSON.stringify(favoriteCurrencies.value))
  }
}

// Обновляем курсы в избранных валютах при получении новых данных
watch(
  apiData,
  (newData) => {
    favoriteCurrencies.value.forEach((fav) => {
      if (newData.rates[fav.code]) {
        fav.rate = newData.rates[fav.code]
      }
    })
  },
  { deep: true },
)

// Хук жизненного цикла
onMounted(() => {
  console.log('Приложение монтировано')
  fetchRates()

  // Автообновление каждые 5 минут
  setInterval(
    () => {
      if (!isDemoData.value) {
        fetchRates()
      }
    },
    5 * 60 * 1000,
  )
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #333;
  min-height: 100vh;
}

#app {
  min-height: 100vh;
  padding: 20px;
}

.app-header {
  text-align: center;
  color: white;
  margin-bottom: 30px;
}

.app-header h1 {
  font-size: 2.5rem;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.app-header p {
  font-size: 1.1rem;
  opacity: 0.9;
}

.app-main {
  max-width: 1200px;
  margin: 0 auto;
}

/* Стили для состояний загрузки и ошибок */
.loading-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.error-state {
  text-align: center;
  padding: 40px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 16px;
}

.error-state h3 {
  color: #e74c3c;
  margin-bottom: 12px;
}

.retry-btn {
  margin-top: 16px;
  padding: 10px 20px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.retry-btn:hover {
  background: #c0392b;
}

/* Основной контент */
.content {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.rates-info {
  text-align: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ecf0f1;
}

.last-update {
  color: #7f8c8d;
  font-style: italic;
}

.currency-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.actions {
  text-align: center;
}

.refresh-btn {
  padding: 12px 24px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.refresh-btn:hover:not(:disabled) {
  background: #2980b9;
  transform: translateY(-1px);
}

.refresh-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
  transform: none;
}

.rates-count {
  color: #7f8c8d;
  font-size: 0.9em;
  margin-top: 4px;
}

.demo-notice {
  background: #fff3cd;
  color: #856404;
  padding: 12px;
  border-radius: 6px;
  border-left: 4px solid #ffc107;
  margin-bottom: 16px;
  text-align: center;
}

.error-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 16px;
}

.demo-btn {
  padding: 10px 20px;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.demo-btn:hover {
  background: #5a6268;
}

.rates-count {
  color: #7f8c8d;
  font-size: 0.9em;
  margin-top: 4px;
}

.no-results {
  text-align: center;
  padding: 40px;
  color: #7f8c8d;
}

.no-results p:first-child {
  font-size: 1.2em;
  margin-bottom: 8px;
}

.app-footer {
  text-align: center;
  margin-top: 40px;
  padding: 20px;
  color: white;
  opacity: 0.8;
}

.footer-note {
  font-size: 0.9em;
  margin-top: 8px;
}

.github-link {
  color: white;
  text-decoration: none;
}

.github-link:hover {
  text-decoration: underline;
}

/* Анимации для плавного появления */
.currency-card {
  animation: fadeInUp 0.5s ease;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Адаптивность для мобильных устройств */
@media (max-width: 768px) {
  .app-header h1 {
    font-size: 2rem;
  }

  .currency-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
  }

  .favorites-grid {
    grid-template-columns: 1fr;
  }
}
</style>
