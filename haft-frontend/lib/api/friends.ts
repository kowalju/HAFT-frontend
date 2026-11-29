import { apiFetch } from "./client";
import type { BasicUserInfo } from "./users";

export type FriendshipInfo = { friendshipId: string, friend: BasicUserInfo };
export type InvitesAndFriends = { invites: FriendshipInfo[], friends: FriendshipInfo[] };

export function getFriends() {
    return apiFetch<InvitesAndFriends>("api/friend/list");
}