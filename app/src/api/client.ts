import { clearAuth, getAuthHeader } from './auth';
import { ApiError } from '../types/api';
import { navigateTo } from '../router/router';

const BASE_URL = 'http://localhost:4000';

export async function request<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${BASE_URL}${endpoint}`;

    const config: RequestInit = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...getAuthHeader(),
            ...options.headers
        }
    };

    let response: Response;

    try {
        response = await fetch(url, config);
    } catch {
        throw new ApiError(0, 'Сетевая ошибка. Проверьте подключение к серверу.');
    }

    if (response.status === 401) {
        clearAuth();
        navigateTo('/login');
        throw new ApiError(401, 'Сессия истекла. Пожалуйста, войдите заново.');
    }

    if (!response.ok) {
        let message = `Ошибка ${response.status}`;

        try {
            const body: unknown = await response.json();

            if (
                typeof body === 'object' &&
                body !== null &&
                'message' in body &&
                typeof (body as { message?: unknown }).message === 'string'
            ) {
                message = (body as { message: string }).message;
            }
        } catch {
            message = `Ошибка ${response.status}`;
        }

        throw new ApiError(response.status, message);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}