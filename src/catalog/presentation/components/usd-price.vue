<script setup>
import { computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useExchangeRateStore } from '../../application/exchange-rate.store.js';

const props = defineProps({
  // Amount in soles (PEN) to show in US dollars
  amount: { type: Number, default: 0 }
});

const { t, locale } = useI18n();
const exchangeRateStore = useExchangeRateStore();

onMounted(() => {
  exchangeRateStore.loadRates();
});

// Returns null when there is no rate or no amount, so nothing is shown
const usdAmount = computed(() => {
  if (exchangeRateStore.usdRate === null || !props.amount) return null;
  const formatter = new Intl.NumberFormat(locale.value, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return formatter.format(props.amount * exchangeRateStore.usdRate);
});

const updatedDate = computed(() => {
  if (!exchangeRateStore.updatedAt) return '';
  return new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium' }).format(exchangeRateStore.updatedAt);
});
</script>

<template>
  <div v-if="usdAmount" class="usd-price">
    <span class="usd-amount">{{ t('catalog.usd_equivalent', { amount: usdAmount }) }}</span>
    <!-- The provider's terms ask for this attribution with a link to its site -->
    <small class="usd-attribution">
      <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates By Exchange Rate API</a>
      · {{ t('catalog.rates_updated', { date: updatedDate }) }}
    </small>
  </div>
</template>

<style scoped>
.usd-price {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  margin-top: 0.35rem;
}

.usd-amount {
  color: #825D38;
  font-size: 0.9rem;
  font-weight: 600;
}

.usd-attribution {
  color: #825D38;
  font-size: 0.75rem;
}

.usd-attribution a {
  color: #B44A0A;
}
</style>
