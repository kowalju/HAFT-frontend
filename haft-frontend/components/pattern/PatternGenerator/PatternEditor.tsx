"use client";

import { useRef, useEffect } from "react";
import { drawPattern } from "@/lib/wasm";
import usePatternEngine from "./usePatternEngine";
import usePatternSettings from "./usePatternSettings";
import styles from "./PatternEditor.module.css"
import Button from "@/components/ui/Button/Button";
import TextField from "@/components/ui/TextField/TextField";
import ChipGroup from "@/components/ui/ChipGroup/ChipGroup";

type PatternEditorProps = {
  bytes: Uint8Array;
  fileName: string;
  onCancel: () => void;
};

export default function PatternEditor({ bytes, fileName, onCancel }: PatternEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const s = usePatternSettings(fileName);
  const { pattern, status, isError } = usePatternEngine(bytes, s.params);

  useEffect(() => {
    if (pattern && canvasRef.current) {
      drawPattern(canvasRef.current, pattern, {
        cell: s.cell,
        symbols: s.symbols,
        grid: s.grid,
      });
    }
  }, [pattern, s.cell, s.symbols, s.grid]);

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
        <TextField label="Tytuł" value={s.title} onChange={(e) => s.setTitle(e.target.value)} />
      </div>

      <Button variant="dismiss" onClick={onCancel} className={styles.cancel}>
        Przerwij tworzenie
      </Button>

      <aside className={styles.settings} aria-label="Ustawienia wzoru">
        <section className={styles.section}>
          <ChipGroup
            legend="Gęstość kanwy"
            name="density"
            value={String(s.settings.densityPerInch)}
            options={[11, 14, 16, 18, 20, 22].map((d) => ({
              value: String(d),
              label: `${d} ct`,
              disabled: !s.settings.unitIsCm,
            }))}
            onChange={(v) => s.update({ densityPerInch: Number(v) })}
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
              min={2}
              max={60}
              value={s.colorsText}
              onChange={(e) => s.setColorsText(e.target.value)}
              onBlur={s.commitColors}
              onKeyDown={(e) => {
                if (e.key === "Enter") s.commitColors();
              }}
            />
            <p className={styles.hint}>max 60 kolorów</p>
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
      <Button variant="normal" disabled className={styles.next}>
        Dalej
      </Button>
    </div>
  </div>
);
}