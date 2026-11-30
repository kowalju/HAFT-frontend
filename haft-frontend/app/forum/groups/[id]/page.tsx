"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Button from "@/components/ui/Button/Button";
import ProfileHeader from "@/components/social/ProfileHeader/ProfileHeader";
import PostComposer from "@/components/forum/PostComposer/PostComposer";
import PostCard from "@/components/forum/PostCard/PostCard";
import PostModal from "@/components/forum/PostModal/PostModal";
import { groups, posts as mockPosts } from "@/lib/mock-data";
import type { Post } from "@/lib/types/post";
import forum from "../../forum.module.css";
import styles from "./group.module.css";

export default function GroupPage() {
  const { id } = useParams<{ id: string }>();
  // dane grupy i posty
  const group = groups.find((g) => g.id === id);
  const [joined, setJoined] = useState(false);
  const [posts, setPosts] = useState<Post[]>(
    mockPosts.filter((p) => p.group?.id === id)
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = posts.find((p) => p.id === selectedId) ?? null;

  if (!group) return <p>Nie znaleziono grupy.</p>;

  function handlePublish(text: string, image: File | null) {
    if (!group) return;
    const newPost: Post = {
      id: crypto.randomUUID(),
      author: "Ty",
      date: new Date().toLocaleDateString("pl-PL"),
      title: "",
      content: text,
      imageUrl: image ? URL.createObjectURL(image) : undefined,
      group: { id: group.id, name: group.name },
      comments: 0,
      likes: 0,
    };
    setPosts((prev) => [newPost, ...prev]);
  }

  return (
    <>
      <ProfileHeader
        name={group.name}
        subtitle={
          <>
            <Image src="/user.svg" alt="" width={14} height={14} />
            {group.members + (joined ? 1 : 0)} członków
          </>
        }
        action={
          <Button variant={joined ? "logout" : "normal"} onClick={() => setJoined((j) => !j)}>
            {joined ? "Opuść grupę" : "Dołącz do grupy"}
          </Button>
        }
      />

      <div className={styles.admin}>
        <span className={styles.adminLabel}>Administrator grupy:</span>
        <span className={styles.adminAvatar} />
        <span className={styles.adminName}>John Doe</span>
      </div>

      <PostComposer onPublish={handlePublish} />

      <div className={forum.list}>
        {posts.length === 0 && <p className={styles.empty}>W tej grupie nie ma jeszcze postów.</p>}
        {posts.map((p) => (
          <PostCard key={p.id} post={p} variant="forum" onOpen={() => setSelectedId(p.id)} />
        ))}
      </div>

      <PostModal post={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}