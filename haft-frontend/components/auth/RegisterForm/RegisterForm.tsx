"use client"

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import TextField from "@/components/ui/TextField/TextField";
import Button from "@/components/ui/Button/Button";
import styles from "@/components/auth/AuthForm.module.css"

type RegisterFormProps = { onSuccess?: () => void };

export default function RegisterForm({ onSuccess }: RegisterFormProps) {
    const { signUp } = useAuth();
    const router = useRouter();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [repeat, setRepeat] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        
        if (password !== repeat) {
        setError("Hasła nie są takie same.");
        return;
        }

        setBusy(true);
        try {
            await signUp({email, username, password, firstName, lastName});
            if (onSuccess) onSuccess();
            else router.push("/");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Nie udało się zarejestrować.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className={styles.form}>
            <TextField label="Imię" labelBackgroundColor="var( --color-surface-highlight)" type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            <TextField label="Nazwisko" labelBackgroundColor="var( --color-surface-highlight)" type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
            <TextField label="Nazwa użytkownika" type="text" required minLength={3} maxLength={40} pattern="[A-Za-z0-9_.]+" title="Litery, cyfry, _ i ." autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
            <TextField label="E-mail" labelBackgroundColor="var( --color-surface-highlight)" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <TextField label="Hasło" labelBackgroundColor="var( --color-surface-highlight)" type="password" required value={password} autoComplete="new-password" minLength={5} onChange={(e) => setPassword(e.target.value)} />    
            <TextField label="Powtórz hasło" labelBackgroundColor="var( --color-surface-highlight)" type="password" required value={repeat} autoComplete="new-password" onChange={(e) => setRepeat(e.target.value)} /> 
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <Button variant="normal" type="submit" disabled={busy}>
                {busy ? "Tworzenie..." : "Utwórz konto"}
            </Button>
        </form>
    )
}