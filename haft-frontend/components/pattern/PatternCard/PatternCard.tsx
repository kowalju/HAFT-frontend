"use client";

import type { Pattern } from "@/lib/types/pattern";
import styles from "./PatternCard.module.css"
import Image from "next/image";
import { react, unreact } from "@/lib/api/interactions";
import { useAuth } from "@/lib/auth/AuthContext";

type PatternCardProps = {
  pattern: Pattern;
  onOpen?: () => void;
  showLike?: boolean;
  onLikeChange?: (patternId: string, liked: boolean, likes: number) => void;
};

export default function PatternCard({ pattern, onOpen, showLike = true, onLikeChange }: PatternCardProps) {
  const { status, openAuth } = useAuth();
  const liked = pattern.liked ?? false;

  async function toggleLike() {
    if (status !== "in") {
      openAuth("login");
      return;
    }
    try {
      const res = liked ? await unreact("patterns", pattern.id) : await react("patterns", pattern.id);
      onLikeChange?.(pattern.id, res.myReaction === "LOVE", res.counts.LOVE ?? 0);
    } catch {

    }
  }

  return (
    <article>
        <button type="button" className={styles.pictureButton} onClick={onOpen} aria-label={`Otwórz wzór: ${pattern.title}`}>
            <div className={styles.picture}>
            <Image className={styles.image} src={pattern.imageUrl} alt="" fill unoptimized
                sizes="(min-width: 64rem) 25vw, 50vw" />
            </div>
        </button>
            <div className={styles.info}>
                <div>
                    <p className={styles.title}>{pattern.title}</p>
                    {pattern.author && <p className={styles.author}>{pattern.author}</p>}
                </div>
                {showLike && (
                    <button type="button" className={styles.like}
                        aria-label={liked ? `Cofnij polubienie: ${pattern.title}` : `Polub wzór: ${pattern.title}`}
                        aria-pressed={liked} onClick={toggleLike}>
                        <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true">
                        <path d="M12 20.5s-7.5-4.4-9.3-9.1C1.5 8.2 3.5 4.8 6.9 4.8c2.1 0 3.6 1.2 5.1 2.9 1.5-1.7 3-2.9 5.1-2.9 3.4 0 5.4 3.4 4.2 6.6-1.8 4.7-9.3 9.1-9.3 9.1z"
                            stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"
                            fill={liked ? "currentColor" : "none"} />
                        </svg>
                    </button>
                    )}
                
            </div> 
        </article>
  )
}