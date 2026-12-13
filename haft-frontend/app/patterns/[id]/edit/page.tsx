"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { loadSavedPattern, type SavedPattern } from "@/lib/loadSavedPattern";
import { downloadPatternPdf } from "@/lib/exportPdf";
import type { PatternResult } from "@/lib/wasm";
import PatternColorEditor from "@/components/pattern/PatternColorEditor/PatternColorEditor";
import Modal from "@/components/ui/Modal/Modal";
import Button from "@/components/ui/Button/Button";
import styles from "./edit.module.css";
import { createPattern } from "@/lib/api/patterns";
import { buildPatternImage, buildPatternData } from "@/lib/patternFiles";


export default function EditPatternPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const { status, openAuth } = useAuth();
    const [saved, setSaved] = useState<SavedPattern | null>(null);
    const [error, setError] = useState("");
    const [finished, setFinished] = useState<PatternResult | null>(null);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    useEffect(() => {
        if (status !== "in") return;
        let cancelled = false;
        loadSavedPattern(id)
        .then((s) => { if (!cancelled) setSaved(s); })
        .catch((err) => {
            if (!cancelled) setError(err instanceof Error ? err.message : "Nie udało się wczytać wzoru.");
        });
        return () => { cancelled = true; };
    }, [id, status]);

    async function handleSaveAsNew() {
        if (!finished || !saved) return;
        setSaving(true);
        setSaveError("");
        try {
            await createPattern(
            {
                title: saved.title,
                visibility: "PRIVATE",
                canvasDensity: saved.density,
                canvasWidth: finished.width,
                canvasHeight: finished.height,
                colorCount: finished.legend.length,
            },
            await buildPatternImage(finished),
            buildPatternData(finished)
            );
            router.push("/gallery/private");
        } catch (err) {
            setSaveError(err instanceof Error ? err.message : "Nie udało się zapisać wzoru.");
        } finally {
            setSaving(false);
        }
        }

    if (status === "loading") return null;
        if (status === "out") {
        return (
            <main className={styles.message}>
                <p className={styles.loginInfo}>
                    Edycja wzoru jest dostępna po zalogowaniu.{" "}
                    <button type="button" className={styles.loginLink} onClick={() => openAuth("login")}>
                        Zaloguj się
                    </button>
                </p>
            </main>
        );
    }
    if (error) return <main className={styles.message} role="alert">{error}</main>;
    if (!saved) return <main className={styles.message}>Wczytuję wzór…</main>;

    return (
        <main className={styles.main}>
            <PatternColorEditor
            initialPattern={saved.pattern}
            onCancel={() => router.push("/gallery/private")}
            onNext={setFinished}
            />

            <Modal open={finished !== null} onClose={() => setFinished(null)} labelledBy="edit-finish-title">
                <h2 id="edit-finish-title" className={styles.title}>Koniec pracy?</h2>
                <div className={styles.finishActions}>
                    <Button variant="normal" onClick={handleSaveAsNew} disabled={saving}>
                        {saving ? "Zapisuję…" : "Zapisz jako nowy"}
                        </Button>
                        {saveError && <p role="alert" className={styles.error}>{saveError}</p>}
                    <Button variant="normal"
                        onClick={() => finished && downloadPatternPdf(finished, saved.title, saved.imageBytes)}>
                        Pobierz PDF
                    </Button>
                    <Button variant="dismiss" onClick={() => setFinished(null)}>Anuluj</Button>
                </div>
            </Modal>
        </main>

    )
}