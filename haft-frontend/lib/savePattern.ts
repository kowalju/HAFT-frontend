import { createPattern } from "@/lib/api/patterns";
import { buildPatternImage, buildPatternData } from "@/lib/patternFiles";
import type { PatternResult } from "@/lib/wasm";

export async function saveNewPattern(pattern: PatternResult, title: string, density: number) {
  return createPattern(
    {
      title: title.trim() || "Bez tytułu",
      visibility: "PRIVATE",
      canvasDensity: density,
      canvasWidth: pattern.width,
      canvasHeight: pattern.height,
      colorCount: pattern.legend.length,
    },
    await buildPatternImage(pattern),
    buildPatternData(pattern)
  );
}