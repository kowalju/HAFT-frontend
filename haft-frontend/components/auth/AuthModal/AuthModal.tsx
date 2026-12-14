"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import LoginForm from "@/components/auth/LoginForm/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm/RegisterForm";
import styles from "./AuthModal.module.css";
import ResetPasswordForm from "../ResetPasswordForm/ResetPasswordForm";
import Image from "next/image";

export default function AuthModal() {
  const { modal, openAuth, closeAuth } = useAuth();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (modal && !dialog.open) dialog.showModal();
    if (!modal && dialog.open) dialog.close();
  }, [modal]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="auth-title"
      onClose={closeAuth} 
    >
      <button type="button" className={styles.close} aria-label="Zamknij" onClick={closeAuth}>
         <Image src="/material-symbols_close-rounded.svg" alt="" width={26} height={26} />
      </button>

      {modal === "login" && (
        <>
          <h2 id="auth-title" className={styles.title}>Panel logowania</h2>
          <LoginForm onSuccess={closeAuth} />

          <div className={styles.or}><span>LUB</span></div>
          <div className={styles.social}>
            <button type="button" className={styles.socialButton} disabled>Kontynuuj z Google</button>
            <button type="button" className={styles.socialButton} disabled>Kontynuuj z Facebook</button>
          </div>

          <p className={styles.switch}>
            Nie masz konta?{" "}
            <button type="button" className={styles.switchLink} onClick={() => openAuth("register")}>
              Zarejestruj się
            </button>
          </p>
        </>
      )}

      {modal === "register" && (
        <>
          <h2 id="auth-title" className={styles.title}>Rejestracja</h2>
          <RegisterForm onSuccess={closeAuth} />

          <p className={styles.switch}>
            Masz już konto?{" "}
            <button type="button" className={styles.switchLink} onClick={() => openAuth("login")}>
              Zaloguj się
            </button>
          </p>
        </>
      )}
      {modal === "reset" && (
        <>
        <h2 id="auth-title" className={styles.title}>Resetuj hasło</h2>
        <ResetPasswordForm />
        </>
      )}
    </dialog>
  );
}