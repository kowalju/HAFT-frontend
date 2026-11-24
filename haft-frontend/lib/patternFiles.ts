import { drawPattern, type PatternResult } from "@/lib/wasm";

export function buildPatternImage(pattern: PatternResult): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const cell = Math.max(2, Math.floor(1000 / Math.max(pattern.width, pattern.height)));
  drawPattern(canvas, pattern, { cell, symbols: false, grid: false });

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Nie udało się przygotować obrazu."))),
      "image/png"
    );
  });
}

export function buildPatternData(pattern: PatternResult): Blob {
  const json = JSON.stringify({
    width: pattern.width,
    height: pattern.height,
    indices: Array.from(pattern.indices),
    legend: pattern.legend,
  });
  return new Blob([json], { type: "application/json" });
}