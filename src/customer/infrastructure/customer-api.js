import http from '@/shared/infrastructure/http-common.js';
import { CustomerAssembler } from './customer.assembler.js';
import { HistoryAssembler } from './history.assembler.js';

export class CustomerApi {
    async getCustomers() {
        const response = await http.get('/customers');
        return response.data.map(resource => CustomerAssembler.toEntityFromResource(resource));
    }

    // Every purchase of every customer; the store filters them by customer
    async getPurchaseHistory() {
        const response = await http.get('/purchase-history-entries');
        return response.data.map(resource => HistoryAssembler.toEntityFromResource(resource));
    }
}

export const customerApi = new CustomerApi();
