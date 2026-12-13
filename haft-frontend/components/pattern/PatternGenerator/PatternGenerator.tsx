"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ModePicker from "./ModePicker";
import PatternEditor from "./PatternEditor";
import PatternColorEditor from "@/components/pattern/PatternColorEditor/PatternColorEditor";
import Modal from "@/components/ui/Modal/Modal";
import Button from "@/components/ui/Button/Button";
import { prepareImage, type PatternResult } from "@/lib/wasm";
import { useAuth } from "@/lib/auth/AuthContext";
import { downloadPatternPdf } from "@/lib/exportPdf";
import { saveNewPattern } from "@/lib/savePattern";
import styles from "./PatternEditor.module.css";

type EditSession = { pattern: PatternResult; title: string; density: number };

export default function PatternGenerator() {
  const router = useRouter();
  const { status, openAuth } = useAuth();

  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  const [editing, setEditing] = useState<EditSession | null>(null);
  const [finished, setFinished] = useState<PatternResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function loadFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("To nie jest plik graficzny.");
      return;
    }
    try {
      setError("");
      setBytes(await prepareImage(file));
      setFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nie udało się wczytać zdjęcia.");
    }
  }

  async function handleSaveEdited() {
    if (status !== "in") {
      openAuth("login");
      return;
    }
    if (!finished || !editing) return;
    setSaving(true);
    setSaveError("");
    try {
      await saveNewPattern(finished, editing.title, editing.density);
      router.push("/gallery/private");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Nie udało się zapisać wzoru.");
    } finally {
      setSaving(false);
    }
  }

  if (!bytes) {
    return <ModePicker onFile={loadFile} error={error} />;
  }

  return (
    <>
      <div hidden={editing !== null}>
        <PatternEditor
          bytes={bytes}
          fileName={fileName}
          onCancel={() => setBytes(null)}
          onEdit={(pattern, title, density) => setEditing({ pattern, title, density })}
        />
      </div>

      {editing && (
        <PatternColorEditor
          initialPattern={editing.pattern}
          onCancel={() => setEditing(null)}
          onNext={setFinished}
        />
      )}

      <Modal open={finished !== null} onClose={() => setFinished(null)} labelledBy="generator-finish-title">
        <h2 id="generator-finish-title" className={styles.finishTitle}>Koniec pracy?</h2>
        <div className={styles.finishActions}>
          <Button variant="normal" onClick={handleSaveEdited} disabled={saving}>
            {saving ? "Zapisuję…" : "Zapisz"}
          </Button>
          {saveError && <p role="alert" className={styles.error}>{saveError}</p>}
          <Button
            variant="normal"
            onClick={() => finished && editing && downloadPatternPdf(finished, editing.title, bytes)}
          >
            Pobierz PDF
          </Button>
          <Button variant="dismiss" onClick={() => setFinished(null)}>Anuluj</Button>
        </div>
      </Modal>
    </>
  );
}