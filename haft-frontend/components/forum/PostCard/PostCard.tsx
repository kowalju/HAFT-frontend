"use client";

import Link from "next/link";
import type { Post } from "@/lib/types/post";
import styles from "./PostCard.module.css";
import { react, unreact } from "@/lib/api/interactions";
import Avatar from "@/components/ui/Avatar/Avatar";
import Image from "next/image";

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
             <Image src="/iconamoon_comment-light.svg" alt="" width={26} height={26} />
          </button>
          <button type="button" className={styles.counter}
            aria-label={liked ? "Cofnij polubienie" : "Polub post"}
            aria-pressed={liked} onClick={toggleLike}>
            {likes}
            <Image
              src={liked ? "/mdi-light_heart_full.svg" : "/mdi-light_heart.svg"}
              alt=""
              width={30}
              height={30}
            />
          </button>
        </footer>
      )}
    </article>
  );
}