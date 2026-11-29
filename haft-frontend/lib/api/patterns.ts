import { apiFetch } from "./client";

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
};

export type BasicPatternInfo = {
  id: string;
  title: string;
  ownerName: string;
  url: string;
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

export type Visibility = "PUBLIC" | "PRIVATE";

export function getPattern(id: string) {
  return apiFetch<PatternDetails>(`/api/patterns/${id}`);
}
export function getPatterns(page = 0, size = 12) {
  return apiFetch<PatternPage>(`/api/patterns?page=${page}&size=${size}`);
}

export function createPattern(metadata: CreatePatternMetadata, patternPng: Blob, thumbnail: Blob) {
  const form = new FormData();
  form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
  form.append("pattern", patternPng, "pattern.png");
  form.append("thumbnail", thumbnail, "thumbnail.json");

  return apiFetch<{ message: string; patternId: string }>("/api/patterns/create", {
    method: "POST",
    body: form,
  });
}

export function changePatternVisability(id: string, visibility: Visibility) {
  return apiFetch<unknown>(`/api/patterns/patch/visibility/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ visibility }),
  });
}

export function deletePattern(id: string) {
  return apiFetch<unknown>(`/api/patterns/delete/${id}`, { method: "DELETE" });
}