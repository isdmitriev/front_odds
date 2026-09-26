import {NavigateFunction} from 'react-router-dom';

export class ApiClient {
    private navigate: NavigateFunction;

    constructor(navigate: NavigateFunction) {
        this.navigate = navigate;
    }

    // Вспомогательный метод проверки токена
    private getValidToken(): string | null {
        const token = localStorage.getItem('access_token');

        if (!token || token === 'null' || token === 'undefined') {
            this.navigate('/login', {replace: true});
            return null;
        }

        return token;
    }

    // Общий метод для выполнения запросов
    async request<T>(url: string, options: RequestInit = {}): Promise<T | null> {
        const token = this.getValidToken();

        // Если токена нет, getValidToken перенаправит на /login, а запрос отменяем
        if (!token) {
            return null;
        }

        const response = await fetch(url, {
            ...options,
            headers: {
                ...options.headers,
                Authorization: `Bearer ${token}`,
            },
        });

        if (response.status === 401) {
            this.navigate('/login', {replace: true});
            return null;
        }

        return response.json();
    }

    public async getResponseData<T>(url: string, navigator: NavigateFunction): Promise<T | null> {
        const token = localStorage.getItem('access_token');

        // Очищаем локальное хранилище, если токена нет или он был записан как строка "null"/"undefined"
        if (!token || token === 'null' || token === 'undefined') {
            localStorage.removeItem('access_token');
            navigator('/login', {replace: true});
            return null;
        }

        const options: RequestInit = {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true',
            },
        };

        try {
            const response = await fetch(url, options);

            if (response.ok) { // Покрывает весь диапазон статусов 200–299
                const data: T = await response.json();
                return data;
            }

            if (response.status === 401) {
                localStorage.removeItem('access_token');
                navigator('/login');
                return null;
            }

            // Явная обработка остальных HTTP-ошибок (403, 404, 500 и т.д.)
            navigator('/error');
            return null;
        } catch (error) {
            // Сюда попадем при сетевой ошибке или сбое парсинга JSON
            navigator('/error');
            return null;
        }
    }

    public async getResponse<T>(url: string,): Promise<T | null> {

        // Очищаем локальное хранилище, если токена нет или он был записан как строка "null"/"undefined"


        const options: RequestInit = {
            headers: {

                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true',
            },
        };

        try {
            const response = await fetch(url, options);

            if (response.ok) { // Покрывает весь диапазон статусов 200–299
                const data: T = await response.json();
                return data;
            }

            if (response.status === 401) {

                return null;
            }

            // Явная обработка остальных HTTP-ошибок (403, 404, 500 и т.д.)

            return null;
        } catch (error) {
            // Сюда попадем при сетевой ошибке или сбое парсинга JSON

            return null;
        }
    }


}