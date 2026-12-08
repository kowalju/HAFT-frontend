export type Pattern = {
  id: string;
  imageUrl: string;
  title: string;
  author: string;
  liked?: boolean;
};

export type LibraryPattern = {
  id: string;
  title: string;
  url: string;
  ownerName: string;
  visibility: "PUBLIC" | "PRIVATE";
  saved: boolean;
};