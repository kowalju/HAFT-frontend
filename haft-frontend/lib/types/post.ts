export type Post = {
  id: string;
  authorId?: string;
  author: string;
  date: string;
  title: string;
  content: string;
  group?: { id: string, name:string };
  imageUrl?: string;
  comments?: number;
  likes?: number;
  liked?:boolean;
};