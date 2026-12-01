"use client"

import { useEffect, useState } from "react";
import Link from "next/link";
import { getFriends, type FriendshipInfo } from "@/lib/api/friends";
import { groups } from "@/lib/mock-data"; 
import styles from "@/components/social/SidePanel/SidePanel.module.css";
import Image from "next/image";
import { useChat } from "@/lib/chat/ChatContext";

export default function SidePanel() {
    const [friends, setFriends] = useState<FriendshipInfo[]>([]);
    const { openChat } = useChat();

    useEffect(() => {
        getFriends()
        .then((res) => setFriends(res.friends))
        .catch(() => setFriends([]));
    }, []);

    return (
        <aside className={styles.panel}>
            <h2 className={styles.heading}>Kontakty</h2>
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

            <h2 className={styles.heading}>Grupy</h2>
            <ul className={styles.list}>
                {groups.map((g) => (
                    <li key={g.id}>
                        <Link href={`/forum/groups/${g.id}`} className={styles.row}>
                            <span className={styles.avatar} />
                            <span className={styles.name}>{g.name}</span>
                            <span className={styles.members}>
                                {g.members}
                                <Image src="/user.svg" alt="" width={18} height={18} /> 
                                </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </aside>
    );
}