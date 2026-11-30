import { apiFetch } from "./client"

export type BasicUserInfo = {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
}

export type UsersSlice = {
    users: BasicUserInfo[];
    hasNext: boolean;
};

export function getUser(id: string) {
    return apiFetch<BasicUserInfo>(`/api/users/${id}`);
}

export function userIdFromToken(token: string): string {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).sub
}

export function searchUsers(query: string, page = 0, size = 4) {
    const q = encodeURIComponent(query);
    return apiFetch<UsersSlice>(`/api/users/search?query=${q}&page=${page}&size=${size}`);
}