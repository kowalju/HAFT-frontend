"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { validateResetToken, confirmPasswordReset } from "@/lib/api/auth";
import TextField from "@/components/ui/TextField/TextField";
import Button from "@/components/ui/Button/Button";
import form from "@/components/auth/AuthForm.module.css";
import styles from "./account-page.module.css";

export default function ResetPasswordPage() {
  return (
    <main className={styles.page}>
      <div className={styles.box}>
        <h1 className={styles.title}>Nowe hasło</h1>
        <Suspense fallback={<p>Wczytuję…</p>}>
          <ResetPassword />
        </Suspense>
      </div>
    </main>
  );
}

type Step = "checking" | "invalid" | "form" | "done";

function ResetPassword() {
  const token = useSearchParams().get("token") ?? "";
  const { openAuth } = useAuth();
  const [step, setStep] = useState<Step>("checking");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) {
      setStep("invalid");
      return;
    }
    validateResetToken(token)
      .then((info) => {
        setMaskedEmail(info.email);
        setStep("form");
      })
      .catch(() => setStep("invalid"));
  }, [token]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (password !== repeat) {
      setError("Hasła nie są takie same.");
      return;
    }
    setBusy(true);
    try {
      await confirmPasswordReset(token, password);
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nie udało się zmienić hasła.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "checking") return <p>Sprawdzam link…</p>;

  if (step === "invalid") {
    return (
      <div className={form.form}>
        <p className={form.info}>Link jest nieprawidłowy albo wygasł. Poproś o nowy.</p>
        <Button variant="normal" onClick={() => openAuth("reset")}>Wyślij nowy link</Button>
      </div>
    );
  }

  if (step === "done") {
    return (
      <div className={form.form}>
        <p className={form.info}>Hasło zostało zmienione. Możesz się zalogować.</p>
        <Button variant="normal" onClick={() => openAuth("login")}>Zaloguj się</Button>
      </div>
    );
  }

  return (
    <form className={form.form} onSubmit={handleSubmit}>
      <p className={form.info}>Ustaw nowe hasło dla konta {maskedEmail}</p>
      <TextField label="Nowe hasło" type="password" required minLength={5} autoComplete="new-password"
        value={password} onChange={(e) => setPassword(e.target.value)} />
      <TextField label="Powtórz hasło" type="password" required autoComplete="new-password"
        value={repeat} onChange={(e) => setRepeat(e.target.value)} />
      {error && <p role="alert" className={form.error}>{error}</p>}
      <Button variant="normal" type="submit" disabled={busy}>Zmień hasło</Button>
    </form>
  );
}