import type { AuthPayload, LoginResponse, User } from '../types/models';

interface AuthState {
    token: string | null;
    user: User | null;
}

const state: AuthState = {
    token: null,
    user: null
};

const AUTH_URL = 'http://localhost:4000/auth/login';

export function getAuthHeader(): Record<string, string> {
    if (state.token !== null) {
        return { Authorization: `Bearer ${state.token}` };
    }

    return {};
}

export function isAuthenticated(): boolean {
    return state.token !== null;
}

export function getCurrentUser(): User | null {
    return state.user;
}

export function clearAuth(): void {
    state.token = null;
    state.user = null;
}

export async function login(username: string, password: string): Promise<void> {
    const payload: AuthPayload = { username, password };

    const response = await fetch(AUTH_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    let body: unknown = {};

    try {
        body = await response.json();
    } catch {
        body = {};
    }

    if (!response.ok) {
        let message = 'Ошибка входа';

        if (
            typeof body === 'object' &&
            body !== null &&
            'message' in body &&
            typeof (body as { message?: unknown }).message === 'string'
        ) {
            message = (body as { message: string }).message;
        }

        throw new Error(message);
    }

    const data = body as LoginResponse;
    state.token = data.token;
    state.user = data.user;
}

export function logout(): void {
    clearAuth();
}