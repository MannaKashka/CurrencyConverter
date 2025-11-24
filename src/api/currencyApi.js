// API endpoints для курсов валют, возможность использовать разные API
const API_ENDPOINTS = [
  {
    name: 'Frankfurter',
    url: (baseCurrency) => `https://api.frankfurter.app/latest?from=${baseCurrency}`,
    dataMapper: (data) => data.rates,
  },
  {
    name: 'ExchangeRate-API',
    url: (baseCurrency) => `https://api.exchangerate-api.com/v4/latest/${baseCurrency}`,
    dataMapper: (data) => data.rates,
  },
  {
    name: 'ExchangeRate-Host',
    url: (baseCurrency) => `https://api.exchangerate.host/latest?base=${baseCurrency}`,
    dataMapper: (data) => data.rates,
  },
]

// Фиктивные данные для демо-режима
export const demoRates = {
  USD: 1.08,
  GBP: 0.85,
  JPY: 157.32,
  CAD: 1.46,
  AUD: 1.65,
  CHF: 0.95,
  CNY: 7.76,
  RUB: 99.5,
  UAH: 41.2,
  TRY: 34.15,
}

// Функция для получения курсов валют
export const fetchExchangeRates = async (baseCurrency = 'EUR') => {
  for (const api of API_ENDPOINTS) {
    try {
      console.log(`Пробуем API: ${api.name}`)
      const response = await fetch(api.url(baseCurrency), {
        timeout: 5000,
      })

      if (!response.ok) continue

      const data = await response.json()
      const rates = api.dataMapper(data)

      console.log(`Успешно получены данные от ${api.name}`)
      return {
        rates,
        source: api.name,
        timestamp: new Date().toISOString(),
      }
    } catch (error) {
      console.warn(`API ${api.name} недоступно:`, error.message)
      continue
    }
  }

  throw new Error('Все API недоступны')
}
