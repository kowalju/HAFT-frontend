"use client";

import { useEffect, useState } from "react";
import { getMyProfile } from "@/lib/api/users";
import { resendVerificationEmail } from "@/lib/api/auth";
import styles from "./EmailVerifyBanner.module.css";

export default function EmailVerifyBanner() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getMyProfile()
      .then((p) => setVisible(!p.emailVerified))
      .catch(() => setVisible(false));
  }, []);

  async function handleResend() {
    try {
      await resendVerificationEmail();
      setMessage("Wysłaliśmy nowy link. Sprawdź skrzynkę.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Nie udało się wysłać maila.");
    }
  }

  if (!visible) return null;

  return (
    <div className={styles.banner} role="status">
      <span>Potwierdź swój adres e-mail. Link znajdziesz w skrzynce.</span>
      {message ? (
        <span className={styles.message}>{message}</span>
      ) : (
        <button type="button" className={styles.resend} onClick={handleResend}>Wyślij ponownie</button>
      )}
    </div>
  );
}