"use client";

import Link from "next/link";
import type { Post } from "@/lib/types/post";
import styles from "./PostCard.module.css";
import { react, unreact } from "@/lib/api/interactions";
import Avatar from "@/components/ui/Avatar/Avatar";

type PostCardProps = {
  post: Post;
  variant?: "preview" | "forum" | "full";
  onOpen?: () => void;
  onLikeChange?: (postId: string, liked: boolean, likes: number) => void;
};

export default function PostCard({ post, variant = "preview", onOpen, onLikeChange }: PostCardProps) {
  const liked = post.liked ?? false;
  const likes = post.likes ?? 0;
  const isForum = variant === "forum";
  const isFull = variant === "full";
  const showExtras = isForum || isFull;

  async function toggleLike() {
  try {
    const res = liked ? await unreact("posts", post.id) : await react("posts", post.id);
    onLikeChange?.(post.id, res.myReaction === "LOVE", res.counts.LOVE ?? 0);
  } catch {
  }
}
  

  return (
    <article className={`${styles.card} ${isFull ? styles.cardFull : ""}`}>
      <div className={styles.top}>
        <Avatar url={post.avatarUrl} className={styles.avatar} />
        <div className={styles.heading}>
          <p className={styles.meta}>
            {post.authorId ? (
              <Link href={`/forum/users/${post.authorId}`} className={styles.groupLinkName}>{post.author}</Link>
            ) : post.author}
            {post.group && (
              <>
                {" "}<strong>na grupie</strong>{" "}
                <Link href={`/forum/groups/${post.group.id}`} className={styles.groupLink}>
                  {post.group.name}
                </Link>
              </>
            )}
            {" | "}{post.date}
          </p>
          <p className={styles.title}>{post.title}</p>
        </div>
        {showExtras && (
          <button type="button" className={styles.more} aria-label="Więcej opcji">•••</button>
        )}
      </div>

      {post.content && <p className={styles.content}>{post.content}</p>}
      {post.imageUrl && (
        <img src={post.imageUrl} alt="" className={styles.image} />
      )}

      {showExtras && (
        <footer className={`${styles.footer} ${isFull ? styles.footerFull : ""}`}>
          {isForum && (
            <button type="button" className={styles.addComment} onClick={onOpen}>
            Dodaj komentarz
          </button>
          )}
          <button type="button" className={styles.counter} onClick={onOpen} aria-label="Komentarze">
            {post.comments ?? 0}
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
              <path d="M12 3.5c4.9 0 8.5 3.4 8.5 7.6s-3.6 7.6-8.5 7.6c-1.2 0-2.3-.2-3.3-.5L4 20l1.2-3.9C4 14.8 3.5 13 3.5 11.1 3.5 6.9 7.1 3.5 12 3.5z"
                stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className={styles.counter}
            aria-label={liked ? "Cofnij polubienie" : "Polub post"}
            aria-pressed={liked} onClick={toggleLike}>
            {likes}
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
              <path d="M12 20.5s-7.5-4.4-9.3-9.1C1.5 8.2 3.5 4.8 6.9 4.8c2.1 0 3.6 1.2 5.1 2.9 1.5-1.7 3-2.9 5.1-2.9 3.4 0 5.4 3.4 4.2 6.6-1.8 4.7-9.3 9.1-9.3 9.1z"
                stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"
                fill={liked ? "currentColor" : "none"} />
            </svg>
          </button>
        </footer>
      )}
    </article>
  );
}