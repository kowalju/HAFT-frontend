"use client";

import { useRef, useEffect } from "react";
import { drawPattern, type PatternStyleName, type PatternResult } from "@/lib/wasm";
import usePatternEngine from "./usePatternEngine";
import styles from "./PatternEditor.module.css"
import Button from "@/components/ui/Button/Button";
import TextField from "@/components/ui/TextField/TextField";
import ChipGroup from "@/components/ui/ChipGroup/ChipGroup";
import { useAuth } from "@/lib/auth/AuthContext";
import { downloadPatternPdf } from "@/lib/exportPdf";

import { useState } from "react";
import { useRouter } from "next/navigation";
import usePatternSettings, { DENSITIES, COLORS, ZOOM } from "./usePatternSettings";
import Collapsible from "@/components/ui/Collapsible/Collapsible";
import ConfirmDialog from "@/components/ui/ConfirmDialog/ConfirmDialog";
import { saveNewPattern } from "@/lib/savePattern";

type PatternEditorProps = {
  bytes: Uint8Array;
  fileName: string;
  onCancel: () => void;
  onEdit: (pattern: PatternResult, title: string, density: number) => void;
};

export default function PatternEditor({ bytes, fileName, onCancel, onEdit }: PatternEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finishRef = useRef<HTMLDialogElement>(null);
    const previewRef = useRef<HTMLDivElement>(null);
  const fittedSize = useRef("");
  const s = usePatternSettings(fileName);
  const { pattern, status, isError } = usePatternEngine(bytes, s.params);
  const { status: authStatus, openAuth } = useAuth();

  const [isPublic, setIsPublic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
    const [confirmOpen, setConfirmOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const box = previewRef.current;
    if (!pattern || !box) return;
    const size = `${pattern.width}x${pattern.height}`;
    if (fittedSize.current === size) return;
    fittedSize.current = size;
    const fit = Math.floor(
      Math.min(box.clientWidth / pattern.width, box.clientHeight / pattern.height)
    );
    s.fitCell(fit);
  }, [pattern]);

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
           await saveNewPattern(pattern, s.title, s.settings.densityPerInch);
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
                <div className={styles.preview} ref={previewRef}>
          <canvas ref={canvasRef} className={styles.canvas} hidden={!pattern} />
        </div>
        <p aria-live="polite" className={isError ? styles.error : styles.status}>
          {status}
        </p>
      </div>

      <div className={styles.title}>
        <TextField label="Tytuł" labelBackgroundColor="var(--color-surface-cream)" value={s.title} onChange={(e) => s.setTitle(e.target.value)} />
      </div>

            <Button variant="dismiss" onClick={() => setConfirmOpen(true)} className={styles.cancel}>
        Przerwij tworzenie
      </Button>

            <aside className={styles.settings} aria-label="Ustawienia wzoru">
        <Collapsible title="Rodzaj obrazu" defaultOpen>
          <ChipGroup
            legend="Rodzaj obrazu"
            hideLegend
            name="style"
            value={s.settings.style}
            options={[
              { value: "Photo", label: "Zdjęcie" },
              { value: "Graphic", label: "Grafika" },
            ]}
            onChange={(v) => s.update({ style: v as PatternStyleName })}
          />
          <p className={styles.chipHint}>
            {s.settings.style === "Photo"
              ? "Dla zdjęć. Zachowuje drobne detale."
              : "Dla logo, napisów i płaskich grafik. Czyste kolory, mniej nici. Najlepiej od ok. 150 ściegów."}
          </p>
        </Collapsible>

        <Collapsible title="Gęstość kanwy">
          <ChipGroup
            legend="Gęstość kanwy"
            hideLegend
            name="density"
            value={String(s.settings.densityPerInch)}
            options={DENSITIES.map((d) => ({
              value: String(d),
              label: `${d} ct`,
              disabled: !s.settings.unitIsCm,
            }))}
            onChange={(v) => s.changeDensity(Number(v))}
          />
        </Collapsible>

        <Collapsible title="Producent nici">
          <ChipGroup
            legend="Producent nici"
            hideLegend
            name="thread"
            value={s.thread}
            options={[
              { value: "dmc", label: "DMC" },
              { value: "ariadna", label: "Ariadna", disabled: true },
            ]}
            onChange={s.setThread}
          />
        </Collapsible>

        <Collapsible title="Ilość kolorów">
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
        </Collapsible>

        <Collapsible title="Rozmiar wzoru" defaultOpen>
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
        </Collapsible>

                <Collapsible title="Wygląd podglądu">
          <div className={styles.sectionBody}>
            <div className={styles.zoom}>
              <button
                type="button"
                className={styles.zoomButton}
                onClick={() => s.zoom(1)}
                disabled={s.cell >= ZOOM.max}
              >
                Powiększ
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.8" fill="none" />
                  <path d="M15 15l6 6M7 10h6M10 7v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
              <button
                type="button"
                className={styles.zoomButton}
                onClick={() => s.zoom(-1)}
                disabled={s.cell <= ZOOM.min}
              >
                Pomniejsz
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.8" fill="none" />
                  <path d="M15 15l6 6M7 10h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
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
        </Collapsible>
      </aside>

            <Button
        variant="normal"
        disabled={!pattern}
        onClick={() => pattern && onEdit(pattern, s.title, s.settings.densityPerInch)}
        className={styles.edit}
      >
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
        <ConfirmDialog
      open={confirmOpen}
      question="Czy na pewno chcesz przerwać tworzenie?"
      onConfirm={onCancel}
      onClose={() => setConfirmOpen(false)}
    />
  </div>
  
);
}