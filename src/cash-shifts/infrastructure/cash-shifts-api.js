import http from '@/shared/infrastructure/http-common.js'

export class CashShiftsApi {
    static async getShifts() {
        const response = await http.get('/cash-shifts')
        return response.data
    }

    static async openShift(userId, openingAmount) {
        const response = await http.post('/cash-shifts', { userId, openingAmount })
        return response.data
    }

    static async closeShift(id, closingAmount) {
        const response = await http.put(`/cash-shifts/${id}`, { closingAmount })
        return response.data
    }

    static async getReconciliations() {
        const response = await http.get('/cash-reconciliations')
        return response.data
    }

    static async createReconciliation(cashShiftId, expectedAmount, actualAmount) {
        const response = await http.post('/cash-reconciliations', {
            cashShiftId,
            expectedAmount,
            actualAmount
        })
        return response.data
    }

    static async getSales() {
        const response = await http.get('/sales')
        return response.data
    }
}