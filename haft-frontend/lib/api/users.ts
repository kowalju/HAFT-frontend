import { apiFetch } from "./client";
import type { Visibility } from "./patterns";

export type BasicUserInfo = {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
}

export type UsersSlice = {
    users: BasicUserInfo[];
    hasNext: boolean;
};

export type FriendshipRelation = "SELF" | "NONE" | "FRIENDS" | "INVITE_SENT" | "INVITE_RECEIVED";

export type UserProfile = BasicUserInfo & {
  relation: FriendshipRelation;
  friendshipId: string | null;
};

export type MyProfile = {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  visibility: Visibility;
  showRealName: boolean;
  emailVerified: boolean;
  deletionScheduledAt: string | null;
};

export type ProfileChanges = {
  password: string;
  newPassword?: string;
  email?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  visibility?: Visibility;
  showRealName?: boolean;
  avatarMediaId?: string;
};

export function getUser(id: string) {
  return apiFetch<UserProfile>(`/api/users/${id}`);
}

export function userIdFromToken(token: string): string {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).sub
}

export function searchUsers(query: string, page = 0, size = 4) {
    const q = encodeURIComponent(query);
    return apiFetch<UsersSlice>(`/api/users/search?query=${q}&page=${page}&size=${size}`);
}

export function getMyProfile() {
  return apiFetch<MyProfile>("/api/users/me");
}

export function updateProfile(changes: ProfileChanges) {
  return apiFetch<{ userId: string }>("/api/auth/edit", {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function requestAccountDeletion(password: string) {
  return apiFetch<{ message: string; deletionScheduledAt: string }>("/api/users/me/deletion", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
}

export function cancelAccountDeletion() {
  return apiFetch<{ message: string }>("/api/users/me/deletion", { method: "DELETE" });
}

export function getOnlineUsers(ids: string[]) {
  const query = ids.map((id) => `ids=${id}`).join("&");
  return apiFetch<{ online: string[] }>(`/api/users/online?${query}`);
}