import { apiFetch } from "./client";
import type { MediaInfo } from "./media";

export type ChatMessage = {
  id: string;
  chatRoomId: string;
  senderId: string;
  content: string | null;
  attachments: MediaInfo[];
  createdAt: string;
};

export type ChatRoomSummary = {
  roomId: string;
  type: string;
  name: string | null;
  lastMessageAt: string | null;
  lastReadAt: string | null;
};

export function openDirectChat(otherUserId: string) {
  return apiFetch<{ chatRoomId: string; type: string }>("/api/chats/direct", {
    method: "POST",
    body: JSON.stringify({ otherUserID: otherUserId }),
  });
}

export function getChatMessages(chatId: string, size = 30) {
  return apiFetch<{ messages: ChatMessage[]; hasNext: boolean }>(
    `/api/chats/${chatId}/messages?size=${size}`
  );
}

export function sendChatMessage(chatId: string, message: string, mediaIds: string[] = []) {
  return apiFetch<ChatMessage>(`/api/chats/${chatId}/message`, {
    method: "POST",
    body: JSON.stringify({ message, mediaIds }),
  });
}

export function markChatRead(chatId: string) {
  return apiFetch<void>(`/api/chats/${chatId}/read`, { method: "PATCH" });
}

export function getMyChats() {
  return apiFetch<{ rooms: ChatRoomSummary[]; hasNext: boolean }>("/api/chats");
}