"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import Button from "@/components/ui/Button/Button";
import Toggle from "@/components/ui/Toggle/Toggle";
import ConfirmDialog from "@/components/ui/ConfirmDialog/ConfirmDialog";
import styles from "./settings.module.css"

export default function SettingsPage() {
    const { status, openAuth } = useAuth();
    const router = useRouter();
    const [isPrivate, setIsPrivate] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

    if (status === "loading") return null;
    if (status === "out") {
        return (
            <main className={styles.page}>
                <Button variant="normal" onClick={() => openAuth("login")}>Zaloguj się</Button>
            </main>
        );
    }

    function handleSave() {
        //zapis widoczności profilu
        router.push("/dashboard");
    }

    function handleDelete() {
        //usunięcie konta
        setConfirmOpen(false);
    }

    return (
        <main className={styles.page}>
            <div className={styles.box}>
                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Widoczność profilu</h2>
                    <div className={styles.cardBody}>
                        <Toggle checked={isPrivate} onChange={setIsPrivate} leftLabel="Profil publiczny" rightLabel="Profil prywatny" />
                    </div>
                </section>

                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Usuwanie konta</h2>
                    <div className={styles.cardBody}>
                        <Button variant="dismiss" onClick={() => setConfirmOpen(true)}>Usuń konto</Button>
                        <p className={styles.note}>Ta akcja jest nie odwracalna.</p>
                    </div>
                </section>

                <Button variant="normal" onClick={handleSave}>Zapisz zmiany</Button>
                <Button variant="dismiss" onClick={() => router.push("/dashboard")}>Anuluj</Button>
            </div>

            <ConfirmDialog
            open={confirmOpen}
            question="Czy na pewno chcesz usunąć konto?"
            onConfirm={handleDelete}
            onClose={() => setConfirmOpen(false)} />
        </main>
    );
}