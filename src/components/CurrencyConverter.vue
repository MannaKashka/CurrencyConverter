// Компонент конвертера валют
<template>
  <div class="currency-converter">
    <h3 class="converter-title">💱 Конвертер валют</h3>

    <div class="converter-form">
      <div class="input-group">
        <input
          type="number"
          v-model="amount"
          @input="convertCurrency"
          placeholder="Введите сумму"
          class="amount-input"
          min="0"
          step="0.01"
        />

        <select v-model="fromCurrency" @change="convertCurrency" class="currency-select">
          <option
            v-for="currency in availableCurrencies"
            :key="'from-' + currency"
            :value="currency"
          >
            {{ currency }}
          </option>
        </select>
      </div>

      <div class="conversion-arrow">⇄</div>

      <div class="input-group">
        <input
          type="number"
          v-model="convertedAmount"
          @input="convertReverse"
          placeholder="Результат"
          class="amount-input"
          readonly
        />

        <select v-model="toCurrency" @change="convertCurrency" class="currency-select">
          <option v-for="currency in availableCurrencies" :key="'to-' + currency" :value="currency">
            {{ currency }}
          </option>
        </select>
      </div>
    </div>

    <div v-if="conversionRate" class="conversion-info">
      <p>1 {{ fromCurrency }} = {{ conversionRate }} {{ toCurrency }}</p>
      <p class="reverse-rate">1 {{ toCurrency }} = {{ reverseRate }} {{ fromCurrency }}</p>
    </div>

    <button @click="swapCurrencies" class="swap-btn">🔄 Поменять валюты</button>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  rates: {
    type: Object,
    required: true,
  },
  baseCurrency: {
    type: String,
    required: true,
  },
})

const amount = ref(1)
const fromCurrency = ref(props.baseCurrency)
const toCurrency = ref('USD')
const convertedAmount = ref(0)

// Доступные валюты для конвертации
const availableCurrencies = computed(() => {
  return [props.baseCurrency, ...Object.keys(props.rates)]
})

// Курс конвертации
const conversionRate = computed(() => {
  if (fromCurrency.value === props.baseCurrency) {
    return props.rates[toCurrency.value]?.toFixed(4) || 0
  } else if (toCurrency.value === props.baseCurrency) {
    return (1 / props.rates[fromCurrency.value])?.toFixed(4) || 0
  } else {
    // Кросс-курс: from -> base -> to
    const fromRate = props.rates[fromCurrency.value]
    const toRate = props.rates[toCurrency.value]
    return fromRate && toRate ? (toRate / fromRate).toFixed(4) : 0
  }
})

// Обратный курс
const reverseRate = computed(() => {
  return conversionRate.value ? (1 / conversionRate.value).toFixed(4) : 0
})

// Основная конвертация
const convertCurrency = () => {
  if (!amount.value || amount.value <= 0) {
    convertedAmount.value = 0
    return
  }

  if (fromCurrency.value === props.baseCurrency) {
    // Прямая конвертация из базовой валюты
    convertedAmount.value = (amount.value * props.rates[toCurrency.value]).toFixed(4)
  } else if (toCurrency.value === props.baseCurrency) {
    // Конвертация в базовую валюту
    convertedAmount.value = (amount.value / props.rates[fromCurrency.value]).toFixed(4)
  } else {
    // Кросс-конвертация между двумя небазовыми валютами
    const fromRate = props.rates[fromCurrency.value]
    const toRate = props.rates[toCurrency.value]
    convertedAmount.value = fromRate && toRate ? ((amount.value * toRate) / fromRate).toFixed(4) : 0
  }
}

// Обратная конвертация (когда вводим в поле результата)
const convertReverse = () => {
  if (!convertedAmount.value || convertedAmount.value <= 0) {
    amount.value = 0
    return
  }

  if (toCurrency.value === props.baseCurrency) {
    amount.value = (convertedAmount.value * props.rates[fromCurrency.value]).toFixed(4)
  } else if (fromCurrency.value === props.baseCurrency) {
    amount.value = (convertedAmount.value / props.rates[toCurrency.value]).toFixed(4)
  } else {
    const fromRate = props.rates[fromCurrency.value]
    const toRate = props.rates[toCurrency.value]
    amount.value = fromRate && toRate ? ((convertedAmount.value * fromRate) / toRate).toFixed(4) : 0
  }
}

// Поменять валюты местами
const swapCurrencies = () => {
  const temp = fromCurrency.value
  fromCurrency.value = toCurrency.value
  toCurrency.value = temp
  convertCurrency()
}

// Следим за изменением базовой валюты
watch(
  () => props.baseCurrency,
  (newBaseCurrency) => {
    if (fromCurrency.value === props.baseCurrency) {
      fromCurrency.value = newBaseCurrency
    }
    convertCurrency()
  },
)

// Следим за изменением курсов
watch(
  () => props.rates,
  () => {
    convertCurrency()
  },
  { deep: true },
)

// Инициализация
convertCurrency()
</script>

<style scoped>
.currency-converter {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.converter-title {
  text-align: center;
  color: #2c3e50;
  margin-bottom: 20px;
  font-size: 1.3rem;
}

.converter-form {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.input-group {
  display: flex;
  flex: 1;
  gap: 8px;
}

.amount-input {
  flex: 1;
  padding: 12px;
  border: 2px solid #bdc3c7;
  border-radius: 6px;
  font-size: 16px;
  transition: border-color 0.3s;
}

.amount-input:focus {
  outline: none;
  border-color: #3498db;
}

.amount-input:read-only {
  background-color: #f8f9fa;
  color: #6c757d;
}

.currency-select {
  padding: 12px;
  border: 2px solid #bdc3c7;
  border-radius: 6px;
  background: white;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.3s;
  min-width: 80px;
}

.currency-select:focus {
  outline: none;
  border-color: #3498db;
}

.conversion-arrow {
  font-size: 24px;
  color: #3498db;
  padding: 0 16px;
}

.conversion-info {
  text-align: center;
  margin-bottom: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.conversion-info p {
  margin: 4px 0;
  color: #2c3e50;
}

.reverse-rate {
  font-size: 0.9em;
  color: #7f8c8d !important;
}

.swap-btn {
  width: 100%;
  padding: 12px;
  background: #9b59b6;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.swap-btn:hover {
  background: #8e44ad;
  transform: translateY(-1px);
}

/* Адаптивность */
@media (max-width: 768px) {
  .converter-form {
    flex-direction: column;
  }

  .conversion-arrow {
    transform: rotate(90deg);
    padding: 8px 0;
  }
}
</style>
