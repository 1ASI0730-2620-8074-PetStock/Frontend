export class CashShift {
    constructor({ id, userId, openingAmount, closingAmount, status, openedAt, closedAt }) {
        this.id = id
        this.userId = userId
        this.openingAmount = Number(openingAmount)
        this.closingAmount = closingAmount === null || closingAmount === undefined
            ? null
            : Number(closingAmount)
        this.status = status
        this.openedAt = openedAt
        this.closedAt = closedAt
    }
}