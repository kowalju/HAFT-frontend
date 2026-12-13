"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import Button from "@/components/ui/Button/Button";
import TextField from "@/components/ui/TextField/TextField";
import { getMyProfile, updateProfile, type MyProfile, type ProfileChanges } from "@/lib/api/users";
import { uploadMedia } from "@/lib/api/media";
import { passwordErrorText } from "@/lib/format";
import styles from "./profile.module.css";

export default function EditProfilePage() {
  const { status, openAuth, refreshUser } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status !== "in") return;
    getMyProfile()
      .then((p) => {
        setProfile(p);
        setUsername(p.username);
        setFirstName(p.firstName);
        setLastName(p.lastName);
        setEmail(p.email);
      })
      .catch(() => setError("Nie udało się wczytać profilu."));
  }, [status]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  if (status === "loading") return null;
  if (status === "out") {
    return (
      <main className={styles.page}>
        <Button variant="normal" onClick={() => openAuth("login")}>Zaloguj się</Button>
      </main>
    );
  }

  function handleAvatar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!profile) return;
    setError("");
    setSaving(true);

    try {
      const changes: ProfileChanges = { password };
      if (username !== profile.username) changes.username = username;
      if (firstName !== profile.firstName) changes.firstName = firstName;
      if (lastName !== profile.lastName) changes.lastName = lastName;
      if (email !== profile.email) changes.email = email;
      if (avatarFile) changes.avatarMediaId = (await uploadMedia(avatarFile, "AVATAR")).id;

      await updateProfile(changes);
      await refreshUser();
      router.push("/dashboard");
    } catch (err) {
      setError(passwordErrorText(err));
      setSaving(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.box}>
        <form className={styles.card} onSubmit={handleSubmit}>
          <div className={styles.fields}>
            <TextField label="Nick" labelBackgroundColor="var(--color-surface-cream)" required minLength={3} maxLength={40}
              pattern="[A-Za-z0-9_.]+" title="Litery, cyfry, _ i ."
              value={username} onChange={(e) => setUsername(e.target.value)} />
            <span />
            <TextField label="Imię" value={firstName} labelBackgroundColor="var(--color-surface-cream)" onChange={(e) => setFirstName(e.target.value)} />
            <TextField label="Nazwisko" value={lastName} labelBackgroundColor="var(--color-surface-cream)" onChange={(e) => setLastName(e.target.value)} />
            <TextField label="E-mail" type="email" value={email} labelBackgroundColor="var(--color-surface-cream)" onChange={(e) => setEmail(e.target.value)} />
            <TextField label="Obecne hasło" type="password" labelBackgroundColor="var(--color-surface-cream)" required autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} />

            {error && <p role="alert" className={styles.error}>{error}</p>}

            <Button variant="dismiss" className={styles.formButton}
              onClick={() => router.push("/dashboard")}>
              Anuluj
            </Button>
            <Button variant="normal" type="submit" className={styles.formButton} disabled={saving}>
              {saving ? "Zapisuję..." : "Zapisz"}
            </Button>
          </div>

          <div className={styles.avatarColumn}>
            <img src={avatarPreview ?? profile?.avatarUrl ?? "/avatar.svg"} alt="" className={styles.avatar} />
            <input id="avatar" type="file" accept="image/jpeg,image/png,image/gif,image/webp"
              className={styles.srOnly} onChange={handleAvatar} />
            <label htmlFor="avatar" className={styles.fileButton}>Wybierz zdjęcie z dysku</label>
          </div>
        </form>
      </div>
    </main>
  );
}