export class PurchaseHistoryEntry {
    constructor(id, customerId, saleId, total, purchasedAt) {
        this.id = id;
        this.customerId = customerId;
        this.saleId = saleId;
        this.total = Number(total);
        this.purchasedAt = purchasedAt;
    }
}
