"use client";

import { useEffect, useState } from "react";
import PostComposer from "@/components/forum/PostComposer/PostComposer";
import PostCard from "@/components/forum/PostCard/PostCard";
import PostModal from "@/components/forum/PostModal/PostModal";
import { createPost, getFeed, getPost, toPost } from "@/lib/api/posts";
import type { Post } from "@/lib/types/post";
import { errorText } from "@/lib/format";
import styles from "./forum.module.css";

export default function ForumPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = posts.find((p) => p.id === selectedId) ?? null;

  useEffect(() => {
    let cancelled = false;
    getFeed(page)
      .then((res) => {
        if (cancelled) return;
        const loaded = res.posts.map(toPost);
        setPosts((prev) => (page === 0 ? loaded : [...prev, ...loaded]));
        setHasNext(res.hasNext);
      })
      .catch((err) => { if (!cancelled) setError(errorText(err, "Nie udało się wczytać postów.")); });
    return () => { cancelled = true; };
  }, [page]);

  async function handlePublish(text: string, image: File | null) {
    try {
      setError("");
      const { postId } = await createPost(text, image);
      const created = await getPost(postId);
      setPosts((prev) => [toPost(created), ...prev]);
    } catch (err) {
      setError(errorText(err, "Nie udało się opublikować posta."));
    }
  }

  function handleLike(id: string, liked: boolean, likes: number) {
  setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, liked, likes } : p)));
}

  function handleCommentAdded(id: string) {
  setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, comments: (p.comments ?? 0) + 1 } : p)));
}

  return (
    <>
      <PostComposer onPublish={handlePublish} />
      {error && <p role="alert">{error}</p>}
      <div className={styles.list}>
        {posts.length === 0 && !error && <p>Nie ma jeszcze postów.</p>}
        {posts.map((p) => (
          <PostCard key={p.id} post={p} variant="forum" onOpen={() => setSelectedId(p.id)} onLikeChange={handleLike} />
        ))}
      </div>
      {hasNext && (
        <button type="button" className={styles.loginLink} onClick={() => setPage((p) => p + 1)}>
          Zobacz więcej
        </button>
      )}
      <PostModal post={selected} onClose={() => setSelectedId(null)} onLikeChange={handleLike} onCommentAdded={handleCommentAdded} />
    </>
  );
}