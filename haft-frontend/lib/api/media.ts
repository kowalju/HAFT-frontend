import { apiFetch } from "./client";

export type MediaPurpose =
  | "AVATAR"
  | "GROUP_AVATAR"
  | "POST_ATTACHMENT"
  | "CHAT_ATTACHMENT"
  | "PATTERN_IMAGE"
  | "PATTERN_DATA";

  export type MediaInfo = {
    id: string;
    kind: "IMAGE" | "VIDEO" | "DATA";
    contentType: string;
    size: number;
    url: string;
  }

  type UploadTicket = {
    mediaId: string;
    uploadUrl: string;
    method: string;
    headres: Record<string, string>
    expiresAt: string;
  }

  export async function uploadMedia(file: Blob, purpose: MediaPurpose): Promise<MediaInfo> {
  const ticket = await apiFetch<UploadTicket>("/api/media/uploads", {
    method: "POST",
    body: JSON.stringify({ purpose, contentType: file.type, size: file.size }),
  });

  const put = await fetch(ticket.uploadUrl, {
    method: ticket.method || "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!put.ok) throw new Error("Nie udało się wysłać pliku.");

  return apiFetch<MediaInfo>(`/api/media/${ticket.mediaId}/complete`, { method: "POST" });
}
