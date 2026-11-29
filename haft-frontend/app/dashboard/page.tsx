"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import Button from "@/components/ui/Button/Button";
import SidePanel from "@/components/social/SidePanel/SidePanel";
import styles from "./dashboard.module.css"
import Image from "next/image";

export default function DashboardPage() {
    const { status, user, signOut, openAuth } = useAuth();
    const router = useRouter();

    if(status === "loading") return null;

    if(status === "out") {
        return (
            <main>
                <p>Zaloguj się, aby zobaczyć swoje konto.</p>
            </main>
        );
    }

    async function handleLogout() {
        await signOut();
        router.push("/");
    }

    return (
    <main className={styles.page}>
        <SidePanel />

        <section className={styles.content}>
            <div className={styles.profile}>
                <Button variant="normal" className={styles.editButton} onClick={() => router.push("/dashboard/profile")}>Edytuj profil</Button>
            
                <div className={styles.names}>
                //nick
                <p className={styles.fullName}>{user?.firstName} {user?.lastName}</p>    
                </div>     
                <Image
                    src={user?.avatarUrl ?? "/avatar.svg"}
                    alt=""
                    width={112}
                    height={112}
                    unoptimized
                    className={styles.bigAvatar}
                /> 
            </div>
            <div className={styles.bottom}>
                <div className={styles.recent}>
                    <h2 className={styles.recentTitle}>Ostatnio haftowane</h2>
                    <Button variant="normal" disabled>Haftuj!</Button>
                    <div className={styles.recentImage} />
                </div>
                <div className={styles.actions}>
                    <Button variant="normal" className={styles.big} onClick={() => router.push("/dashboard/settings")}>Zarządzanie kontem</Button>
                    <div className={styles.spacer} />
                    <Button variant="normal" className={styles.big} onClick={() => router.push("/gallery/private")}>Przejdź do biblioteki</Button>
                    <Button variant="logout" className={styles.big} onClick={handleLogout}>Wyloguj</Button>
                </div>
            </div>
        </section>
    </main>
  );

}