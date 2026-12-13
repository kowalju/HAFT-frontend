"use client";

import { useState, type FormEvent } from "react";
import type { Comment } from "@/lib/types/comment";
import styles from "./CommentItem.module.css";
import Avatar from "@/components/ui/Avatar/Avatar";

type CommentItemProps = {
    comment: Comment;
    onReply: (parentId: string, text: string) => void;
};

export default function CommentItem({ comment, onReply}: CommentItemProps) {
    const [replying, setReplying] = useState(false);
    const [text, setText] = useState("");
    const hasReplies = !!comment.replies?.length;

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!text.trim()) return;
        onReply(comment.id, text.trim());
        setText("");
        setReplying(false);
    }

    return (
        <li className={styles.item}>
            <div className={styles.row}>
                <div className={styles.avatarCol}>
                    <Avatar url={comment.avatarUrl} className={styles.avatar} />
                    {hasReplies && <span className={styles.thread} />}
                </div>
                <div className={styles.body}>
                    <div className={styles.top}>
                        <span className={styles.author}>{comment.author}</span>
                        <span className={styles.date}>{comment.date}</span>
                    </div>
                    <p className={styles.text}>{comment.content}</p>
                    <div className={styles.actions}>
                        <button type="button" className={styles.link}>Zgłoś komentarz</button>
                        <button type="button" className={styles.link} onClick={() => setReplying((r) => !r)}>Odpowiedz</button>
                    </div>

                    {replying && (
                        <form className={styles.replyForm} onSubmit={handleSubmit}>
                            <input
                                className={styles.replyInput}
                                placeholder={`Odpowiedz ${comment.author}...`}
                                aria-label="Treść odpowiedzi"
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                autoFocus
                            />
                            <button type="submit" className={styles.link}>Opublikuj</button>
                        </form>
                    )}
                </div>
            </div>

            {comment.replies && comment.replies.length > 0 && (
                <ul className={styles.replies}>
                    {comment.replies.map((r) => (
                        <CommentItem key={r.id} comment={r} onReply={onReply} />
                    ))}
                </ul>
            )}
        </li>
    );
}