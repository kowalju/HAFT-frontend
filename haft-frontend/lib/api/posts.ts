import { apiFetch } from "./client";
import type { BasicUserInfo } from "./users";
import type { InteractionStats } from "./interactions";
import type { Post } from "@/lib/types/post";
import { formatDate, fullName } from "@/lib/format";
import { uploadMedia, type MediaInfo } from "./media";

export type PostInfo = {
  id: string;
  author: BasicUserInfo;
  group: { id: string; name: string } | null;
  content: string | null;
  attachments: MediaInfo[];
  postedAt: string;
  editedAt: string | null;
  interactions: InteractionStats;
};

export type PostSlice = { posts: PostInfo[]; hasNext: boolean };

export function getFeed(page = 0, size = 20) {
  return apiFetch<PostSlice>(`/api/posts?page=${page}&size=${size}`);
}

export function getGroupPosts(groupId: string, page = 0, size = 20) {
  return apiFetch<PostSlice>(`/api/posts/group/${groupId}?page=${page}&size=${size}`);
}

export function getPost(id: string) {
  return apiFetch<PostInfo>(`/api/posts/${id}`);
}

export async function createPost(content: string, image: File | null, groupId?: string) {
  const mediaIds: string[] = [];
  if (image) {
    const media = await uploadMedia(image, "POST_ATTACHMENT");
    mediaIds.push(media.id);
  }
  return apiFetch<{ postId: string }>("/api/posts/create", {
    method: "POST",
    body: JSON.stringify({ content: content || null, groupId: groupId ?? null, mediaIds }),
  });
}

export function deletePost(id: string) {
  return apiFetch<void>(`/api/posts/${id}`, { method: "DELETE" });
}

export function toPost(p: PostInfo): Post {
  return {
    id: p.id,
    authorId: p.author.id,
    author: fullName(p.author),
    avatarUrl: p.author.avatarUrl,
    date: formatDate(p.postedAt),
    title: "",
    content: p.content ?? "",
    group: p.group ?? undefined,
    imageUrl: p.attachments.find((a) => a.kind === "IMAGE")?.url,
    comments: p.interactions.commentCount,
    likes: p.interactions.reactions.LOVE ?? 0,
    liked: p.interactions.myReaction === "LOVE",
  };
}