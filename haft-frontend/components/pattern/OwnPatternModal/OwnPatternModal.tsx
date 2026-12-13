"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog/ConfirmDialog";
import type { LibraryPattern } from "@/lib/types/pattern";
import modal from "@/components/pattern/PatternModal/PatternModal.module.css";
import styles from "./OwnPatternModal.module.css";
import { loadSavedPattern } from "@/lib/loadSavedPattern";
import { downloadPatternPdf } from "@/lib/exportPdf";

type OwnPatternModalProps = {
  pattern: LibraryPattern | null;
  onClose: () => void;
  onVisibilityChange: (id: string, visibility: "PUBLIC" | "PRIVATE") => void;
  onDelete: (id: string) => void;
};

export default function OwnPatternModal({
  pattern, onClose, onVisibilityChange, onDelete,
}: OwnPatternModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (pattern && !dialog.open) dialog.showModal();
    if (!pattern && dialog.open) dialog.close();
  }, [pattern]);

  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) onClose();
  }

  async function handlePdf() {
    if (!pattern) return;
    setPdfBusy(true);
    setPdfError("");
    try {
      const saved = await loadSavedPattern(pattern.id);
      await downloadPatternPdf(saved.pattern, saved.title, saved.imageBytes);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : "Nie udało się pobrać PDF.");
    } finally {
      setPdfBusy(false);
    }
  }

  return (
    <dialog ref={ref} className={modal.dialog} onClose={onClose}
      onClick={handleBackdropClick} aria-labelledby="own-pattern-title">
      {pattern && (
        <div className={modal.layout}>
          <div className={modal.imageSide}>
            <img src={pattern.url} alt={`Wzór: ${pattern.title}`} className={modal.image} />
          </div>

          <div className={modal.side}>
            <header className={modal.header}>
              <h2 id="own-pattern-title" className={styles.title}>
                <span className={styles.titleLabel}>Tytuł:</span> {pattern.title}
              </h2>
            </header>

            <div className={styles.actions}>
              <Button variant="normal" onClick={() => router.push(`/patterns/${pattern.id}/edit`)}>
                Edytuj
              </Button>
              <Button variant="unavable">Haftuj</Button>
              <Button variant="normal" onClick={handlePdf} disabled={pdfBusy}>
                {pdfBusy ? "Przygotowuję PDF..." : "Pobierz PDF"}</Button>
                {pdfError && <p role="alert" className={styles.error}>{pdfError}</p>}
              <section className={styles.card}>
                <h3 className={styles.cardTitle}>Widoczność wzoru</h3>
                <div className={styles.cardBody}>
                  <button type="button"
                    className={`${styles.choice} ${pattern.visibility === "PUBLIC" ? styles.choiceActive : ""}`}
                    aria-pressed={pattern.visibility === "PUBLIC"}
                    onClick={() => onVisibilityChange(pattern.id, "PUBLIC")}>
                    Udostępnione
                  </button>
                  <button type="button"
                    className={`${styles.choice} ${pattern.visibility === "PRIVATE" ? styles.choiceActive : ""}`}
                    aria-pressed={pattern.visibility === "PRIVATE"}
                    onClick={() => onVisibilityChange(pattern.id, "PRIVATE")}>
                    Prywatne
                  </button>
                </div>
              </section>

              <Button variant="dismiss" onClick={() => setConfirmOpen(true)}>
                Usuń wzór
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        question="Czy na pewno chcesz usunąć wzór?"
        onConfirm={() => {
          setConfirmOpen(false);
          if (pattern) onDelete(pattern.id);
        }}
        onClose={() => setConfirmOpen(false)}
      />
    </dialog>
  );
}