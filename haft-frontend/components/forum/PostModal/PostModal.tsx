"use client";

import { useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal/Modal";
import PostCard from "@/components/forum/PostCard/PostCard";
import CommentItem from "@/components/forum/CommentItem/CommentItem";
import { useComments } from "@/lib/useComments";
import type { Post } from "@/lib/types/post";
import styles from "./PostModal.module.css";

type PostModalProps = {
  post: Post | null;
  onClose: () => void;
  onLikeChange?: (postId: string, liked: boolean, likes: number) => void;
  onCommentAdded?: (postId: string) => void;
};

export default function PostModal({ post, onClose, onLikeChange, onCommentAdded }: PostModalProps) {
  return (
        <Modal open={post !== null} onClose={onClose} variant="content" showClose={false}
      label={post ? `Post: ${post.title}` : undefined}>
      {post && <PostContent key={post.id} post={post} onLikeChange={onLikeChange} onCommentAdded={onCommentAdded} />}
    </Modal>
  );
}

type PostContentProps = {
  post: Post;
  onLikeChange?: PostModalProps["onLikeChange"];
  onCommentAdded?: PostModalProps["onCommentAdded"];
};

function PostContent({ post, onLikeChange, onCommentAdded }: PostContentProps) {
  const { comments, error, add, reply } = useComments("posts", post.id, () => onCommentAdded?.(post.id));
  const [text, setText] = useState("");

  async function handleComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!text.trim()) return;
    await add(text.trim());
    setText("");
  }

  return (
    <>
      <PostCard post={post} variant="full" onLikeChange={onLikeChange} />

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

      {error && <p role="alert" className={styles.error}>{error}</p>}

      <ul className={styles.comments}>
        {comments.map((c) => (
          <CommentItem key={c.id} comment={c} onReply={reply} />
        ))}
      </ul>
    </>
  );
}