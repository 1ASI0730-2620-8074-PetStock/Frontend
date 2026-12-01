import { PurchaseHistoryEntry } from '../domain/model/purchase-history.entity.js';

export class HistoryAssembler {
    static toEntityFromResource(resource) {
        return new PurchaseHistoryEntry(
            resource.id,
            resource.customerId,
            resource.saleId,
            resource.total,
            resource.purchasedAt
        );
    }
}
