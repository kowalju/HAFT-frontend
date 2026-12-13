import type { BasicUserInfo } from "./api/users";
import { ApiError } from "@/lib/api/client";


export function fullName(user: BasicUserInfo) {
    if (user.firstName && user.lastName) return `${user.firstName} ${user.lastName}`
    return user.username;
}

export function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("pl-PL");
}

export function errorText(err: unknown, fallback="Coś poszło nie tak :(") {
    return err instanceof Error ? err.message : fallback;
}

export function passwordErrorText(err: unknown, fallback = "Nie udało się zapisać zmian.") {
  if (err instanceof ApiError && err.status === 403) return "Nieprawidłowe hasło.";
  return errorText(err, fallback);
}