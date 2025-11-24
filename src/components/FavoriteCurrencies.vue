// Компонент для избранных валют
<template>
  <div class="favorite-currencies">
    <h3 class="favorites-title">⭐ Избранные валюты</h3>

    <div v-if="favorites.length === 0" class="empty-favorites">
      <p>Добавьте валюты в избранное, нажав на звездочку</p>
    </div>

    <div v-else class="favorites-grid">
      <div v-for="currency in favorites" :key="currency.code" class="favorite-item">
        <div class="favorite-info">
          <span class="currency-flag">{{ getCurrencyFlag(currency.code) }}</span>
          <span class="currency-code">{{ currency.code }}</span>
          <span class="currency-rate">{{ currency.rate }}</span>
        </div>
        <button
          @click="removeFromFavorites(currency.code)"
          class="remove-btn"
          title="Удалить из избранного"
        >
          ❌
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  favorites: {
    type: Array,
    default: () => [],
  },
  rates: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['remove-favorite'])

const getCurrencyFlag = (code) => {
  const flags = {
    USD: '🇺🇸',
    EUR: '🇪🇺',
    GBP: '🇬🇧',
    JPY: '🇯🇵',
    CNY: '🇨🇳',
    CAD: '🇨🇦',
    AUD: '🇦🇺',
    CHF: '🇨🇭',
    RUB: '🇷🇺',
    UAH: '🇺🇦',
  }
  return flags[code] || '🏳'
}

const removeFromFavorites = (currencyCode) => {
  emit('remove-favorite', currencyCode)
}
</script>

<style scoped>
.favorite-currencies {
  background: linear-gradient(135deg, #fff9e6, #fff3cd);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  border: 2px solid #ffeaa7;
}

.favorites-title {
  color: #f39c12;
  margin-bottom: 15px;
  text-align: center;
}

.empty-favorites {
  text-align: center;
  color: #f39c12;
  padding: 20px;
}

.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 10px;
}

.favorite-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: white;
  border-radius: 8px;
  border: 1px solid #ffeaa7;
}

.favorite-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.currency-flag {
  font-size: 18px;
}

.currency-code {
  font-weight: bold;
  color: #2c3e50;
}

.currency-rate {
  color: #27ae60;
  font-family: 'Courier New', monospace;
}

.remove-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.remove-btn:hover {
  background: #ffeaa7;
}
</style>
