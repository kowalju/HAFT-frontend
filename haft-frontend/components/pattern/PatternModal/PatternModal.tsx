"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button/Button";
import type { BasicPatternInfo } from "@/lib/api/patterns";
import { comments as mockComments  } from "@/lib/mock-data";
import type { Comment } from "@/lib/types/comment";
import styles from "./PatternModal.module.css";

type PatternModalProps = {
    pattern: BasicPatternInfo | null;
    onClose: () => void;
}

export default function PatternModal({ pattern, onClose }: PatternModalProps) {
    const ref = useRef<HTMLDialogElement>(null);
    const [comments, setComments] = useState<Comment[]>(mockComments);
    const [newComment, setNewComment] = useState("");
    const [liked, setLiked] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (pattern && !dialog.open) dialog.showModal();
        if (!pattern && dialog.open) dialog.close();
    }, [pattern]);

    function handleComment(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!newComment.trim()) return;
        //wysyłanie komentarza do api
        setComments ((prev) => [
            ...prev,
            {
                id: crypto.randomUUID(),
                author: "Ty",
                date: new Date().toLocaleDateString("pl-PL"),
                content: newComment.trim(),
            },
        ]);
        setNewComment("");
    }

    function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
        if (e.target === e.currentTarget) onClose();
    }

    const likes = 2137 + (liked ? 1 : 0);
    //liczba polubień

    return (
        <dialog ref={ref} className={styles.dialog} onClose={onClose} onClick={handleBackdropClick} aria-labelledby="pattern-title">
            {pattern && (
                <div className={styles.layout}>
                    <div className={styles.imageSide}>
                        <img src={pattern.url} alt={`Wzór: ${pattern.title}`} className={styles.image} />
                    </div>

                    <div className={styles.side}>
                        <header className={styles.header}>
                            <span className={styles.avatar} />
                            <div>
                                <p className={styles.author}>{pattern.ownerName}</p>
                                <h2 id="pattern-title" className={styles.title}>{pattern.title}</h2>
                            </div>
                            <button type="button" className={styles.more} aria-label="Więcej opcji">•••</button>
                        </header>

                        <ul className={styles.comments}>
                            {comments.map((c) => (
                                <li key={c.id} className={styles.comment}>
                                    <span className={styles.avatar} />
                                    <div className={styles.commentBody}>
                                        <div className={styles.commentTop}>
                                            <span className={styles.commentAuthor}>{c.author}</span>
                                            <span>{c.date}</span>
                                        </div>
                                        <p className={styles.commentText}>{c.content}</p>
                                        <div className={styles.commentActions}>
                                            <button type="button" className={styles.link}>Zgłoś komentarz</button>
                                            <button type="button" className={styles.link}>Odpowiedz</button>
                                        </div>
                                    </div>
                                </li>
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
                            <Button variant="normal" className={styles.stitch}>Haftuj</Button>
                            <button type="button" className={styles.iconButton}
                                aria-label={saved ? "Usuń z zapisanych" : "Zapisz wzór"}
                                aria-pressed={saved} onClick={() => setSaved((s) => !s)}>
                                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                                <path d="M6 3h12v18l-6-5-6 5z" stroke="currentColor" strokeWidth="1.5"
                                    fill={saved ? "currentColor" : "none"} strokeLinejoin="round" />
                                </svg>
                            </button>
                            <span className={styles.likes}>{likes}</span>
                            <button type="button" className={styles.iconButton}
                            aria-label={liked ? "Cofnij polubienie" : "Polub wzór"}
                            aria-pressed={liked} onClick={() => setLiked((l) => !l)}>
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