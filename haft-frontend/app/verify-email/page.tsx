"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyEmail } from "@/lib/api/auth";
import form from "@/components/auth/AuthForm.module.css";
import styles from "../reset-password/account-page.module.css";

export default function VerifyEmailPage() {
  return (
    <main className={styles.page}>
      <div className={styles.box}>
        <h1 className={styles.title}>Potwierdzenie e-maila</h1>
        <Suspense fallback={<p>Wczytuję…</p>}>
          <VerifyEmail />
        </Suspense>
      </div>
    </main>
  );
}

function VerifyEmail() {
  const token = useSearchParams().get("token") ?? "";
  const [result, setResult] = useState<"checking" | "ok" | "error">("checking");
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;

    if (!token) {
      setResult("error");
      return;
    }
    verifyEmail(token)
      .then(() => setResult("ok"))
      .catch(() => setResult("error"));
  }, [token]);

  if (result === "checking") return <p className={form.info}>Potwierdzam…</p>;

  return (
    <div className={form.form}>
      <p className={form.info}>
        {result === "ok"
          ? "Adres e-mail został potwierdzony. Dziękujemy!"
          : "Link jest nieprawidłowy, wygasł albo został już użyty. Nowy link wyślesz z poziomu konta."}
      </p>
      <Link href="/dashboard" className={styles.link}>Przejdź do konta</Link>
    </div>
  );
}