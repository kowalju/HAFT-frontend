"use client"

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import TextField from "@/components/ui/TextField/TextField";
import Button from "@/components/ui/Button/Button";
import Link from "next/link";

export default function LoginForm() {
    const { signIn } = useAuth();
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
            await signIn(email, password);
            router.push("/");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Nie udało się zalogować.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <TextField label="E-mail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <TextField label="Hasło" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />    
            {error && <p role="alert">{error}</p>}
            <Button variant="normal" type="submit" disabled={busy}>
                {busy ? "Loguję..." : "Zaloguj"}
            </Button>
            <Link href="/register">Nie masz konta? Zarejestruj się</Link>
        </form>
    )
}