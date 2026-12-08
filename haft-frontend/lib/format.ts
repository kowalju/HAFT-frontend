import type { BasicUserInfo } from "./api/users";

export function fullName(user: BasicUserInfo) {
    return `${user.firstName} ${user.lastName}`;
}

export function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("pl-PL");
}

export function errorText(err: unknown, fallback="Coś poszło nie tak :(") {
    return err instanceof Error ? err.message : fallback;
}