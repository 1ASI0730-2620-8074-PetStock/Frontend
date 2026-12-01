import { defineStore } from 'pinia';
import { ref } from 'vue';
import { exchangeRateApi } from '../infrastructure/exchange-rate-api.js';

export const useExchangeRateStore = defineStore('exchangeRate', () => {
    // --- STATE ---
    const usdRate = ref(null);    // how many US dollars is 1 sol
    const updatedAt = ref(null);  // when the provider updated the rate
    let requested = false;

    // --- ACTIONS ---

    // Loads the rate only once, even if several views ask for it
    async function loadRates() {
        if (requested) return;
        requested = true;
        try {
            const data = await exchangeRateApi.getPenRates();
            if (data.result === 'success' && data.rates?.USD) {
                usdRate.value = data.rates.USD;
                updatedAt.value = new Date(data.time_last_update_utc);
            }
        } catch (error) {
            // The external service is optional: without a rate the views only hide the price in US dollars
            usdRate.value = null;
        }
    }

    return {
        usdRate,
        updatedAt,
        loadRates
    };
});
