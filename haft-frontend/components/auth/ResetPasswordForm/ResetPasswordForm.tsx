"use client"

import { useState, type FormEvent } from "react";
import TextField from "@/components/ui/TextField/TextField";
import Button from "@/components/ui/Button/Button";
import styles from "@/components/auth/AuthForm.module.css"
import { requestPasswordReset } from "@/lib/api/auth";

export default function ResetPasswordForm() {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setError("");
  setBusy(true);
  try {
    await requestPasswordReset(email);
    setSent(true);
  } catch (err) {
    setError(err instanceof Error ? err.message : "Nie udało się wysłać maila.");
  } finally {
    setBusy(false);
  }
}

    if (sent) {
        return <p className={styles.info}>Jeśli konto istnieje, wysłaliśmy link na {email}.</p>
    }

    return (
        <form onSubmit={handleSubmit} className={styles.form}>
            <p className={styles.info}>Na twój adres zostanie wysłany e-mial, który pozwala na zmianę hasła do konta</p>
            <TextField label="E-mail" labelBackgroundColor="var( --color-surface-highlight)" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <Button variant="normal" type="submit" disabled={busy}>Wyślij</Button>
        </form>
    );
}