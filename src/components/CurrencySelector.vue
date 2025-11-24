// Компонент для выбора базовой валюты
<template>
  <div class="currency-selector">
    <label for="base-currency" class="selector-label">Базовая валюта:</label>
    <select
      id="base-currency"
      v-model="selectedCurrency"
      @change="onCurrencyChange"
      class="currency-select"
    >
      <option v-for="currency in currencies" :key="currency.code" :value="currency.code">
        {{ currency.flag }} {{ currency.code }} - {{ currency.name }}
      </option>
    </select>
  </div>
</template>

<script setup>
import { ref, defineEmits } from 'vue'

const emit = defineEmits(['currency-change'])

const selectedCurrency = ref('EUR')

const currencies = [
  { code: 'EUR', flag: '🇪🇺', name: 'Евро' },
  { code: 'USD', flag: '🇺🇸', name: 'Доллар США' },
  { code: 'GBP', flag: '🇬🇧', name: 'Фунт стерлингов' },
  { code: 'JPY', flag: '🇯🇵', name: 'Японская йена' },
  { code: 'CNY', flag: '🇨🇳', name: 'Китайский юань' },
  { code: 'CAD', flag: '🇨🇦', name: 'Канадский доллар' },
  { code: 'AUD', flag: '🇦🇺', name: 'Австралийский доллар' },
  { code: 'CHF', flag: '🇨🇭', name: 'Швейцарский франк' },
  { code: 'RUB', flag: '🇷🇺', name: 'Российский рубль' },
  { code: 'UAH', flag: '🇺🇦', name: 'Украинская гривна' },
]

const onCurrencyChange = () => {
  emit('currency-change', selectedCurrency.value)
}
</script>

<style scoped>
.currency-selector {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.selector-label {
  font-weight: bold;
  color: #2c3e50;
}

.currency-select {
  padding: 8px 12px;
  border: 2px solid #bdc3c7;
  border-radius: 6px;
  background: white;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.3s;
}

.currency-select:focus {
  outline: none;
  border-color: #3498db;
}
</style>
