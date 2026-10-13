import Link from "next/link";
import type { Post } from "@/lib/types/post";
import PostCard from "@/components/forum/PostCard/PostCard";
import styles from "./CommunitySection.module.css";

type CommunitySectionProps = { posts: Post[] };

export default function CommunitySection({ posts }: CommunitySectionProps) {
  return (
    <section className={styles.section} aria-labelledby="community">
      <div className={styles.header}>
        <p id="community" className={styles.title}>
          Poznaj społeczność
        </p>
        <p className={styles.subtitle}>
          Połącz się z innymi, którzy dzielą Twoją pasję
        </p>
        <Link className={styles.link} href="/forum">
          Przejdź do forum →
        </Link>
      </div>

      <div className={styles.posts}>
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}