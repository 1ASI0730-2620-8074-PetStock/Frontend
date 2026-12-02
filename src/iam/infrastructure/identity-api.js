import http from '@/shared/infrastructure/http-common.js';
import { UserAssembler } from './user.assembler.js';
import { SessionAssembler } from './session.assembler.js';
import i18n from '@/i18n.js';

// The API returns its error messages as plain text (already translated)
function getApiMessage(error, defaultMessage) {
    const data = error.response?.data;
    return typeof data === 'string' && data ? data : defaultMessage;
}

export class IdentityApi {
    async login(credentials) {
        try {
            // 1. The API checks the credentials and opens a session
            const sessionResponse = await http.post('/sessions', {
                email: credentials.email.trim().toLowerCase(),
                password: credentials.password
            });
            const session = SessionAssembler.toEntityFromResource(sessionResponse.data);

            // 2. The data of the signed in user. The store has not saved the token yet,
            //    so this request sends it by hand
            const userResponse = await http.get(`/users/${session.userId}`, {
                headers: { Authorization: `Bearer ${session.token}` }
            });
            const user = UserAssembler.toEntityFromResource(userResponse.data);

            return { user, session };
        } catch (error) {
            throw new Error(getApiMessage(error, i18n.global.t('login.error_invalid_credentials')));
        }
    }

    async register(userData) {
        const newUser = {
            firstName: userData.nombre,
            lastName: userData.apellidos,
            email: userData.correo_electronico.trim().toLowerCase(),
            password: userData.password,
            phone: userData.telefono || '',
            role: 'Administrador'
        };

        try {
            const response = await http.post('/users', newUser);
            return response.data;
        } catch (error) {
            throw new Error(getApiMessage(error, i18n.global.t('register.error_failed')));
        }
    }
}

export const identityApi = new IdentityApi();

