"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getMyGroups, GROUPS_CHANGED, type GroupInfo } from "@/lib/api/groups";
import { useAuth } from "@/lib/auth/AuthContext";
import { useChat } from "@/lib/chat/ChatContext";
import styles from "./SidePanel.module.css";
import { getFriends, acceptFriendRequest, removeFriendship, type FriendshipInfo } from "@/lib/api/friends";

type SidePanelProps = { showGroups?: boolean };

export default function SidePanel({ showGroups = true }: SidePanelProps) {
  const { status } = useAuth();
  const { openChat } = useChat();
  const [friends, setFriends] = useState<FriendshipInfo[]>([]);
  const [invites, setInvites] = useState<FriendshipInfo[]>([]);
  const [groups, setGroups] = useState<GroupInfo[]>([]);

  useEffect(() => {
    if (status !== "in") return;
    getFriends()
      .then((res) => {
        setFriends(res.friends);
        setInvites(res.invites);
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

  return (
    <aside className={styles.panel}>
      <h2 className={styles.heading}>Kontakty</h2>
      {invites.length > 0 && (
  <div className={styles.invites}>
    <p className={styles.subheading}>Zaproszenia ({invites.length})</p>
    <ul className={styles.inviteList}>
      {invites.map((invite) => (
        <li key={invite.friendshipId} className={styles.inviteRow}>
          <span className={styles.avatar} />
          <span className={styles.name}>
            {invite.friend.firstName} {invite.friend.lastName}
          </span>
          <button type="button" className={`${styles.round} ${styles.accept}`}
            aria-label={`Przyjmij zaproszenie od ${invite.friend.firstName}`}
            onClick={() => handleAccept(invite)}>
            ✓
          </button>
          <button type="button" className={styles.round}
            aria-label={`Odrzuć zaproszenie od ${invite.friend.firstName}`}
            onClick={() => handleDecline(invite)}>
            ✕
          </button>
        </li>
      ))}
    </ul>
  </div>
)}
      <ul className={styles.list}>
        {friends.length === 0 && <li className={styles.empty}>Brak znajomych</li>}
        {friends.map(({ friendshipId, friend }) => (
          <li key={friendshipId}>
            <button type="button" className={styles.row} onClick={() => openChat(friend)}>
              <span className={styles.avatar} />
              <span className={styles.name}>{friend.firstName} {friend.lastName}</span>
              <span className={styles.dot} />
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
                  <span className={styles.avatar} />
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