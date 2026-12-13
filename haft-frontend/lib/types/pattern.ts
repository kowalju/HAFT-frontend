import type { BasicPatternInfo } from "@/lib/api/patterns";

export type LibraryPattern = BasicPatternInfo & { saved: boolean };

export type Pattern = {
  id: string;
  imageUrl: string;
  title: string;
  author: string;
  liked?: boolean;
  demo?: boolean;
};
