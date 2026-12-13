import { apiFetch } from "./client";
import type { BasicUserInfo } from "./users";

export type FriendshipInfo = { friendshipId: string, friend: BasicUserInfo };
export type InvitesAndFriends = { invites: FriendshipInfo[], sentInvites: FriendshipInfo[], friends: FriendshipInfo[] };

export function getFriends() {
        return apiFetch<InvitesAndFriends>("/api/friend/list");
}

export function sendFriendRequest(receiverId: string) {
  return apiFetch<{ message: string }>("/api/friend/request", {
    method: "POST",
    body: JSON.stringify({ receiverId }),
  });
}

export function acceptFriendRequest(friendshipId: string) {
  return apiFetch<{ status: string; friendshipId: string }>("/api/friend/accept", {
    method: "POST",
    body: JSON.stringify({ friendshipId }),
  });
}

export function removeFriendship(friendshipId: string) {
  return apiFetch<void>("/api/friend/remove", {
    method: "DELETE",
    body: JSON.stringify({ friendshipId }),
  });
}