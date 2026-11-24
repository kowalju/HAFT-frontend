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

export function getPattern(id: string) {
  return apiFetch<PatternDetails>(`/api/patterns/${id}`);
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