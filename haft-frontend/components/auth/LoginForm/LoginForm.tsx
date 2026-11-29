"use client"

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { ApiError } from "@/lib/api/client";
import TextField from "@/components/ui/TextField/TextField";
import Button from "@/components/ui/Button/Button";
import Link from "next/link";
import styles from "@/components/auth/AuthForm.module.css"

type LoginFormProps = { onSuccess?: () => void };

export default function LoginForm({ onSuccess }: LoginFormProps) {
    const { signIn, openAuth } = useAuth();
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
            if (onSuccess) onSuccess();
            else router.push("/");
        } catch (err) {
            if (err instanceof ApiError && err.status === 401) {
                setError("Nieprawidłowy e-mail lub hasło.");
            } else {
                setError(err instanceof Error ? err.message : "Nie udało się zalogować.");
            }
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className={styles.form}>
            <TextField label="E-mail" labelBackgroundColor="var( --color-surface-highlight)" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <div className={styles.passwordBlock}>
                <TextField label="Hasło" labelBackgroundColor="var( --color-surface-highlight)" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className={styles.forgot} onClick={() => openAuth("reset")}>Nie pamiętam hasła</button>
            </div>
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <Button variant="normal" type="submit" disabled={busy}>
                {busy ? "Loguję..." : "Zaloguj"}
            </Button>
        </form>
    )
}