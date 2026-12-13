"use client";

import { useEffect, useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal/Modal";
import TextField from "@/components/ui/TextField/TextField";
import Button from "@/components/ui/Button/Button";
import styles from "./CreateGroupModal.module.css";
import { useRouter } from "next/navigation";
import { createGroup, notifyGroupsChanged } from "@/lib/api/groups";
import { errorText } from "@/lib/format";
import { uploadMedia } from "@/lib/api/media";

type CreateGroupModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function CreateGroupModal({ open, onClose }: CreateGroupModalProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="create-group-title">
      <h2 id="create-group-title" className={styles.title}>Tworzenie grupy</h2>
      <CreateGroupForm onDone={onClose} />
    </Modal>
  );
}

function CreateGroupForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const router = useRouter();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  if (!name.trim()) return;
  setSending(true);
  setError("");
  try {
    const avatarId = file ? (await uploadMedia(file, "GROUP_AVATAR")).id : undefined;
const group = await createGroup(name.trim(), avatarId);
    notifyGroupsChanged();
    onDone();
    router.push(`/forum/groups/${group.id}`);
  } catch (err) {
    setError(errorText(err, "Nie udało się utworzyć grupy."));
    setSending(false);
  }
}

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <TextField label="Nazwa" required value={name} labelBackgroundColor="var( --color-surface-highlight)" onChange={(e) => setName(e.target.value)} />

      <img src={preview ?? "/avatar.svg"} alt="" className={styles.avatar} />

      <input id="group-avatar" type="file" accept="image/*" className={styles.srOnly}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            setPreview(URL.createObjectURL(file)); 
            setFile(file);
        }}} />
      <label htmlFor="group-avatar" className={styles.fileButton}>Wybierz zdjęcie z dysku</label>

      <Button variant="normal" type="submit" className={styles.submit} disabled={sending}>Utwórz grupę</Button>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </form>
  );
}