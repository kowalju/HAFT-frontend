"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import SidePanel from "@/components/social/SidePanel/SidePanel";
import SearchBar from "@/components/ui/SearchBar/SearchBar";
import Button from "@/components/ui/Button/Button";
import styles from "./forum.module.css";
import { useState } from "react";
import CreateGroupModal from "@/components/forum/CreateGroupModal/CreateGroupModal";
import { useAuth } from "@/lib/auth/AuthContext";

export default function ForumLayout({ children }: { children: ReactNode }) {
    const router = useRouter();
    const [createOpen, setCreateOpen] = useState(false);
    const { status, openAuth } = useAuth();

    function handleSearch(query: string) {
        if (!query) return;
        router.push(`/forum/search?q=${encodeURIComponent(query)}`);
    }

    return (
        <main className={styles.page}>
            <div className={styles.left}>
                <SidePanel />
                <Button variant="normal" onClick={() => (status === "in" ? setCreateOpen(true) : openAuth("login"))}>Utwórz nową grupę</Button>
            </div>

            <section className={styles.content}>
                <SearchBar onSearch={handleSearch} />
                {status === "loading" && <p>Wczytuję…</p>}
                {status === "out" && (
                <p className={styles.loginInfo}>
                    Forum jest dostępne po zalogowaniu.{" "}
                    <button type="button" className={styles.loginLink} onClick={() => openAuth("login")}>
                    Zaloguj się
                    </button>
                </p>
                )}
                {status === "in" && children}
            </section>
            <CreateGroupModal open={createOpen} onClose={() => setCreateOpen(false)} />
        </main>
    )
}