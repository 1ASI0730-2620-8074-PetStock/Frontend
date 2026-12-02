import { defineStore } from 'pinia';
import { ref } from 'vue';
import { customerApi } from '../infrastructure/customer-api.js';

export const useCustomersStore = defineStore('customers', () => {
    // --- STATE ---
    const customers = ref([]);
    const historyEntries = ref([]);
    const loading = ref(false);
    const loadFailed = ref(false);

    // --- ACTIONS ---

    async function loadCustomers() {
        loading.value = true;
        loadFailed.value = false;
        try {
            const [customerList, entryList] = await Promise.all([
                customerApi.getCustomers(),
                customerApi.getPurchaseHistory()
            ]);
            customers.value = customerList;
            historyEntries.value = entryList;
        } catch (error) {
            loadFailed.value = true;
            console.error('Could not load the customers:', error);
        } finally {
            loading.value = false;
        }
    }

    // Purchases of one customer, newest first
    function getHistoryOf(customerId) {
        return historyEntries.value
            .filter(entry => entry.customerId === customerId)
            .sort((first, second) => new Date(second.purchasedAt) - new Date(first.purchasedAt));
    }

    return {
        customers,
        historyEntries,
        loading,
        loadFailed,
        loadCustomers,
        getHistoryOf
    };
});
