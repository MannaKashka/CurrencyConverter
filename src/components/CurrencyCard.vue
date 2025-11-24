// Компонент для отображения курса валют
<template>
  <div class="currency-card" :class="{ 'currency-card--highlighted': isHighlighted }">
    <div class="currency-header">
      <span class="currency-code">{{ currencyCode }}</span>
      <div class="currency-actions">
        <span class="currency-flag">{{ getCurrencyFlag(currencyCode) }}</span>
        <button
          @click="toggleFavorite"
          class="favorite-btn"
          :class="{ 'favorite-btn--active': isFavorite }"
          :title="isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'"
        >
          {{ isFavorite ? '★' : '☆' }}
        </button>
      </div>
    </div>
    <div class="currency-rate">
      {{ formattedRate }}
    </div>
    <div class="currency-name">
      {{ getCurrencyName(currencyCode) }}
    </div>
    <div class="currency-change" :class="changeClass">
      {{ changeIndicator }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  currencyCode: {
    type: String,
    required: true,
  },
  rate: {
    type: Number,
    required: true,
  },
  baseCurrency: {
    type: String,
    default: 'EUR',
  },
  isFavorite: {
    type: Boolean,
    default: false,
  },
  previousRates: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['toggle-favorite'])

// Вычисляемые свойства
const isHighlighted = computed(() => {
  const popularCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CNY']
  return popularCurrencies.includes(props.currencyCode)
})

const formattedRate = computed(() => {
  // Форматируем число в зависимости от его величины
  if (props.rate < 0.01) {
    return props.rate.toFixed(6)
  } else if (props.rate < 1) {
    return props.rate.toFixed(4)
  } else if (props.rate < 100) {
    return props.rate.toFixed(3)
  } else {
    return props.rate.toFixed(2)
  }
})

// Улучшенное вычисление изменения курса
const changeIndicator = computed(() => {
  const previousRate = props.previousRates[props.currencyCode]

  // Если нет предыдущих данных
  if (!previousRate || previousRate === 0) {
    return '—'
  }

  const change = props.rate - previousRate
  const percentChange = (change / previousRate) * 100

  // Игнорируем очень маленькие изменения
  if (Math.abs(percentChange) < 0.01) {
    return '→'
  }

  // Защита от аномальных изменений (более 1000%)
  if (Math.abs(percentChange) > 1000) {
    return '⚡ аномалия'
  }

  const arrow = change > 0 ? '↑' : '↓'
  return `${arrow} ${Math.abs(percentChange).toFixed(2)}%`
})

const changeClass = computed(() => {
  const previousRate = props.previousRates[props.currencyCode]
  if (!previousRate || previousRate === 0) return 'change-neutral'

  const change = props.rate - previousRate
  const percentChange = (change / previousRate) * 100

  // Игнорируем очень маленькие изменения
  if (Math.abs(percentChange) < 0.01) return 'change-neutral'

  // Защита от аномальных изменений
  if (Math.abs(percentChange) > 1000) return 'change-anomaly'

  return change > 0 ? 'change-positive' : 'change-negative'
})

// Функции для флагов и названий остаются без изменений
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
    TRY: '🇹🇷',
    INR: '🇮🇳',
    BRL: '🇧🇷',
    MXN: '🇲🇽',
    KRW: '🇰🇷',
    BOB: '🇧🇴', // Боливия
    // Добавьте другие валюты по мере необходимости
  }
  return flags[code] || '🏳'
}

const getCurrencyName = (code) => {
  const names = {
    USD: 'Доллар США',
    EUR: 'Евро',
    GBP: 'Фунт стерлингов',
    JPY: 'Японская йена',
    CNY: 'Китайский юань',
    CAD: 'Канадский доллар',
    AUD: 'Австралийский доллар',
    CHF: 'Швейцарский франк',
    RUB: 'Российский рубль',
    UAH: 'Украинская гривна',
    TRY: 'Турецкая лира',
    INR: 'Индийская рупия',
    BRL: 'Бразильский реал',
    MXN: 'Мексиканское песо',
    KRW: 'Южнокорейская вона',
    BOB: 'Боливийский боливиано',
    // Добавьте другие валюты по мере необходимости
  }
  return names[code] || code
}

const toggleFavorite = () => {
  emit('toggle-favorite', props.currencyCode)
}
</script>

<style scoped>
.currency-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 2px solid transparent;
  position: relative;
}

.currency-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.currency-card--highlighted {
  border-color: #3498db;
  background: linear-gradient(135deg, #f8f9fa, #e9ecef);
}

.currency-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.currency-code {
  font-size: 18px;
  font-weight: bold;
  color: #2c3e50;
}

.currency-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.currency-flag {
  font-size: 20px;
}

.favorite-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #bdc3c7;
  transition: all 0.3s;
  padding: 4px;
  border-radius: 4px;
}

.favorite-btn:hover {
  color: #f1c40f;
  background: rgba(241, 196, 15, 0.1);
}

.favorite-btn--active {
  color: #f1c40f;
}

.currency-rate {
  font-size: 24px;
  font-weight: bold;
  color: #27ae60;
  font-family: 'Courier New', monospace;
  margin-bottom: 8px;
}

.currency-name {
  font-size: 12px;
  color: #7f8c8d;
  text-align: center;
  margin-bottom: 4px;
}

.currency-change {
  font-size: 11px;
  text-align: center;
  font-weight: bold;
}

.change-positive {
  color: #27ae60;
}

.change-negative {
  color: #e74c3c;
}

.change-neutral {
  color: #7f8c8d;
}

.change-anomaly {
  color: #ff6b00;
  font-weight: bold;
}
</style>
