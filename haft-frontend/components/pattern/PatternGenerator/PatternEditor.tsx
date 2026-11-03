"use client";

import { useRef, useEffect } from "react";
import { drawPattern } from "@/lib/wasm";
import usePatternEngine from "./usePatternEngine";
import usePatternSettings from "./usePatternSettings";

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
    <div>
      <canvas ref={canvasRef} hidden={!pattern} />
      <p aria-live="polite">{status}</p>
      <button type="button" onClick={onCancel}>
        TEST: wróć
      </button>
    </div>
  );
}