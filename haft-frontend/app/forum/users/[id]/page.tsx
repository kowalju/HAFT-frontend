"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Button from "@/components/ui/Button/Button";
import ProfileHeader from "@/components/social/ProfileHeader/ProfileHeader";
import PatternCard from "@/components/pattern/PatternCard/PatternCard";
import { getUser, type BasicUserInfo, type UserProfile } from "@/lib/api/users";
import { sendFriendRequest, acceptFriendRequest, removeFriendship } from "@/lib/api/friends";
import { ApiError } from "@/lib/api/client";
import styles from "./users.module.css";
import { errorText, fullName } from "@/lib/format";
import { useChat } from "@/lib/chat/ChatContext";
import Link from "next/link";
import { getUserPatterns, type BasicPatternInfo } from "@/lib/api/patterns";

type FriendStatus = "none" | "sending" | "sent" | "error";

export default function UserPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<UserProfile | null>(null)
  const [error, setError] = useState("");
  const { openChat } = useChat();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [patterns, setPatterns] = useState<BasicPatternInfo[]>([]);

  useEffect(() => {
    let cancelled = false;
    getUser(id)
      .then((u) => { if (!cancelled) setUser(u); })
      .catch(() => { if (!cancelled) setError("Nie znaleziono użytkownika."); });
     getUserPatterns(id)
      .then((res) => {
        if (!cancelled) setPatterns(res.content.filter((p) => p.visibility !== "PRIVATE"));
      })
      .catch(() => { if (!cancelled) setPatterns([]); });
    return () => { cancelled = true; };
  }, [id]);

  async function run(action: () => Promise<unknown>) {
  setBusy(true);
  setActionError("");
  try {
    await action();
    setUser(await getUser(id));
  } catch (err) {
    setActionError(errorText(err));
  } finally {
    setBusy(false);
  }
}

  if (error) return <p role="alert">{error}</p>;
  if (!user) return <p>Wczytuję…</p>;

  let action = null;
switch (user.relation) {
  case "NONE":
    action = <Button variant="normal" disabled={busy}
      onClick={() => run(() => sendFriendRequest(id))}>Dodaj do znajomych</Button>;
    break;
  case "INVITE_SENT":
    action = <Button variant="logout" disabled={busy}
      onClick={() => run(() => removeFriendship(user.friendshipId!))}>Anuluj zaproszenie</Button>;
    break;
  case "INVITE_RECEIVED":
    action = <Button variant="normal" disabled={busy}
      onClick={() => run(() => acceptFriendRequest(user.friendshipId!))}>Przyjmij zaproszenie</Button>;
    break;
  case "FRIENDS":
    action = <Button variant="normal" onClick={() => openChat(user)}>Napisz wiadomość</Button>;
    break;
  case "SELF":
    action = <Link href="/dashboard/profile" className={styles.editLink}>Edytuj profil</Link>;
    break;
}

  return (
    <>
      <ProfileHeader
  name={user.username}
  subtitle={user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : undefined}
  avatarUrl={user.avatarUrl}
  action={action}
/>
{actionError && <p role="alert" className={styles.error}>{actionError}</p>}
      

      <section className={styles.patterns}>
        <h2 className={styles.patternsTitle}>Udostępnione wzory</h2>
        <div className={styles.grid}>
  {patterns.length === 0 && <p>Brak udostępnionych wzorów.</p>}
  {patterns.map((p) => (
    <PatternCard
      key={p.id}
      pattern={{ id: p.id, title: p.title, author: "", imageUrl: p.url }}
      showLike={false}
    />
  ))}
</div>
      </section>
    </>
  );
}