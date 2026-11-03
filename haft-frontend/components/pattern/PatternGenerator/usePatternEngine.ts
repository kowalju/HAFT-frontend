"use client";

import { useEffect, useState } from "react";
import {
  generatePattern,
  type PatternParams,
  type PatternResult,
} from "@/lib/wasm";

export default function usePatternEngine(bytes: Uint8Array, params: PatternParams) {
  const { unitIsCm, width, height, densityPerInch, colors, k } = params;

  const [pattern, setPattern] = useState<PatternResult | null>(null);
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      setIsError(false);
      setStatus("Liczę…");
      await new Promise((r) => setTimeout(r, 20));
      if (cancelled) return;
      try {
        const result = await generatePattern(bytes, {
          unitIsCm,
          width,
          height,
          densityPerInch,
          colors,
          k,
        });
        if (cancelled) return;
        setPattern(result);
        setStatus("");
      } catch (err) {
        if (cancelled) return;
        setIsError(true);
        setStatus(typeof err === "string" ? err : (err as Error).message);
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [bytes, unitIsCm, width, height, densityPerInch, colors, k]);

  return { pattern, status, isError };
}