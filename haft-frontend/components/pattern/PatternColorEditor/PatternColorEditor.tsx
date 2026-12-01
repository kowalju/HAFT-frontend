"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { drawPattern, type PatternResult } from "@/lib/wasm";
import { DMC_THREADS, type Thread } from "@/lib/dmc";
import { clonePattern, ensureColor, paintStitch, compactPattern } from "@/lib/editPattern";
import Button from "@/components/ui/Button/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog/ConfirmDialog";
import styles from "./PatternColorEditor.module.css";

const MIN_CELL = 4;
const MAX_CELL = 40;

type PatternColorEditorProps = {
  initialPattern: PatternResult;
  onCancel: () => void;
  onNext: (pattern: PatternResult) => void;
};

function rgbCss(rgb: [number, number, number]) {
  return `rgb(${rgb.join(",")})`;
}

export default function PatternColorEditor({ initialPattern, onCancel, onNext }: PatternColorEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pattern, setPattern] = useState<PatternResult>(() => clonePattern(initialPattern));
  const [cell, setCell] = useState(10);
  const [pipette, setPipette] = useState(false);
  const [brush, setBrush] = useState<Thread | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [colorQuery, setColorQuery] = useState("");

  const workRef = useRef<PatternResult | null>(null);
  const colorIndexRef = useRef(0);

  useEffect(() => {
    if (canvasRef.current) {
      drawPattern(canvasRef.current, pattern, { cell, symbols: cell >= 14, grid: cell >= 6 });
    }
  }, [pattern, cell]);

  function zoom(step: number) {
    setCell((c) => Math.min(MAX_CELL, Math.max(MIN_CELL, c + step)));
  }

  function stitchAt(e: PointerEvent<HTMLCanvasElement>) {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const realCell = canvas.width / pattern.width;
    const scale = canvas.width / rect.width;
    const x = Math.floor(((e.clientX - rect.left) * scale) / realCell);
    const y = Math.floor(((e.clientY - rect.top) * scale) / realCell);
    if (x < 0 || y < 0 || x >= pattern.width || y >= pattern.height) return null;
    return { x, y, realCell };
  }

  function paintAt(e: PointerEvent<HTMLCanvasElement>) {
    const work = workRef.current;
    const hit = stitchAt(e);
    if (!work || !hit) return;
    if (paintStitch(work, hit.x, hit.y, colorIndexRef.current)) {
      const ctx = e.currentTarget.getContext("2d")!;
      ctx.fillStyle = rgbCss(work.legend[colorIndexRef.current].rgb);
      ctx.fillRect(hit.x * hit.realCell, hit.y * hit.realCell, hit.realCell, hit.realCell);
    }
  }

  function handlePointerDown(e: PointerEvent<HTMLCanvasElement>) {
    if (pipette) {
      const hit = stitchAt(e);
      if (!hit) return;
      const entry = pattern.legend[pattern.indices[hit.y * pattern.width + hit.x]];
      setBrush({ code: entry.code, name: entry.name, rgb: entry.rgb });
      setPipette(false);
      return;
    }
    if (!brush) return;

    const work = clonePattern(pattern);
    colorIndexRef.current = ensureColor(work, brush);
    workRef.current = work;
    e.currentTarget.setPointerCapture(e.pointerId);
    paintAt(e);
  }

  function handlePointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (workRef.current) paintAt(e);
  }

  function handlePointerUp() {
    if (!workRef.current) return;
    setPattern(workRef.current);
    workRef.current = null;
  }

  const onImage = pattern.legend.filter((l) => l.count > 0);
  const q = colorQuery.trim().toLowerCase();
  const others = q
    ? DMC_THREADS.filter((t) => t.code.toLowerCase().includes(q) || t.name.toLowerCase().includes(q))
    : DMC_THREADS;

  function renderSwatch(thread: Thread) {
    const active = brush?.code === thread.code;
    return (
      <button
        key={thread.code}
        type="button"
        className={`${styles.swatch} ${active ? styles.swatchActive : ""}`}
        style={{ backgroundColor: rgbCss(thread.rgb) }}
        title={`DMC ${thread.code} ${thread.name}`}
        aria-label={`DMC ${thread.code} ${thread.name}`}
        aria-pressed={active}
        onClick={() => setBrush(active ? null : thread)}
      />
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.tools}>
        <button type="button" className={styles.tool} onClick={() => zoom(2)} disabled={cell >= MAX_CELL}>
          Powiększ
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.8" fill="none" />
            <path d="M15 15l6 6M7 10h6M10 7v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <button type="button" className={styles.tool} onClick={() => zoom(-2)} disabled={cell <= MIN_CELL}>
          Pomniejsz
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.8" fill="none" />
            <path d="M15 15l6 6M7 10h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <button type="button" className={`${styles.tool} ${pipette ? styles.toolActive : ""}`}
          aria-pressed={pipette} onClick={() => setPipette((p) => !p)}>
          Pipeta
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M14.5 5.5l4 4M17 3l4 4-3 3-4-4zM14 6l-9 9-1 5 5-1 9-9"
              stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <aside className={styles.colors}>
        <h2 className={styles.colorsTitle}>Kolory</h2>
        <h3 className={styles.colorsSub}>Na obrazku</h3>
        <div className={styles.swatches}>
          {onImage.map((c) => (
            renderSwatch({ code: c.code, name: c.name, rgb: c.rgb })
          ))}
        </div>

        <p className={styles.selectedInfo}>
          {brush ? (
            <>
              <span className={styles.brushDot} style={{ backgroundColor: rgbCss(brush.rgb) }} />
              DMC {brush.code} {brush.name}
            </>
          ) : (
            "Wybierz kolor, a potem klikaj we wzór"
          )}
        </p>

        <h3 className={styles.colorsSub}>Inne</h3>
        <div className={styles.colorSearch}>
          <input
            className={styles.colorSearchInput}
            placeholder="Wyszukaj koloru..."
            aria-label="Wyszukaj koloru po kodzie lub nazwie"
            value={colorQuery}
            onChange={(e) => setColorQuery(e.target.value)}
          />
          <span className={styles.colorSearchIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18">
              <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="M15 15l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
        </div>
        <div className={styles.swatches}>
          {others.length === 0 && <p className={styles.noResults}>Brak kolorów</p>}
          {others.map((t) => renderSwatch(t))}
        </div>
      </aside>

      <div className={`${styles.preview} ${pipette ? styles.pipetteMode : brush ? styles.brushMode : ""}`}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      <div className={styles.actions}>
        <Button variant="dismiss" onClick={() => setConfirmOpen(true)}>Przerwij edycję</Button>
        <Button variant="normal" onClick={() => onNext(compactPattern(pattern))}>Dalej</Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        question="Czy na pewno chcesz przerwać edycję?"
        onConfirm={onCancel}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}