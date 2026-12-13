import { apiFetch } from "./client";
import type { BasicUserInfo } from "./users";

export type GroupRole = "OWNER" | "ADMIN" | "MEMBER";

export type GroupInfo = {
  id: string;
  name: string;
  description: string | null;
  avatarUrl: string | null;
  visibility: "PUBLIC" | "PRIVATE";
  memberCount: number;
  myRole: GroupRole | null;
  createdAt: string;
};

export type GroupSlice = { groups: GroupInfo[]; hasNext: boolean };
export type GroupMember = { user: BasicUserInfo; role: GroupRole; joinedAt: string };

export function getMyGroups(page = 0, size = 50) {
  return apiFetch<GroupSlice>(`/api/groups/me?page=${page}&size=${size}`);
}

export function searchGroups(query: string, page = 0, size = 4) {
  const q = encodeURIComponent(query);
  return apiFetch<GroupSlice>(`/api/groups?query=${q}&page=${page}&size=${size}`);
}

export function getGroup(id: string) {
  return apiFetch<GroupInfo>(`/api/groups/${id}`);
}

export function createGroup(name: string, avatarMediaId?: string) {
  return apiFetch<GroupInfo>("/api/groups", {
    method: "POST",
    body: JSON.stringify({ name, description: "", visibility: "PUBLIC", avatarMediaId: avatarMediaId ?? null }),
  });
}

export function joinGroup(id: string) {
  return apiFetch<GroupInfo>(`/api/groups/${id}/join`, { method: "POST" });
}

export function leaveGroup(id: string) {
  return apiFetch<void>(`/api/groups/${id}/leave`, { method: "POST" });
}

export function getGroupMembers(id: string, page = 0, size = 50) {
  return apiFetch<{ members: GroupMember[]; hasNext: boolean }>(
    `/api/groups/${id}/members?page=${page}&size=${size}`
  );
}

export const GROUPS_CHANGED = "haft:groups-changed";

export function notifyGroupsChanged() {
  window.dispatchEvent(new Event(GROUPS_CHANGED));
}