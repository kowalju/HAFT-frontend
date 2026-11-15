"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import Button from "@/components/ui/Button/Button";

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

    return (
    <main>
      <h1>Cześć{user ? `, ${user.firstName}` : ""}!</h1>
      <Button variant="dismiss" onClick={async () => { 
        await signOut();
        router.push("/");
        }}>Wyloguj się</Button>
    </main>
  );

}