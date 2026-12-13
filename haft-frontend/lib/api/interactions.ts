import { apiFetch } from "./client";
import type { BasicUserInfo } from "./users";
import type { Comment } from "@/lib/types/comment";
import { formatDate, fullName } from "@/lib/format";

export type ReactionType = "LOVE";

export type InteractionStats = {
  reactions: Partial<Record<ReactionType, number>>;
  myReaction: ReactionType | null;
  commentCount: number;
};

export type ReactionSummary = {
  counts: Partial<Record<ReactionType, number>>;
  myReaction: ReactionType | null;
};

export type CommentInfo = {
  id: string;
  parentId: string | null;
  author: BasicUserInfo;
  content: string;
  replyCount: number;
  createdAt: string;
  editedAt: string | null;
};

export type CommentTarget = "posts" | "patterns";

export function react(target: CommentTarget, id: string) {
  return apiFetch<ReactionSummary>(`/api/${target}/${id}/reaction`, {
    method: "PUT",
    body: JSON.stringify({ type: "LOVE" }),
  });
}

export function unreact(target: CommentTarget, id: string) {
  return apiFetch<ReactionSummary>(`/api/${target}/${id}/reaction`, { method: "DELETE" });
}

export function getComments(target: CommentTarget, id: string, size = 50) {
  return apiFetch<{ comments: CommentInfo[]; hasNext: boolean }>(
    `/api/${target}/${id}/comments?size=${size}`
  );
}

export function addComment(target: CommentTarget, id: string, content: string) {
  return apiFetch<CommentInfo>(`/api/${target}/${id}/comments`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export function getReplies(commentId: string, size = 50) {
  return apiFetch<{ comments: CommentInfo[]; hasNext: boolean }>(
    `/api/comments/${commentId}/replies?size=${size}`
  );
}

export function addReply(commentId: string, content: string) {
  return apiFetch<CommentInfo>(`/api/comments/${commentId}/replies`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export function toComment(c: CommentInfo): Comment {
  return {
    id: c.id,
    author: fullName(c.author),
    date: formatDate(c.createdAt),
    content: c.content,
    avatarUrl: c.author.avatarUrl,
  };
}