"use client";

import { useEffect, useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal/Modal";
import TextField from "@/components/ui/TextField/TextField";
import Button from "@/components/ui/Button/Button";
import styles from "./CreateGroupModal.module.css";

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

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return;
    // TODO: utworzenie grupy w API, gdy backend doda grupy
    onDone();
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <TextField label="Nazwa" required value={name} onChange={(e) => setName(e.target.value)} />

      <img src={preview ?? "/avatar.svg"} alt="" className={styles.avatar} />

      <input id="group-avatar" type="file" accept="image/*" className={styles.srOnly}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) setPreview(URL.createObjectURL(file));
        }} />
      <label htmlFor="group-avatar" className={styles.fileButton}>Wybierz zdjęcie z dysku</label>

      <Button variant="normal" type="submit" className={styles.submit}>Utwórz grupę</Button>
    </form>
  );
}