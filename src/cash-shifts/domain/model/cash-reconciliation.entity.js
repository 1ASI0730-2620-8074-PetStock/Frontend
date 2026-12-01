export class CashReconciliation {
    constructor({ id, cashShiftId, expectedAmount, actualAmount, difference }) {
        this.id = id
        this.cashShiftId = cashShiftId
        this.expectedAmount = Number(expectedAmount)
        this.actualAmount = Number(actualAmount)
        this.difference = Number(difference)
    }
}