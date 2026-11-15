"use client"

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import TextField from "@/components/ui/TextField/TextField";
import Button from "@/components/ui/Button/Button";

export default function LoginForm() {
    const { signUp } = useAuth();
    const router = useRouter();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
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
            await signUp({email, password, firstName, lastName});
            router.push("/");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Nie udało się zarejestrować.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <TextField label="Imię" type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            <TextField label="Nazwisko" type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
            <TextField label="E-mail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <TextField label="Hasło" type="password" required value={password} autoComplete="new-password" minLength={5} onChange={(e) => setPassword(e.target.value)} />    
            <TextField label="Powtórz hasło" type="password" required value={repeat} autoComplete="new-password" onChange={(e) => setRepeat(e.target.value)} /> 
            {error && <p role="alert">{error}</p>}
            <Button variant="normal" type="submit" disabled={busy}>
                {busy ? "Rejestracja..." : "Zarejestruj"}
            </Button>
        </form>
    )
}