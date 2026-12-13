"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Button from "@/components/ui/Button/Button";
import ProfileHeader from "@/components/social/ProfileHeader/ProfileHeader";
import PostComposer from "@/components/forum/PostComposer/PostComposer";
import PostCard from "@/components/forum/PostCard/PostCard";
import PostModal from "@/components/forum/PostModal/PostModal";
import {
  getGroup, getGroupMembers, joinGroup, leaveGroup, notifyGroupsChanged,
  type GroupInfo, type GroupMember,
} from "@/lib/api/groups";
import { createPost, getGroupPosts, getPost, toPost } from "@/lib/api/posts";
import type { Post } from "@/lib/types/post";
import { errorText, fullName } from "@/lib/format";
import forum from "../../forum.module.css";
import styles from "./group.module.css";
import Avatar from "@/components/ui/Avatar/Avatar";
import Link from "next/link";

export default function GroupPage() {
  const { id } = useParams<{ id: string }>();
  const [group, setGroup] = useState<GroupInfo | null>(null);
  const [owner, setOwner] = useState<GroupMember | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = posts.find((p) => p.id === selectedId) ?? null;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const g = await getGroup(id);
        if (cancelled) return;
        setGroup(g);
        const [members, groupPosts] = await Promise.all([getGroupMembers(id), getGroupPosts(id)]);
        if (cancelled) return;
        setOwner(members.members.find((m) => m.role === "OWNER") ?? null);
        setPosts(groupPosts.posts.map(toPost));
      } catch (err) {
        if (!cancelled) setError(errorText(err, "Nie znaleziono grupy."));
      }
    }

    load();
    return () => { cancelled = true; };
  }, [id]);

  if (error && !group) return <p role="alert">{error}</p>;
  if (!group) return <p>Wczytuję…</p>;

  const isMember = group.myRole !== null;

  async function handleJoin() {
    setActionError("");
    try {
      setGroup(await joinGroup(id));
      notifyGroupsChanged();
    } catch (err) {
      setActionError(errorText(err));
    }
  }

  async function handleLeave() {
    setActionError("");
    try {
      await leaveGroup(id);
      setGroup((g) => g && { ...g, myRole: null, memberCount: g.memberCount - 1 });
      notifyGroupsChanged();
    } catch (err) {
      setActionError(errorText(err));
    }
  }

  async function handlePublish(text: string, image: File | null) {
    setActionError("");
    try {
      const { postId } = await createPost(text, image, id);
      const created = await getPost(postId);
      setPosts((prev) => [toPost(created), ...prev]);
    } catch (err) {
      setActionError(errorText(err, "Nie udało się opublikować posta."));
    }
  }

  let action = null;
  if (group.myRole === "MEMBER" || group.myRole === "ADMIN") {
    action = <Button variant="logout" onClick={handleLeave}>Opuść grupę</Button>;
  } else if (!isMember && group.visibility === "PUBLIC") {
    action = <Button variant="normal" onClick={handleJoin}>Dołącz do grupy</Button>;
  }

   function handleLike(id: string, liked: boolean, likes: number) {
  setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, liked, likes } : p)));
}

  function handleCommentAdded(id: string) {
  setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, comments: (p.comments ?? 0) + 1 } : p)));
}

  return (
    <>
      <ProfileHeader
        name={group.name}
        subtitle={
          <>
            <Image src="/user.svg" alt="" width={18} height={18} />
            {group.memberCount} członków
          </>
        }
        action={action}
        avatarUrl={group.avatarUrl}
      />
      {actionError && <p role="alert" className={styles.empty}>{actionError}</p>}

            {owner && (
        <div className={styles.admin}>
          <span className={styles.adminLabel}>Administrator grupy:</span>
          <Link href={`/forum/users/${owner.user.id}`} className={styles.adminLink}>
            <Avatar url={owner.user.avatarUrl} className={styles.adminAvatar} />
            <span className={styles.adminName}>{fullName(owner.user)}</span>
          </Link>
        </div>
      )}

      {isMember && <PostComposer onPublish={handlePublish} />}

      <div className={forum.list}>
        {posts.length === 0 && <p className={styles.empty}>W tej grupie nie ma jeszcze postów.</p>}
        {posts.map((p) => (
          <PostCard key={p.id} post={p} variant="forum" onOpen={() => setSelectedId(p.id)} onLikeChange={handleLike} />
        ))}
      </div>

      <PostModal post={selected} onClose={() => setSelectedId(null)} onLikeChange={handleLike} onCommentAdded={handleCommentAdded} />
    </>
  );
}