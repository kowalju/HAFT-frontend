"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getMyGroups, GROUPS_CHANGED, type GroupInfo } from "@/lib/api/groups";
import { useAuth } from "@/lib/auth/AuthContext";
import { useChat } from "@/lib/chat/ChatContext";
import styles from "./SidePanel.module.css";
import { getFriends, acceptFriendRequest, removeFriendship, type FriendshipInfo } from "@/lib/api/friends";
import { fullName } from "@/lib/format";
import Avatar from "@/components/ui/Avatar/Avatar";
import { getOnlineUsers } from "@/lib/api/users";

type SidePanelProps = { showGroups?: boolean };

export default function SidePanel({ showGroups = true }: SidePanelProps) {
  const { status } = useAuth();
  const { openChat, unread } = useChat();
  const [friends, setFriends] = useState<FriendshipInfo[]>([]);
  const [invites, setInvites] = useState<FriendshipInfo[]>([]);
  const [groups, setGroups] = useState<GroupInfo[]>([]);
  const [sentInvites, setSentInvites] = useState<FriendshipInfo[]>([]);

  useEffect(() => {
    if (status !== "in") return;
    getFriends()
      .then((res) => {
        setFriends(res.friends ?? []);
        setInvites(res.invites ?? []);
        setSentInvites(res.sentInvites ?? []);
      })
      .catch(() => setFriends([]));
  }, [status]);

  useEffect(() => {
    if (status !== "in" || !showGroups) return;

    function loadGroups() {
      getMyGroups()
        .then((res) => setGroups(res.groups))
        .catch(() => setGroups([]));
    }

    loadGroups();
    window.addEventListener(GROUPS_CHANGED, loadGroups);
    return () => window.removeEventListener(GROUPS_CHANGED, loadGroups);
  }, [status, showGroups]);

  const [online, setOnline] = useState<Set<string>>(new Set());

useEffect(() => {
  if (status !== "in" || friends.length === 0) return;
  const ids = friends.map((f) => f.friend.id);

  function check() {
    getOnlineUsers(ids)
      .then((res) => setOnline(new Set(res.online)))
      .catch(() => {});
  }

  check();
  const timer = setInterval(check, 30_000);
  return () => clearInterval(timer);
}, [status, friends]);

    async function handleAccept(invite: FriendshipInfo) {
  try {
    await acceptFriendRequest(invite.friendshipId);
    setInvites((prev) => prev.filter((i) => i.friendshipId !== invite.friendshipId));
    setFriends((prev) => [...prev, invite]);
  } catch {
  }
}

async function handleDecline(invite: FriendshipInfo) {
  try {
    await removeFriendship(invite.friendshipId);
    setInvites((prev) => prev.filter((i) => i.friendshipId !== invite.friendshipId));
  } catch {
  
  }
}

async function handleCancelSent(invite: FriendshipInfo) {
  try {
    await removeFriendship(invite.friendshipId);
    setSentInvites((prev) => prev.filter((i) => i.friendshipId !== invite.friendshipId));
  } catch {
  }
}

  return (
    <aside className={styles.panel}>
      <h2 className={styles.heading}>Kontakty</h2>
      {(invites.length > 0 || sentInvites.length > 0) && (
  <div className={styles.invites}>
    {invites.length > 0 && (
      <>
        <p className={styles.subheading}>Zaproszenia ({invites.length})</p>
        <ul className={styles.inviteList}>
          {invites.map((invite) => (
            <li key={invite.friendshipId} className={styles.inviteRow}>
              <Avatar url={invite.friend.avatarUrl} className={styles.avatar} />
              <span className={styles.name}>{fullName(invite.friend)}</span>
              <button type="button" className={`${styles.round} ${styles.accept}`}
                aria-label={`Przyjmij zaproszenie od ${fullName(invite.friend)}`}
                onClick={() => handleAccept(invite)}>
                ✓
              </button>
              <button type="button" className={styles.round}
                aria-label={`Odrzuć zaproszenie od ${fullName(invite.friend)}`}
                onClick={() => handleDecline(invite)}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      </>
    )}

    {sentInvites.length > 0 && (
      <>
        <p className={styles.subheading}>Wysłane ({sentInvites.length})</p>
        <ul className={styles.inviteList}>
          {sentInvites.map((invite) => (
            <li key={invite.friendshipId} className={styles.inviteRow}>
              <Avatar url={invite.friend.avatarUrl} className={styles.avatar} />
              <span className={styles.name}>{fullName(invite.friend)}</span>
              <button type="button" className={styles.round}
                aria-label={`Anuluj zaproszenie do ${fullName(invite.friend)}`}
                onClick={() => handleCancelSent(invite)}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      </>
    )}
  </div>
)}
      <ul className={styles.list}>
        {friends.length === 0 && <li className={styles.empty}>Brak znajomych</li>}
        {friends.map(({ friendshipId, friend }) => (
          <li key={friendshipId}>
            <button type="button" className={styles.row} onClick={() => openChat(friend)}>
                            <Avatar url={friend.avatarUrl} className={styles.avatar} />
              <span className={styles.name}>{fullName(friend)}</span>
                                            {unread[friend.id] > 0 && (
                <span className={styles.badge} aria-label={`${unread[friend.id]} nowe wiadomości`}>
                  <span className={styles.envelope} aria-hidden="true">✉</span>
                  {unread[friend.id]}
                </span>
              )}
<span className={`${styles.dot} ${online.has(friend.id) ? styles.online : ""}`}
  aria-label={online.has(friend.id) ? "online" : "offline"} />
            </button>
          </li>
        ))}
      </ul>

      {showGroups && (
        <>
          <h2 className={styles.heading}>Grupy</h2>
          <ul className={styles.list}>
            {groups.length === 0 && <li className={styles.empty}>Nie należysz do żadnej grupy</li>}
            {groups.map((g) => (
              <li key={g.id}>
                <Link href={`/forum/groups/${g.id}`} className={styles.row}>
                                    <Avatar url={g.avatarUrl} className={styles.avatar} />
                  <span className={styles.name}>{g.name}</span>
                  <span className={styles.members}>
                    {g.memberCount}
                    <Image src="/user.svg" alt="" width={18} height={18} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </aside>
  );
}