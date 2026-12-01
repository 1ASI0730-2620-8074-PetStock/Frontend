/**
 * Closes the session when the web services answer 401 (missing, invalid or expired token).
 * It uses window.location instead of the router to avoid a circular import
 * (router -> identity store -> identity api -> http-common).
 */
export function registerErrorInterceptor(http) {
    http.interceptors.response.use(
        (response) => response,
        (error) => {
            const isUnauthorized = error.response?.status === 401;
            // A wrong password on the login also answers 401, but there is no session to close yet
            const isLoginRequest = error.config?.url?.startsWith('/sessions');

            if (isUnauthorized && !isLoginRequest) {
                sessionStorage.removeItem('token');
                sessionStorage.removeItem('currentUser');
                window.location.assign('/login');
            }
            return Promise.reject(error);
        }
    );
}
