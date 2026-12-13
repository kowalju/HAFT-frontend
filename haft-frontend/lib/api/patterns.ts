import { apiFetch } from "./client";
import type { InteractionStats } from "./interactions";
import type { BasicUserInfo } from "./users";
import { uploadMedia } from "./media";

export type CreatePatternMetadata = {
  title: string;
  visibility: "PUBLIC" | "PRIVATE";
  canvasDensity: number;
  canvasWidth: number;
  canvasHeight: number;
  colorCount: number;
};

export type PatternDetails = {
  id: string;
  title: string;
  visibility: "PUBLIC" | "PRIVATE";
  canvasHeight: number;
  canvasWidth: number;
  canvasDensity: number;
  objectS3Url: { thumbnail: string; patternUrl: string };
  interactions: InteractionStats;
  creator: BasicUserInfo;
  isFavourite: boolean;
};

export type BasicPatternInfo = {
  id: string;
  title: string;
  owner: BasicUserInfo;
  url: string;
  interactions: InteractionStats;
  visibility: Visibility;
  isFavourite: boolean;
}

export type PatternPage = {
  content: BasicPatternInfo[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  }
}

export type Visibility = "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";

export type PopularityPeriod = "DAY" | "WEEK" | "MONTH" | "ALL";

export function getPattern(id: string) {
  return apiFetch<PatternDetails>(`/api/patterns/${id}`);
}
export function getPatterns(page = 0, size = 12) {
  return apiFetch<PatternPage>(`/api/patterns?page=${page}&size=${size}&sort=createdAt,desc`);
}

export async function createPattern(metadata: CreatePatternMetadata, patternPng: Blob, patternData: Blob) {
  const [image, data] = await Promise.all([
    uploadMedia(patternPng, "PATTERN_IMAGE"),
    uploadMedia(patternData, "PATTERN_DATA"),
  ]);

  return apiFetch<{ message: string; patternId: string }>("/api/patterns/create", {
    method: "POST",
    body: JSON.stringify({ ...metadata, imageMediaId: image.id, dataMediaId: data.id }),
  });
}

export function changePatternVisibility(id: string, visibility: Visibility) {
  return apiFetch<unknown>(`/api/patterns/patch/visibility/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ visibility }),
  });
}

export function deletePattern(id: string) {
  return apiFetch<unknown>(`/api/patterns/delete/${id}`, { method: "DELETE" });
}

export function getMyPatterns(page = 0, size = 48) {
  return apiFetch<PatternPage>(`/api/patterns/my?page=${page}&size=${size}&sort=createdAt,desc`);
}

export function getFavouritePatterns(page = 0, size = 48) {
  return apiFetch<PatternPage>(`/api/patterns/favourites?page=${page}&size=${size}`);
}

export function getPopularPatterns(page = 0, size = 12, period: PopularityPeriod = "WEEK") {
  return apiFetch<PatternPage>(`/api/patterns/popular?period=${period}&page=${page}&size=${size}`);
}

type RecommendedPage = Omit<PatternPage, "content"> & {
  content: { pattern: BasicPatternInfo; reason: string }[];
};

export async function getRecommendedPatterns(page = 0, size = 12): Promise<PatternPage> {
  const res = await apiFetch<RecommendedPage>(`/api/patterns/for-you?page=${page}&size=${size}`);
  return { ...res, content: res.content.map((r) => r.pattern) };
}

export function getUserPatterns(userId: string, page = 0, size = 12) {
  return apiFetch<PatternPage>(`/api/patterns/user/${userId}?page=${page}&size=${size}&sort=createdAt,desc`);
}

export function setFavourite(id: string, favourite: boolean) {
  return apiFetch<{ patternId: string; isFavourite: boolean }>(`/api/patterns/${id}/favourite`, {
    method: favourite ? "PUT" : "DELETE",
  });
}