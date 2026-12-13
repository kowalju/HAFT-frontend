import type { Pattern } from "./types/pattern";
import type { Post } from "./types/post";

export const demoPatterns: Pattern[] = [
  { id: "demo-1", imageUrl: "/kitty.jpg", title: "Kotek", author: "HAFT", demo: true },
  { id: "demo-2", imageUrl: "/kitty.jpg", title: "Kwiaty", author: "HAFT", demo: true },
  { id: "demo-3", imageUrl: "/kitty.jpg", title: "Pejzaż", author: "HAFT", demo: true },
  { id: "demo-4", imageUrl: "/kitty.jpg", title: "Serce", author: "HAFT", demo: true },
];

export const demoPosts: Post[] = [
  {
    id: "demo-post-1",
    author: "HAFT",
    date: "13.12.2026",
    title: "",
    content: "Dziel się swoimi wzorami, pokazuj postępy i podpatruj prace innych. Załóż konto i dołącz do grup.",
  },
  {
    id: "demo-post-2",
    author: "HAFT",
    date: "13.12.2026",
    title: "",
    content: "Mój kotek. Czy nie jest słodki?",
    imageUrl: "/kitty.jpg",
  },
];

export function fillWith<T>(real: T[], demo: T[], count: number): T[] {
  return [...real, ...demo].slice(0, count);
}