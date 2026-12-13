"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { searchUsers } from "@/lib/api/users";
import type { BasicUserInfo } from "@/lib/api/users";
import styles from "./search.module.css";
import { searchGroups, type GroupInfo } from "@/lib/api/groups";
import { fullName } from "@/lib/format";
import Avatar from "@/components/ui/Avatar/Avatar";

export default function SearchPage() {
  return (
    <Suspense fallback={<p>Wczytuję…</p>}>
      <SearchResults />
    </Suspense>
  );
}

function SearchResults() {
  const q = useSearchParams().get("q") ?? "";
  const [users, setUsers] = useState<BasicUserInfo[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    setUsers([]);
    setPage(0);
  }, [q]);

  useEffect(() => {
    if (!q) return;
    let cancelled = false;
    searchUsers(q, page)
      .then((res) => {
        if (cancelled) return;
        setUsers((prev) => (page === 0 ? res.users : [...prev, ...res.users]));
        setHasNext(res.hasNext);
      })
      .catch(() => { if (!cancelled) setHasNext(false); });
    return () => { cancelled = true; };
  }, [q, page]);

  const [foundGroups, setFoundGroups] = useState<GroupInfo[]>([]);

useEffect(() => {
  if (!q) return;
  let cancelled = false;
  searchGroups(q)
    .then((res) => { if (!cancelled) setFoundGroups(res.groups); })
    .catch(() => { if (!cancelled) setFoundGroups([]); });
  return () => { cancelled = true; };
}, [q]);

  return (
    <>
      <p className={styles.phrase}>Wyniki wyszukiwania dla frazy: {q}</p>

      <section className={styles.box}>
        <h2 className={styles.boxTitle}>Osoby</h2>
        <ul className={styles.list}>
          {users.length === 0 && <li className={styles.empty}>Brak osób</li>}
          {users.map((u) => (
            <li key={u.id}>
              <Link href={`/forum/users/${u.id}`} className={styles.row}>
                <Avatar url={u.avatarUrl} className={styles.avatar} />
                {fullName(u)}
              </Link>
            </li>
          ))}
        </ul>
        {hasNext && (
          <button type="button" className={styles.more} onClick={() => setPage((p) => p + 1)}>
            Zobacz więcej →
          </button>
        )}
      </section>

      <section className={styles.box}>
        <h2 className={styles.boxTitle}>Grupy</h2>
        <ul className={styles.list}>
          {foundGroups.length === 0 && <li className={styles.empty}>Brak grup</li>}
          {foundGroups.map((g) => (
            <li key={g.id}>
              <Link href={`/forum/groups/${g.id}`} className={styles.row}>
                <Avatar url={g.avatarUrl} className={styles.avatar} />
                {g.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}