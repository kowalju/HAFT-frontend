"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import SidePanel from "../SidePanel/SidePanel";
import Button from "@/components/ui/Button/Button";
import styles from "./ContactsDrawer.module.css";
import Image from "next/image";

export default function ContactsDrawer() {
    const [open, setOpen] = useState(false);
    const { status, openAuth } = useAuth();

    useEffect(() => {
        if (!open) return;
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    return (
        <>
            {open && <div className={styles.backdrop} onClick={() => setOpen(false)} />}

            <div className={`${styles.drawer} ${open ? styles.open : ""}`}>
                <div className={styles.panel} id="contacts-drawer" inert={!open}>
                {status === "in" ? (
                    <SidePanel />
                ) : (
                    <div className={styles.loggedOut}>
                    <p>Zaloguj się, aby zobaczyć kontakty.</p>
                    <Button variant="normal" onClick={() => openAuth("login")}>Zaloguj się</Button>
                    </div>
                )}
                </div>
                <button
                    type="button"
                    className={styles.tab}
                    aria-expanded={open}
                    aria-controls="contacts-drawer"
                    aria-label={open ? "Zamknij kontakty" : "Otwórz kontakty"}
                    onClick={() => setOpen((o) => !o)}
                >
                  <Image src="/chat intigator.svg" alt="" width={30} height={24} />
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" color="var(--color-surface-highlight"
                    className={open ? styles.chevronOpen : ""}>
                    <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>  
                </button>
            </div>
        </>
    );
}