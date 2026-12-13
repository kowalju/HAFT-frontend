"use client";

import { useRef, useEffect } from "react";
import { drawPattern, type PatternStyleName } from "@/lib/wasm";
import usePatternEngine from "./usePatternEngine";
import styles from "./PatternEditor.module.css"
import Button from "@/components/ui/Button/Button";
import TextField from "@/components/ui/TextField/TextField";
import ChipGroup from "@/components/ui/ChipGroup/ChipGroup";
import { useAuth } from "@/lib/auth/AuthContext";
import { downloadPatternPdf } from "@/lib/exportPdf";

import { createPattern } from "@/lib/api/patterns";
import { buildPatternImage, buildPatternData } from "@/lib/patternFiles";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import usePatternSettings, { DENSITIES, COLORS } from "./usePatternSettings";

type PatternEditorProps = {
  bytes: Uint8Array;
  fileName: string;
  onCancel: () => void;
};

export default function PatternEditor({ bytes, fileName, onCancel }: PatternEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finishRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLDialogElement>(null);
  const s = usePatternSettings(fileName);
  const { pattern, status, isError } = usePatternEngine(bytes, s.params);
  const { status: authStatus, openAuth } = useAuth();

  const [isPublic, setIsPublic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (pattern && canvasRef.current) {
      drawPattern(canvasRef.current, pattern, {
        cell: s.cell,
        symbols: s.symbols,
        grid: s.grid,
      });
    }
  }, [pattern, s.cell, s.symbols, s.grid]);

  function downloadPdf() {
    if(!pattern) return;
    downloadPatternPdf(pattern, s.title, bytes);
  }

    async function handleSave() {
    if (authStatus !== "in") {
      openAuth("login");
      return;
    }
    if (!pattern) return;

    setSaving(true);
    setSaveMessage("");
    try {
     const result =  await createPattern(
        {
          title: s.title.trim() || "Bez tytułu",
          visibility: "PRIVATE",
          canvasDensity: s.settings.densityPerInch,
          canvasWidth: pattern.width,
          canvasHeight: pattern.height,
          colorCount: pattern.legend.length,
        },
        await buildPatternImage(pattern),
        buildPatternData(pattern)
      );
      router.push("/gallery/private")
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Nie udało się zapisać wzoru.");
    } finally {
      setSaving(false);
    }
  }

 return (
  <div className={styles.panel}>
    <div className={styles.grid}>
      <div className={styles.previewWrap}>
        <div className={styles.preview}>
          <canvas ref={canvasRef} className={styles.canvas} hidden={!pattern} />
        </div>
        <p aria-live="polite" className={isError ? styles.error : styles.status}>
          {status}
        </p>
      </div>

      <div className={styles.title}>
        <TextField label="Tytuł" labelBackgroundColor="var(--color-surface-cream)" value={s.title} onChange={(e) => s.setTitle(e.target.value)} />
      </div>

      <Button variant="dismiss" onClick={() => cancelRef.current?.showModal()} className={styles.cancel}>
        Przerwij tworzenie
      </Button>

      <aside className={styles.settings} aria-label="Ustawienia wzoru">
                <section className={styles.section}>
          <ChipGroup
            legend="Rodzaj obrazu"
            name="style"
            value={s.settings.style}
            options={[
              { value: "Photo", label: "Zdjęcie" },
              { value: "Graphic", label: "Grafika" },
            ]}
            onChange={(v) => s.update({ style: v as PatternStyleName })}
          />
          <p className={styles.hint}>
            {s.settings.style === "Photo"
              ? "Dla zdjęć. Zachowuje drobne detale."
              : "Dla logo, napisów i płaskich grafik. Czyste kolory, mniej nici. Najlepiej od ok. 150 ściegów."}
          </p>
        </section>
        <section className={styles.section}>
          <ChipGroup
            legend="Gęstość kanwy"
            name="density"
            value={String(s.settings.densityPerInch)}
                        options={DENSITIES.map((d) => ({
              value: String(d),
              label: `${d} ct`,
              disabled: !s.settings.unitIsCm,
            }))}
            onChange={(v) => s.changeDensity(Number(v))}
          />
        </section>

        <section className={styles.section}>
          <ChipGroup
            legend="Producent nici"
            name="thread"
            value={s.thread}
            options={[
              { value: "dmc", label: "DMC" },
              { value: "ariadna", label: "Ariadna", disabled: true },
            ]}
            onChange={s.setThread}
          />
        </section>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Ilość kolorów</h2>
          <div className={styles.sectionBody}>
                        <input
              className={styles.colorsInput}
              type="number"
              aria-label="Ilość kolorów"
              min={COLORS.min}
              max={COLORS.max}
              value={s.colorsText}
              onChange={(e) => s.setColorsText(e.target.value)}
              onBlur={s.commitColors}
              onKeyDown={(e) => {
                if (e.key === "Enter") s.commitColors();
              }}
            />
            <p className={styles.hint}>od {COLORS.min} do {COLORS.max} kolorów</p>
          </div>
        </section>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Rozmiar wzoru</h2>
          <div className={styles.sectionBody}>
            <div className={styles.segmented} role="radiogroup" aria-label="Jednostka">
              <label className={s.settings.unitIsCm ? styles.active : ""}>
                <input
                  type="radio"
                  name="unit"
                  checked={s.settings.unitIsCm}
                  onChange={() => s.changeUnit(true)}
                />
                Centymetry
              </label>
              <label className={!s.settings.unitIsCm ? styles.active : ""}>
                <input
                  type="radio"
                  name="unit"
                  checked={!s.settings.unitIsCm}
                  onChange={() => s.changeUnit(false)}
                />
                Ściegi
              </label>
            </div>

            <div className={styles.field}>
              <label htmlFor="width">
                Szerokość: {s.settings.width} {s.unit.label}
              </label>
              <input
                id="width"
                type="range"
                min={s.unit.min}
                max={s.unit.max}
                value={s.settings.width}
                onChange={(e) => s.update({ width: Number(e.target.value) })}
              />
            </div>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={s.keep}
                onChange={(e) => s.setKeep(e.target.checked)}
              />
              Zachowaj proporcje zdjęcia
            </label>

            <div className={styles.field}>
              <label htmlFor="height">
                Wysokość: {s.heightValue} {s.unit.label}
              </label>
              <input
                id="height"
                type="range"
                min={s.unit.min}
                max={s.unit.max}
                value={s.heightValue}
                disabled={s.keep}
                onChange={(e) => s.setHeightValue(Number(e.target.value))}
              />
            </div>
          </div>
        </section>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Wygląd podglądu</h2>
          <div className={styles.sectionBody}>
           <div className={styles.field}>
            <label htmlFor="cell">Rozmiar ściegu: {s.cell} px</label>
            <input
              id="cell"
              type="range"
              min={4}
              max={40}
              value={s.cell}
              onChange={(e) => s.setCell(Number(e.target.value))}
            />
          </div>

          <label className={styles.check}>
            <input
              type="checkbox"
              checked={s.grid}
              onChange={(e) => s.setGrid(e.target.checked)}
            />
            Siatka
          </label>
          </div>
        </section>
      </aside>

      <Button variant="normal" disabled className={styles.edit}>
        Edytuj wzór
      </Button>
      <Button variant="normal" disabled={!pattern} onClick={() => finishRef.current?.showModal()} className={styles.next}>
        Dalej
      </Button>
    </div>
    <dialog ref={finishRef} className={styles.finish} aria-labelledby="finish-title">
      <button type="button" className={styles.finishClose} aria-label="Zamknij" onClick={() => finishRef.current?.close()}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      </button>
      <p className={styles.finishTitle}>Koniec pracy?</p>      
      <div className={styles.finishActions}>
        <Button variant="normal" onClick={handleSave} disabled={saving}>
    {saving ? "Zapisuję…" : "Zapisz"}
  </Button>
        <Button variant="normal" onClick={downloadPdf}>Pobierz PDF</Button>
        <Button variant="dismiss" onClick={() => finishRef.current?.close()}>Anuluj</Button>
      </div>
    </dialog>
    <dialog ref={cancelRef} className={`${styles.finish} ${styles.confirm}`} aria-labelledby="cancel-title">
      <button
        type="button"
        className={styles.finishClose}
        aria-label="Zamknij"
        onClick={() => cancelRef.current?.close()}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      </button>

      <p id="cancel-title" className={styles.finishTitle}>
        Czy na pewno chcesz przerwać tworzenie?
      </p>

      <div className={styles.confirmActions}>
        <Button variant="dismiss" onClick={onCancel}>Tak</Button>
        <Button variant="normal" onClick={() => cancelRef.current?.close()}>Nie</Button>
      </div>
    </dialog>
  </div>
  
);
}