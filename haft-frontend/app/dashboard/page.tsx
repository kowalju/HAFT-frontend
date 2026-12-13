"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import Button from "@/components/ui/Button/Button";
import SidePanel from "@/components/social/SidePanel/SidePanel";
import styles from "./dashboard.module.css"
import Image from "next/image";
import { fullName } from "@/lib/format";
import EmailVerifyBanner from "@/components/account/EmailVerifyBanner/EmailVerifyBanner";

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
        <EmailVerifyBanner />
        <SidePanel />

        <section className={styles.content}>
            <div className={styles.profile}>
                                <div className={styles.profileButtons}>
                    <Button variant="normal" onClick={() => router.push("/dashboard/profile")}>Edytuj profil</Button>
                    <Button variant="normal" onClick={() => router.push("/dashboard/settings")}>Zarządzanie kontem</Button>
                </div>
            
                <div className={styles.names}>
                {user?.username}
                <p className={styles.fullName}>{user && fullName(user)}</p>  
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
                
                                        <div className={styles.actions}>
                <Button variant="normal" className={styles.big} onClick={() => router.push("/create")}>Stwórz wzór</Button>
                <Button variant="normal" className={styles.big} onClick={() => router.push("/gallery/private")}>Przejdź do biblioteki</Button>
            </div>
            <div className={styles.logoutRow}>
                <Button variant="logout" className={styles.logout} onClick={handleLogout}>Wyloguj</Button>
            </div>
            </div>
        </section>
    </main>
  );

}