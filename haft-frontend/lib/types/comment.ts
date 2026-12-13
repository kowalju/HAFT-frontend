export type Comment = {
    id: string;
    author: string;
    date: string;
    content: string;
    replies?: Comment[];
    avatarUrl?: string | null;
}