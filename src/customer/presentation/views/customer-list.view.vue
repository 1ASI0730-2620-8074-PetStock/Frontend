<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useCustomersStore } from '../../application/customer.store.js';

const { t, locale } = useI18n();
const customersStore = useCustomersStore();

const searchText = ref('');
const selectedCustomer = ref(null);
const showHistory = ref(false);

onMounted(() => {
  customersStore.loadCustomers();
});

// Customers whose name or email contains the searched text
const filteredCustomers = computed(() => {
  const text = searchText.value.trim().toLowerCase();
  if (!text) return customersStore.customers;
  return customersStore.customers.filter(customer =>
    customer.name.toLowerCase().includes(text) ||
    (customer.email || '').toLowerCase().includes(text)
  );
});

const selectedHistory = computed(() =>
  selectedCustomer.value ? customersStore.getHistoryOf(selectedCustomer.value.id) : []
);

const selectedTotal = computed(() =>
  selectedHistory.value.reduce((sum, entry) => sum + entry.total, 0)
);

function openHistory(customer) {
  selectedCustomer.value = customer;
  showHistory.value = true;
}

function purchaseCountOf(customer) {
  return customersStore.getHistoryOf(customer.id).length;
}

function formatMoney(value) {
  return new Intl.NumberFormat(locale.value, { style: 'currency', currency: 'PEN' }).format(Number(value || 0));
}

function formatDate(date) {
  return new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));
}
</script>

<template>
  <main class="customers-page">
    <header class="customers-card customers-header">
      <span class="customers-eyebrow">{{ t('customers.eyebrow') }}</span>
      <h1>{{ t('customers.title') }}</h1>
      <p>{{ t('customers.subtitle') }}</p>
    </header>

    <section class="customers-card customers-content">
      <div class="customers-search">
        <label for="customer-search">{{ t('customers.search_label') }}</label>
        <pv-input-text
          id="customer-search"
          v-model="searchText"
          type="search"
          :placeholder="t('customers.search_placeholder')"
        />
      </div>

      <p v-if="customersStore.loading" class="customers-feedback">
        <i class="pi pi-spin pi-spinner"></i> {{ t('customers.loading') }}
      </p>
      <p v-else-if="customersStore.loadFailed" class="customers-feedback error" role="alert">
        {{ t('customers.load_error') }}
      </p>
      <p v-else-if="!filteredCustomers.length" class="customers-feedback">
        {{ t('customers.empty') }}
      </p>

      <div v-else class="customers-table-wrapper">
        <table class="customers-table">
          <caption class="visually-hidden">{{ t('customers.title') }}</caption>
          <thead>
            <tr>
              <th scope="col">{{ t('customers.name') }}</th>
              <th scope="col" class="hide-mobile">{{ t('customers.email') }}</th>
              <th scope="col" class="hide-mobile">{{ t('customers.phone') }}</th>
              <th scope="col">{{ t('customers.purchases') }}</th>
              <th scope="col"><span class="visually-hidden">{{ t('customers.actions') }}</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="customer in filteredCustomers" :key="customer.id">
              <td>{{ customer.name }}</td>
              <td class="hide-mobile">{{ customer.email || '-' }}</td>
              <td class="hide-mobile">{{ customer.phone || '-' }}</td>
              <td>{{ purchaseCountOf(customer) }}</td>
              <td>
                <pv-button
                  icon="pi pi-history"
                  :label="t('customers.view_history')"
                  :aria-label="t('customers.view_history_of', { name: customer.name })"
                  severity="secondary"
                  size="small"
                  @click="openHistory(customer)"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <pv-dialog
      v-model:visible="showHistory"
      modal
      :header="t('customers.history_title', { name: selectedCustomer?.name })"
      :style="{ width: '34rem' }"
      :breakpoints="{ '575px': '95vw' }"
    >
      <div class="history-summary">
        <div>
          <span>{{ t('customers.purchase_count') }}</span>
          <strong>{{ selectedHistory.length }}</strong>
        </div>
        <div>
          <span>{{ t('customers.total_spent') }}</span>
          <strong>{{ formatMoney(selectedTotal) }}</strong>
        </div>
      </div>

      <ul v-if="selectedHistory.length" class="history-list">
        <li v-for="entry in selectedHistory" :key="entry.id">
          <span><i class="pi pi-calendar"></i> {{ formatDate(entry.purchasedAt) }}</span>
          <span class="history-sale">{{ t('customers.sale_number', { id: entry.saleId }) }}</span>
          <strong>{{ formatMoney(entry.total) }}</strong>
        </li>
      </ul>
      <p v-else class="customers-feedback">{{ t('customers.no_history') }}</p>
    </pv-dialog>
  </main>
</template>

<style scoped>
.customers-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
}

.customers-card {
  box-sizing: border-box;
  width: 100%;
  background: #FFFFFF;
  border: 1px solid #EEDFC8;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(47, 32, 25, 0.03);
}

.customers-header {
  padding: 1.5rem 2rem;
}

.customers-header h1 {
  margin: 0 0 0.2rem;
  color: #2F2019;
  font-size: 1.65rem;
  font-weight: 700;
}

.customers-header p {
  margin: 0;
  color: #7A5C45;
  font-size: 0.92rem;
}

.customers-eyebrow {
  display: block;
  margin-bottom: 0.35rem;
  color: #B44A0A;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.customers-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem 2rem;
}

.customers-search {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  max-width: 24rem;
}

.customers-search label {
  color: #2F2019;
  font-size: 0.88rem;
  font-weight: 600;
}

.customers-feedback {
  margin: 0;
  color: #7A5C45;
}

.customers-feedback.error {
  color: #B42318;
}

.customers-table-wrapper {
  overflow-x: auto;
}

.customers-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}

.customers-table th,
.customers-table td {
  padding: 0.75rem;
  border-bottom: 1px solid #F4EBE1;
  color: #2F2019;
  text-align: left;
  white-space: nowrap;
}

.customers-table th {
  color: #7A5C45;
  font-size: 0.78rem;
  text-transform: uppercase;
}

.history-summary {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.history-summary div {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  background: #FFF3EB;
}

.history-summary span {
  color: #7A5C45;
  font-size: 0.8rem;
}

.history-summary strong {
  color: #2F2019;
  font-size: 1.2rem;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.history-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 0;
  border-bottom: 1px solid #F4EBE1;
}

.history-sale {
  color: #7A5C45;
  font-size: 0.85rem;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (max-width: 768px) {
  /* On small screens only the name, the purchases and the history button are shown */
  .hide-mobile {
    display: none;
  }

  .customers-header,
  .customers-content {
    padding: 1.25rem;
  }

  .history-list li {
    flex-wrap: wrap;
  }
}
</style>
