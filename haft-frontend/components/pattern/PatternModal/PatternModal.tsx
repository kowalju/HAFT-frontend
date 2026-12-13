"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button/Button";
import type { BasicPatternInfo } from "@/lib/api/patterns";
import styles from "./PatternModal.module.css";
import { react, unreact } from "@/lib/api/interactions";
import { useComments } from "@/lib/useComments";
import { useAuth } from "@/lib/auth/AuthContext";
import CommentItem from "@/components/forum/CommentItem/CommentItem";
import { fullName } from "@/lib/format";
import Avatar from "@/components/ui/Avatar/Avatar";
import {  setFavourite } from "@/lib/api/patterns";


type PatternModalProps = {
    pattern: BasicPatternInfo | null;
    onClose: () => void;
    onLikeChange?: (patternId: string, liked: boolean, likes: number) => void;
    onFavouriteChange?: (patternId: string, isFavourite: boolean) => void;
}

export default function PatternModal({ pattern, onClose , onLikeChange, onFavouriteChange }: PatternModalProps) {
    const ref = useRef<HTMLDialogElement>(null);
    const [newComment, setNewComment] = useState("");
    const { status, openAuth } = useAuth();
    const { comments, error, add, reply } = useComments("patterns", status === "in" ? pattern?.id ?? null : null);
    const [liked, setLiked] = useState(pattern?.interactions.myReaction === "LOVE");
    const [likes, setLikes] = useState(pattern?.interactions.reactions.LOVE ?? 0);
    const [saved, setSaved] = useState(pattern?.isFavourite ?? false);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (pattern && !dialog.open) dialog.showModal();
        if (!pattern && dialog.open) dialog.close();
    }, [pattern]);

    async function handleComment(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!newComment.trim()) return;
        await add(newComment.trim());
        setNewComment("");
        }
    
        async function toggleLike() {
            if (!pattern) return;
            try {
                const res = liked ? await unreact("patterns", pattern.id) : await react("patterns", pattern.id);
                setLiked(res.myReaction === "LOVE");
                setLikes(res.counts.LOVE ?? 0);
                onLikeChange?.(pattern.id, res.myReaction === "LOVE", res.counts.LOVE ?? 0);
            } catch {
            }
            }

    async function toggleSaved() {
  if (!pattern) return;
  if (status !== "in") {
    openAuth("login");
    return;
  }
  try {
    const res = await setFavourite(pattern.id, !saved);
    setSaved(res.isFavourite);
    onFavouriteChange?.(pattern.id, res.isFavourite);
  } catch {
    
  }
}

    function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
        if (e.target === e.currentTarget) onClose();
    }

    return (
        <dialog ref={ref} className={styles.dialog} onClose={onClose} onClick={handleBackdropClick} aria-labelledby="pattern-title">
            {pattern && (
                <div className={styles.layout}>
                    <div className={styles.imageSide}>
                        <img src={pattern.url} alt={`Wzór: ${pattern.title}`} className={styles.image} />
                    </div>

                    <div className={styles.side}>
                        <header className={styles.header}>
                           <Avatar url={pattern.owner.avatarUrl} className={styles.avatar} />
                            <div>
                                <p className={styles.author}>{fullName(pattern.owner)}</p>
                                <h2 id="pattern-title" className={styles.title}>{pattern.title}</h2>
                            </div>
                            <button type="button" className={styles.more} aria-label="Więcej opcji">•••</button>
                        </header>

                        {status !== "in" && <p className={styles.loginInfo}>
                    Zaloguj się aby zobaczyć komentarze.{" "}
                    <button type="button" className={styles.loginLink} onClick={() => openAuth("login")}>
                    Zaloguj się
                    </button>
                </p>}
                        {error && <p role="alert" className={styles.commentText}>{error}</p>}

                        <ul className={styles.comments}>
                            {comments.map((c) => (
                            <CommentItem key={c.id} comment={c} onReply={reply} />
                            ))}
                        </ul>

                        <form className={styles.addComment} onSubmit={handleComment}>
                            <input
                                className={styles.commentInput}
                                placeholder="Dodaj komentarz..."
                                aria-label="Dodaj komentarz"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                            />
                            <button type="submit" className={styles.link}>Opublikuj</button>
                        </form>

                        <footer className={styles.footer}>
                            <Button variant="unavable" disabled className={styles.stitch}>Haftuj</Button>
                            <button type="button" className={styles.iconButton}
                                aria-label={saved ? "Usuń z zapisanych" : "Zapisz wzór"}
                                aria-pressed={saved} onClick={toggleSaved}>
                                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                                <path d="M6 3h12v18l-6-5-6 5z" stroke="currentColor" strokeWidth="1.5"
                                    fill={saved ? "currentColor" : "none"} strokeLinejoin="round" />
                                </svg>
                            </button>
                            <span className={styles.likes}>{likes}</span>
                            <button type="button" className={styles.iconButton}
                            aria-label={liked ? "Cofnij polubienie" : "Polub wzór"}
                            aria-pressed={liked} onClick={toggleLike}>
                            <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
                                <path
                                d="M12 20.5s-7.5-4.4-9.3-9.1C1.5 8.2 3.5 4.8 6.9 4.8c2.1 0 3.6 1.2 5.1 2.9 1.5-1.7 3-2.9 5.1-2.9 3.4 0 5.4 3.4 4.2 6.6-1.8 4.7-9.3 9.1-9.3 9.1z"
                                stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"
                                fill={liked ? "currentColor" : "none"}
                                />
                            </svg>
                            </button>
                        </footer>
                    </div>
                </div>
            )}
        </dialog>
    );
}