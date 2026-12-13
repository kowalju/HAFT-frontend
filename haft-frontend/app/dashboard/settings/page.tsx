"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import Button from "@/components/ui/Button/Button";
import Toggle from "@/components/ui/Toggle/Toggle";
import TextField from "@/components/ui/TextField/TextField";
import Modal from "@/components/ui/Modal/Modal";
import {
  getMyProfile, updateProfile, requestAccountDeletion, cancelAccountDeletion,
  type MyProfile, type ProfileChanges,
} from "@/lib/api/users";
import { formatDate, errorText, passwordErrorText } from "@/lib/format";
import styles from "./settings.module.css";

export default function SettingsPage() {
  const { status, openAuth } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [isPrivate, setIsPrivate] = useState(false);
  const [showRealName, setShowRealName] = useState(true);
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (status !== "in") return;
    getMyProfile()
      .then((p) => {
        setProfile(p);
        setIsPrivate(p.visibility === "PRIVATE");
        setShowRealName(p.showRealName);
      })
      .catch(() => setError("Nie udało się wczytać ustawień."));
  }, [status]);

  if (status === "loading") return null;
  if (status === "out") {
    return (
      <main className={styles.page}>
        <Button variant="normal" onClick={() => openAuth("login")}>Zaloguj się</Button>
      </main>
    );
  }

  async function handleSave() {
    if (!profile) return;
    setError("");
    if (!password) {
      setError("Podaj obecne hasło, aby zapisać zmiany.");
      return;
    }
    if (newPassword && newPassword !== repeatPassword) {
      setError("Nowe hasła nie są takie same.");
      return;
    }

    const changes: ProfileChanges = { password };
    const visibility = isPrivate ? "PRIVATE" : "PUBLIC";
    if (visibility !== profile.visibility) changes.visibility = visibility;
    if (showRealName !== profile.showRealName) changes.showRealName = showRealName;
    if (newPassword) changes.newPassword = newPassword;

    setSaving(true);
    try {
      await updateProfile(changes);
      router.push("/dashboard");
    } catch (err) {
      setError(passwordErrorText(err));
      setSaving(false);
    }
  }

  async function handleCancelDeletion() {
    try {
      await cancelAccountDeletion();
      setProfile((p) => p && { ...p, deletionScheduledAt: null });
    } catch (err) {
      setError(errorText(err));
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.box}>
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Widoczność profilu</h2>
          <div className={styles.cardBody}>
            <Toggle checked={isPrivate} onChange={setIsPrivate}
              leftLabel="Profil publiczny" rightLabel="Profil prywatny" />
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Imię i nazwisko</h2>
          <div className={styles.cardBody}>
            <Toggle checked={showRealName} onChange={setShowRealName}
              leftLabel="Ukryte" rightLabel="Widoczne" />
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Zmiana hasła</h2>
          <div className={styles.cardBody}>
            <TextField label="Nowe hasło" type="password" autoComplete="new-password" minLength={5}
              value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <TextField label="Powtórz nowe hasło" type="password" autoComplete="new-password"
              value={repeatPassword} onChange={(e) => setRepeatPassword(e.target.value)} />
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Usuwanie konta</h2>
          <div className={styles.cardBody}>
            {profile?.deletionScheduledAt ? (
              <>
                <p className={styles.note}>
                  Konto zostanie usunięte {formatDate(profile.deletionScheduledAt)}.
                </p>
                <Button variant="normal" onClick={handleCancelDeletion}>Anuluj usuwanie</Button>
              </>
            ) : (
              <>
                <Button variant="dismiss" onClick={() => setDeleteOpen(true)}>Usuń konto</Button>
                <p className={styles.note}>Konto zostanie usunięte po 14 dniach. Do tego czasu możesz to anulować.</p>
              </>
            )}
          </div>
        </section>

        <div className={styles.confirm}>
          <TextField label="Obecne hasło (wymagane do zapisu)" type="password" autoComplete="current-password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p role="alert" className={styles.error}>{error}</p>}
        </div>

        <Button variant="normal" onClick={handleSave} disabled={saving}>
          {saving ? "Zapisuję..." : "Zapisz zmiany"}
        </Button>
        <Button variant="dismiss" onClick={() => router.push("/dashboard")}>Anuluj</Button>
      </div>

      <DeleteAccountModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDone={(date) => {
          setProfile((p) => p && { ...p, deletionScheduledAt: date });
          setDeleteOpen(false);
        }}
      />
    </main>
  );
}

type DeleteAccountModalProps = {
  open: boolean;
  onClose: () => void;
  onDone: (deletionDate: string) => void;
};

function DeleteAccountModal({ open, onClose, onDone }: DeleteAccountModalProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="delete-title">
      <h2 id="delete-title" className={styles.modalTitle}>Czy na pewno chcesz usunąć konto?</h2>
      <DeleteAccountForm onDone={onDone} onCancel={onClose} />
    </Modal>
  );
}

function DeleteAccountForm({ onDone, onCancel }: { onDone: (date: string) => void; onCancel: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleDelete() {
    setError("");
    try {
      const res = await requestAccountDeletion(password);
      onDone(res.deletionScheduledAt);
    } catch (err) {
      setError(passwordErrorText(err, "Nie udało się usunąć konta."));
    }
  }

  return (
    <div className={styles.modalBody}>
      <TextField label="Hasło" type="password" required autoComplete="current-password"
        value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <Button variant="dismiss" onClick={handleDelete} disabled={!password}>Tak, usuń konto</Button>
      <Button variant="normal" onClick={onCancel}>Nie</Button>
    </div>
  );
}