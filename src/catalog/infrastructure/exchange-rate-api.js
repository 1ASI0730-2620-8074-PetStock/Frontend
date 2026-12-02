import axios from 'axios';

// Own axios instance: requests to a third party service must not carry our token
const exchangeRateHttp = axios.create({
    baseURL: 'https://open.er-api.com/v6'
});

export class ExchangeRateApi {
    // ExchangeRate-API Open Access: rates of 1 PEN in other currencies, no API key needed
    async getPenRates() {
        const response = await exchangeRateHttp.get('/latest/PEN');
        return response.data;
    }
}

export const exchangeRateApi = new ExchangeRateApi();
