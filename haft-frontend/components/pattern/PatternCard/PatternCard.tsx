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
                         <Image
              src={liked ? "/mdi-light_heart_full.svg" : "/mdi-light_heart.svg"}
              alt=""
              width={33}
              height={33}
            />
                    </button>
                    )}
                
            </div> 
        </article>
  )
}