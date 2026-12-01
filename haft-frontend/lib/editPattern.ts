import type { PatternResult } from "./wasm";
import type { Thread } from "./dmc";
import { SYMBOLS } from "@/lib/symbols";

export function clonePattern(p: PatternResult): PatternResult {
    return {
        ...p,
        indices: p.indices.slice(),
        legend: p.legend.map((l) => ({ ...l })),
    };
}

export function ensureColor(p: PatternResult, thread: Thread): number {
    const found = p.legend.findIndex((l) => l.code === thread.code);
    if (found !== -1) return found;

    const used = new Set(p.legend.map((l) => l.symbol));
    const symbol = SYMBOLS.find((s) => !used.has(s)) ?? "?";
    p.legend.push({ code: thread.code, name: thread.name, rgb: thread.rgb, count: 0, symbol });
    return p.legend.length - 1;
}

export function paintStitch(p: PatternResult, x: number, y: number, colorIndex: number): boolean {
  const pos = y * p.width + x;
  const old = p.indices[pos];
  if (old === colorIndex) return false;
  p.indices[pos] = colorIndex;
  p.legend[old].count--;
  p.legend[colorIndex].count++;
  return true;
}

export function compactPattern(p: PatternResult): PatternResult {
  const kept = p.legend
    .map((entry, oldIndex) => ({ entry, oldIndex }))
    .filter(({ entry }) => entry.count > 0);

  const newIndexOf = new Map(kept.map(({ oldIndex }, newIndex) => [oldIndex, newIndex]));

  return {
    ...p,
    legend: kept.map(({ entry }) => entry),
    indices: p.indices.map((i) => newIndexOf.get(i) ?? 0),
  };
}