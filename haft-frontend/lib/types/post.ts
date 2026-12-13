export type Post = {
  id: string;
  authorId?: string;
  author: string;
  avatarUrl?: string | null;
  date: string;
  title: string;
  content: string;
  group?: { id: string, name:string };
  imageUrl?: string;
  comments?: number;
  likes?: number;
  liked?:boolean;
};