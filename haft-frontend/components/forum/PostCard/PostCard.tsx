import type { Post } from "@/lib/types/post";
import styles from "./PostCard.module.css";

type PostCardProps = { post: Post };

export default function PostCard({ post }: PostCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <div className={styles.avatar} aria-hidden="true" />
        <div className={styles.heading}>
          <p className={styles.meta}>
            {post.author} | {post.date}
          </p>
          <p className={styles.title}>{post.title}</p>
        </div>
      </div>
      <p className={styles.content}>{post.content}</p>
    </article>
  );
}