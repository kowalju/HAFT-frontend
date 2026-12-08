"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Button from "@/components/ui/Button/Button";
import ProfileHeader from "@/components/social/ProfileHeader/ProfileHeader";
import PatternCard from "@/components/pattern/PatternCard/PatternCard";
import { getUser, type BasicUserInfo } from "@/lib/api/users";
import { sendFriendRequest } from "@/lib/api/friends";
import { ApiError } from "@/lib/api/client";
import { pattern as mockPatterns } from "@/lib/mock-data";
import styles from "./users.module.css";

type FriendStatus = "none" | "sending" | "sent" | "error";

export default function UserPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<BasicUserInfo | null>(null);
  const [error, setError] = useState("");
  const [friendStatus, setFriendStatus] = useState<FriendStatus>("none");
  const [friendError, setFriendError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getUser(id)
      .then((u) => { if (!cancelled) setUser(u); })
      .catch(() => { if (!cancelled) setError("Nie znaleziono użytkownika."); });
    return () => { cancelled = true; };
  }, [id]);

  async function handleAddFriend() {
    setFriendStatus("sending");
    setFriendError("");
    try {
      await sendFriendRequest(id);
      setFriendStatus("sent");
    } catch (err) {
      setFriendStatus("error");
      setFriendError(
        err instanceof ApiError && err.status === 401
          ? "Zaloguj się, aby dodać znajomego."
          : err instanceof Error ? err.message : "Nie udało się wysłać zaproszenia."
      );
    }
  }

  if (error) return <p role="alert">{error}</p>;
  if (!user) return <p>Wczytuję…</p>;

  return (
    <>
      <ProfileHeader
        name={`${user.firstName} ${user.lastName}`}
        // nick jako name, a imię i nazwisko jako subtitle, gdy backend doda nick
        action={
          <Button variant="normal" onClick={handleAddFriend}
            disabled={friendStatus === "sending" || friendStatus === "sent"}>
            {friendStatus === "sent" ? "Zaproszenie wysłane" : "Dodaj do znajomych"}
          </Button>
        }
      />
      {friendError && <p role="alert" className={styles.error}>{friendError}</p>}

      <section className={styles.patterns}>
        <h2 className={styles.patternsTitle}>Udostępnione wzory</h2>
        {/*wzory osoby z API */}
        <div className={styles.grid}>
          {mockPatterns.slice(0, 2).map((p) => (
            <PatternCard key={p.id} pattern={{ ...p, author: "" }} showLike={false} />
          ))}
        </div>
      </section>
    </>
  );
}