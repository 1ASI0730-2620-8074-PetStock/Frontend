import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useIdentityStore } from '@/iam/application/identity.store.js'
import { CashShiftsApi } from '../infrastructure/cash-shifts-api.js'
import { CashShiftAssembler, CashReconciliationAssembler } from '../infrastructure/cash-shift.assembler.js'

export const useCashShiftsStore = defineStore('cashShifts', () => {
    const shifts = ref([])
    const reconciliations = ref([])
    const loading = ref(false)
    const error = ref('')

    const currentShift = computed(() =>
        shifts.value.find(shift => shift.status === 'Open') || null
    )

    async function fetchShifts() {
        loading.value = true
        error.value = ''
        try {
            const [shiftsData, reconciliationsData] = await Promise.all([
                CashShiftsApi.getShifts(),
                CashShiftsApi.getReconciliations()
            ])
            shifts.value = CashShiftAssembler.toEntities(shiftsData)
            reconciliations.value = CashReconciliationAssembler.toEntities(reconciliationsData)
        } catch (fetchError) {
            error.value = 'No se pudieron cargar los turnos de caja.'
            console.error('Error al cargar los turnos de caja:', fetchError)
        } finally {
            loading.value = false
        }
    }

    async function openShift(openingAmount) {
        const identityStore = useIdentityStore()
        loading.value = true
        error.value = ''
        try {
            const created = await CashShiftsApi.openShift(identityStore.currentUser.id, openingAmount)
            shifts.value.unshift(CashShiftAssembler.toEntity(created))
        } catch (openError) {
            error.value = 'No se pudo abrir la caja. Intenta nuevamente.'
            console.error('Error al abrir la caja:', openError)
            throw openError
        } finally {
            loading.value = false
        }
    }

    async function closeShift(countedAmount) {
        const shift = currentShift.value
        if (!shift) return

        loading.value = true
        error.value = ''
        try {
            const salesData = await CashShiftsApi.getSales()
            const cashSalesTotal = salesData
                .filter(sale =>
                    sale.paymentMethod === 'cash' &&
                    new Date(sale.date) > new Date(shift.openedAt)
                )
                .reduce((sum, sale) => sum + Number(sale.total), 0)

            const expectedAmount = Number(shift.openingAmount) + cashSalesTotal

            const closed = await CashShiftsApi.closeShift(shift.id, countedAmount)
            const closedEntity = CashShiftAssembler.toEntity(closed)

            const index = shifts.value.findIndex(item => item.id === shift.id)
            if (index !== -1) shifts.value[index] = closedEntity

            const reconciliation = await CashShiftsApi.createReconciliation(
                shift.id,
                expectedAmount,
                countedAmount
            )
            reconciliations.value.unshift(CashReconciliationAssembler.toEntity(reconciliation))

            return reconciliations.value[0]
        } catch (closeError) {
            error.value = 'No se pudo cerrar la caja. Intenta nuevamente.'
            console.error('Error al cerrar la caja:', closeError)
            throw closeError
        } finally {
            loading.value = false
        }
    }

    return {
        shifts, reconciliations, currentShift, loading, error,
        fetchShifts, openShift, closeShift
    }
})