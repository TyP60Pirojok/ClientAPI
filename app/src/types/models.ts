export interface User {
    id: number;
    username: string;
    name: string;
}

export interface AuthPayload {
    username: string;
    password: string;
}

export interface LoginResponse {
    token: string;
    user: User;
}

export interface Post {
    id: number;
    title: string;
    body: string;
}

export interface CreatePostPayload {
    title: string;
    body: string;
}

export interface UpdatePostPayload {
    title: string;
    body: string;
}