<script setup>
import { onMounted, ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCashShiftsStore } from '../../application/cash-shifts.store.js'

const { t } = useI18n()
const cashShiftsStore = useCashShiftsStore()

const openingAmount = ref('')
const countedAmount = ref('')
const showCloseDialog = ref(false)
const validationMessage = ref('')
const successMessage = ref('')

onMounted(() => {
  cashShiftsStore.fetchShifts()
})

const closedShifts = computed(() =>
    cashShiftsStore.shifts.filter(shift => shift.status === 'Closed')
)

async function handleOpenShift() {
  validationMessage.value = ''
  const amount = Number(openingAmount.value)
  if (!Number.isFinite(amount) || amount < 0) {
    validationMessage.value = t('cash_shifts.invalid_opening_amount')
    return
  }
  try {
    await cashShiftsStore.openShift(amount)
    openingAmount.value = ''
  } catch (openError) {
    console.error('No se pudo abrir la caja:', openError)
  }
}

function openCloseDialog() {
  countedAmount.value = ''
  validationMessage.value = ''
  showCloseDialog.value = true
}

async function handleCloseShift() {
  validationMessage.value = ''
  const amount = Number(countedAmount.value)
  if (!Number.isFinite(amount) || amount < 0) {
    validationMessage.value = t('cash_shifts.invalid_counted_amount')
    return
  }
  try {
    await cashShiftsStore.closeShift(amount)
    successMessage.value = t('cash_shifts.close_success')
    showCloseDialog.value = false
  } catch (closeError) {
    console.error('No se pudo cerrar la caja:', closeError)
  }
}

function differenceLabel(shift) {
  const reconciliation = cashShiftsStore.reconciliationFor(shift.id)
  if (!reconciliation) return ''
  return reconciliation.difference >= 0
      ? t('cash_shifts.surplus', { amount: reconciliation.difference.toFixed(2) })
      : t('cash_shifts.shortage', { amount: Math.abs(reconciliation.difference).toFixed(2) })
}

function differenceSeverity(shift) {
  const reconciliation = cashShiftsStore.reconciliationFor(shift.id)
  if (!reconciliation) return 'secondary'
  if (reconciliation.difference === 0) return 'success'
  return reconciliation.difference > 0 ? 'info' : 'danger'
}
</script>

<template>
  <main class="cash-shifts-page">
    <header class="cash-shifts-header">
      <span class="cash-shifts-eyebrow">{{ t('cash_shifts.eyebrow') }}</span>
      <h1>{{ t('cash_shifts.title') }}</h1>
      <p>{{ t('cash_shifts.subtitle') }}</p>
    </header>

    <p v-if="successMessage" class="cash-shifts-message success" role="status">
      <i class="pi pi-check-circle"></i>{{ successMessage }}
    </p>
    <p v-if="cashShiftsStore.error" class="cash-shifts-message error" role="alert">
      {{ cashShiftsStore.error }}
    </p>
    <p v-if="cashShiftsStore.loading" class="cash-shifts-loading">
      <i class="pi pi-spin pi-spinner"></i> {{ t('cash_shifts.loading') }}
    </p>

    <section v-if="!cashShiftsStore.currentShift" class="cash-shifts-open-card">
      <h2>{{ t('cash_shifts.open_title') }}</h2>
      <p v-if="validationMessage" class="cash-shifts-message error" role="alert">
        {{ validationMessage }}
      </p>
      <form class="cash-shifts-open-form" @submit.prevent="handleOpenShift">
        <label class="cash-shifts-field" for="opening-amount">
          <span>{{ t('cash_shifts.opening_amount_label') }}</span>
          <pv-input-number
              id="opening-amount"
              v-model="openingAmount"
              mode="currency"
              currency="PEN"
              locale="es-PE"
          />
        </label>
        <pv-button
            type="submit"
            :label="t('cash_shifts.open_button')"
            :loading="cashShiftsStore.loading"
            icon="pi pi-lock-open"
        />
      </form>
    </section>

    <section v-else class="cash-shifts-current-card">
      <h2>{{ t('cash_shifts.current_title') }}</h2>
      <dl class="cash-shifts-summary">
        <div>
          <dt>{{ t('cash_shifts.opened_at_label') }}</dt>
          <dd>{{ new Date(cashShiftsStore.currentShift.openedAt).toLocaleString() }}</dd>
        </div>
        <div>
          <dt>{{ t('cash_shifts.opening_amount_label') }}</dt>
          <dd>S/ {{ Number(cashShiftsStore.currentShift.openingAmount).toFixed(2) }}</dd>
        </div>
        <div>
          <dt>{{ t('cash_shifts.cash_sales_label') }}</dt>
          <dd>S/ {{ cashShiftsStore.cashSalesTotal.toFixed(2) }}</dd>
        </div>
        <div>
          <dt>{{ t('cash_shifts.expected_amount_label') }}</dt>
          <dd><strong>S/ {{ cashShiftsStore.expectedAmount.toFixed(2) }}</strong></dd>
        </div>
      </dl>
      <pv-button
          type="button"
          :label="t('cash_shifts.close_button')"
          icon="pi pi-lock"
          severity="danger"
          @click="openCloseDialog"
      />
    </section>

    <pv-dialog
        v-model:visible="showCloseDialog"
        :header="t('cash_shifts.close_dialog_title')"
        modal
        :style="{ width: '28rem' }"
    >
      <p v-if="validationMessage" class="cash-shifts-message error" role="alert">
        {{ validationMessage }}
      </p>
      <label class="cash-shifts-field" for="counted-amount">
        <span>{{ t('cash_shifts.counted_amount_label') }}</span>
        <pv-input-number
            id="counted-amount"
            v-model="countedAmount"
            mode="currency"
            currency="PEN"
            locale="es-PE"
        />
      </label>
      <template #footer>
        <pv-button
            type="button"
            :label="t('cash_shifts.cancel_button')"
            severity="secondary"
            text
            @click="showCloseDialog = false"
        />
        <pv-button
            type="button"
            :label="t('cash_shifts.confirm_close_button')"
            icon="pi pi-check"
            :loading="cashShiftsStore.loading"
            @click="handleCloseShift"
        />
      </template>
    </pv-dialog>

    <section class="cash-shifts-history">
      <h2>{{ t('cash_shifts.history_title') }}</h2>
      <p v-if="closedShifts.length === 0" class="cash-shifts-empty">
        {{ t('cash_shifts.empty_history') }}
      </p>
      <table v-else class="cash-shifts-table">
        <thead>
        <tr>
          <th scope="col">{{ t('cash_shifts.opened_at_label') }}</th>
          <th scope="col">{{ t('cash_shifts.closed_at_label') }}</th>
          <th scope="col">{{ t('cash_shifts.opening_amount_label') }}</th>
          <th scope="col">{{ t('cash_shifts.closing_amount_label') }}</th>
          <th scope="col">{{ t('cash_shifts.difference_label') }}</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="shift in closedShifts" :key="shift.id">
          <td>{{ new Date(shift.openedAt).toLocaleString() }}</td>
          <td>{{ shift.closedAt ? new Date(shift.closedAt).toLocaleString() : '' }}</td>
          <td>S/ {{ Number(shift.openingAmount).toFixed(2) }}</td>
          <td>S/ {{ Number(shift.closingAmount).toFixed(2) }}</td>
          <td>
            <pv-tag :value="differenceLabel(shift)" :severity="differenceSeverity(shift)" />
          </td>
        </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>

<style scoped>
.cash-shifts-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.cash-shifts-eyebrow {
  text-transform: uppercase;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--primary-color);
}

.cash-shifts-message {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-weight: 600;
}

.cash-shifts-message.success {
  background-color: #E7F7EE;
  color: #1D7A46;
}

.cash-shifts-message.error {
  background-color: #FDEDED;
  color: #B3261E;
}

.cash-shifts-open-card,
.cash-shifts-current-card,
.cash-shifts-history {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.cash-shifts-open-form {
  display: flex;
  align-items: flex-end;
  gap: 1rem;
  flex-wrap: wrap;
}

.cash-shifts-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-weight: 600;
}

.cash-shifts-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.cash-shifts-summary dt {
  font-size: 0.8rem;
  color: #786D65;
}

.cash-shifts-summary dd {
  font-size: 1.1rem;
  margin: 0;
}

.cash-shifts-table {
  width: 100%;
  border-collapse: collapse;
}

.cash-shifts-table th,
.cash-shifts-table td {
  text-align: left;
  padding: 0.6rem 0.8rem;
  border-bottom: 1px solid #EEDFC8;
}

.cash-shifts-empty {
  color: #786D65;
}
</style>