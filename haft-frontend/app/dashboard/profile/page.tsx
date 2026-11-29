"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import Button from "@/components/ui/Button/Button";
import TextField from "@/components/ui/TextField/TextField";
import styles from "./profile.module.css";

export default function EditProfilePage() {
    const { status, user, openAuth } = useAuth();
    const router = useRouter();

    const [nick, setNick] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            setFirstName(user.firstName);
            setLastName(user.lastName);
        }
    }, [user]);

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
        if (file) setAvatarPreview(URL.createObjectURL(file));
    }

    function hadleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        //zapis profilu
        router.push("/dashboard");
    }

    return (
        <main className={styles.page}>
            <div className={styles.box}>
                <form className={styles.card} onSubmit={hadleSubmit}>
                    <div className={styles.fields}>
                        <TextField label="Nick" labelBackgroundColor="#FAFAF1" value={nick} onChange={(e) => setNick(e.target.value)} />
                        <span />
                        <TextField label="Imię" labelBackgroundColor="#FAFAF1" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                        <TextField label="Nazwisko" labelBackgroundColor="#FAFAF1" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                        <TextField label="E-mail" labelBackgroundColor="#FAFAF1" value={email} onChange={(e) => setEmail(e.target.value)} />
                        <span />
                        <Button variant="dismiss" className={styles.formButton} onClick={() => router.push("/dashboard")}>Anuluj</Button> 
                        <Button variant="normal" className={styles.formButton}>Zapisz</Button>
                    </div>

                    <div className={styles.avatarColumn}>
                         <img
                            src={avatarPreview ?? "/avatar.svg"}
                            alt=""
                            className={styles.avatar}
                        />
                        <input id="avatar" type="file" accept="image/*" className={styles.srOnly} onChange={handleAvatar} />
                        <label htmlFor="avatar" className={styles.fileButton}>Wybierz zdjęcie z dysku</label>
                    </div>
                </form>
            </div>
        </main>
    )
}