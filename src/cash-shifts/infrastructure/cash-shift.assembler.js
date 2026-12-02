import { CashShift } from '../domain/model/cash-shift.entity.js'
import { CashReconciliation } from '../domain/model/cash-reconciliation.entity.js'

export class CashShiftAssembler {
    static toEntity(resource) {
        return new CashShift(resource)
    }

    static toEntities(resources) {
        return resources.map(resource => new CashShift(resource))
    }
}

export class CashReconciliationAssembler {
    static toEntity(resource) {
        return new CashReconciliation(resource)
    }

    static toEntities(resources) {
        return resources.map(resource => new CashReconciliation(resource))
    }
}