import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useIdentityStore } from '@/iam/application/identity.store.js'
import { CashShiftsApi } from '../infrastructure/cash-shifts-api.js'
import { CashShiftAssembler, CashReconciliationAssembler } from '../infrastructure/cash-shift.assembler.js'

export const useCashShiftsStore = defineStore('cashShifts', () => {
    const shifts = ref([])
    const reconciliations = ref([])
    const sales = ref([])
    const loading = ref(false)
    const error = ref('')

    const currentShift = computed(() =>
        shifts.value.find(shift => shift.status === 'Open') || null
    )

    const cashSalesTotal = computed(() => {
        if (!currentShift.value) return 0
        return sales.value
            .filter(sale =>
                sale.paymentMethod === 'cash' &&
                new Date(sale.date) > new Date(currentShift.value.openedAt)
            )
            .reduce((sum, sale) => sum + Number(sale.total), 0)
    })

    const expectedAmount = computed(() => {
        if (!currentShift.value) return 0
        return Number(currentShift.value.openingAmount) + cashSalesTotal.value
    })

    async function fetchShifts() {
        loading.value = true
        error.value = ''
        try {
            const [shiftsData, reconciliationsData, salesData] = await Promise.all([
                CashShiftsApi.getShifts(),
                CashShiftsApi.getReconciliations(),
                CashShiftsApi.getSales()
            ])
            shifts.value = CashShiftAssembler.toEntities(shiftsData)
            reconciliations.value = CashReconciliationAssembler.toEntities(reconciliationsData)
            sales.value = salesData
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
            const expected = expectedAmount.value

            const closed = await CashShiftsApi.closeShift(shift.id, countedAmount)
            const closedEntity = CashShiftAssembler.toEntity(closed)

            const index = shifts.value.findIndex(item => item.id === shift.id)
            if (index !== -1) shifts.value[index] = closedEntity

            const reconciliation = await CashShiftsApi.createReconciliation(
                shift.id,
                expected,
                countedAmount
            )
            const reconciliationEntity = CashReconciliationAssembler.toEntity(reconciliation)
            reconciliations.value.unshift(reconciliationEntity)

            return reconciliationEntity
        } catch (closeError) {
            error.value = 'No se pudo cerrar la caja. Intenta nuevamente.'
            console.error('Error al cerrar la caja:', closeError)
            throw closeError
        } finally {
            loading.value = false
        }
    }

    function reconciliationFor(shiftId) {
        return reconciliations.value.find(item => item.cashShiftId === shiftId) || null
    }

    return {
        shifts, reconciliations, currentShift, cashSalesTotal, expectedAmount,
        loading, error, fetchShifts, openShift, closeShift, reconciliationFor
    }
})