"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import PostComposer from "@/components/forum/PostComposer/PostComposer";
import PostCard from "@/components/forum/PostCard/PostCard";
import { posts as mockPost } from "@/lib/mock-data";
import type { Post } from "@/lib/types/post";
import styles from "./forum.module.css";
import PostModal from "@/components/forum/PostModal/PostModal";

export default function ForumPage() {
    const { user } = useAuth();
    //pobieranie postów z backendu
    const [posts, setPosts] = useState<Post[]>(mockPost);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const selected = posts.find((p) => p.id === selectedId) ?? null;

    function handlePublish(text: string, image: File | null) {
        //wysyłanie posta do backendu
        const newPost: Post = {
            id: crypto.randomUUID(),
            author: user ? `${user.firstName} ${user.lastName}` : "Ty",
            date: new Date().toLocaleDateString("pl-PL"),
            title: "",
            content: text,
            imageUrl: image ? URL.createObjectURL(image) : undefined,
            comments: 0,
            likes: 0,
        };
        setPosts((prev) => [newPost, ...prev]);
    }

    return (
        <>
            <PostComposer onPublish={handlePublish} />
            <div className={styles.list}>
                {posts.map((p) => (
                   <PostCard key={p.id} post={p} variant="forum" onOpen={() => setSelectedId(p.id)} />
                ))}
            </div>
            <PostModal post={selected} onClose={() => setSelectedId(null)} />
        </>
    );
}