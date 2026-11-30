"use client";

import { useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal/Modal";
import PostCard from "../PostCard/PostCard";
import CommentItem from "../CommentItem/CommentItem";
import { postComments } from "@/lib/mock-data";
import type { Post } from "@/lib/types/post";
import type { Comment } from "@/lib/types/comment";
import styles from "./PostModal.module.css"

type PostModalProps = {
    post: Post | null;
    onClose: () => void;
}

function newComment(text: string): Comment {
    return {
    id: crypto.randomUUID(),
    author: "Ty",
    date: new Date().toLocaleDateString("pl-PL"),
    content: text,
  };
}

function addReply(list: Comment[], parentId: string, reply: Comment): Comment[] {
  return list.map((c) => {
    if (c.id === parentId) {
      return { ...c, replies: [...(c.replies ?? []), reply] };
    }
    if (c.replies) {
      return { ...c, replies: addReply(c.replies, parentId, reply) };
    }
    return c;
  });
}

export default  function PostModal({ post, onClose}: PostModalProps) {
    //komentarza z backendu
    const [comments, setComments] = useState<Comment[]>(postComments);
    const [text, setText] = useState("");

    function handleComment(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!text.trim()) return;
        setComments((prev) => [newComment(text.trim()), ...prev]);
        setText("");
    }

    function handleReply(parentId: string, replyText: string) {
        setComments((prev) => addReply(prev, parentId, newComment(replyText)));
    }

    return (
    <Modal open={post !== null} onClose={onClose} variant="content" showClose={false}>
      {post && (
        <>
          <PostCard post={post} variant="full" />

          <form className={styles.addComment} onSubmit={handleComment}>
            <textarea
              className={styles.textarea}
              placeholder="Dodaj komentarz ..."
              aria-label="Dodaj komentarz"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className={styles.publish}>Opublikuj</button>
          </form>

          <ul className={styles.comments}>
            {comments.map((c) => (
              <CommentItem key={c.id} comment={c} onReply={handleReply} />
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}