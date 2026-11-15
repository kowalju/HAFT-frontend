import { apiFetch } from "./client"

export type BasicUserInfo = {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
}

export function getUser(id: string) {
    return apiFetch<BasicUserInfo>(`/api/users/${id}`);
}

export function userIdFromToken(token: string): string {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).sub
}