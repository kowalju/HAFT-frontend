"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import SidePanel from "@/components/social/SidePanel/SidePanel";
import SearchBar from "@/components/ui/SearchBar/SearchBar";
import Button from "@/components/ui/Button/Button";
import styles from "./forum.module.css";
import { useState } from "react";
import CreateGroupModal from "@/components/forum/CreateGroupModal/CreateGroupModal";

export default function ForumLayout({ children }: { children: ReactNode }) {
    const router = useRouter();
    const [createOpen, setCreateOpen] = useState(false);

    function handleSearch(query: string) {
        if (!query) return;
        router.push(`/forum/search?q=${encodeURIComponent(query)}`);
    }

    return (
        <main className={styles.page}>
            <div className={styles.left}>
                <SidePanel />
                <Button variant="normal" onClick={() => setCreateOpen(true)}>Utwórz nową grupę</Button>
            </div>

            <section className={styles.content}>
                <SearchBar onSearch={handleSearch} />
                {children}
            </section>
            <CreateGroupModal open={createOpen} onClose={() => setCreateOpen(false)} />
        </main>
    )
}