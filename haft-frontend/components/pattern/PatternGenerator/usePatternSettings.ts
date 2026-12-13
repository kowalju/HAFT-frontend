"use client";

import { useState } from "react";
import type { PatternParams } from "@/lib/wasm";

export const STITCHES = { min: 40, max: 250 };
export const COLORS = { min: 4, max: 50 };
export const DENSITIES = [11, 14, 16, 18];

export const UNIT = {
  cm: { label: "cm", w: 20, h: 15 },
  st: { label: "ściegi", min: STITCHES.min, max: STITCHES.max, w: 120, h: 90 },
};

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function cmRange(density: number) {
  return {
    min: Math.ceil((STITCHES.min * 2.54) / density),
    max: Math.floor((STITCHES.max * 2.54) / density),
  };
}

export const ZOOM = { min: 2, max: 40, step: 2 };

export default function usePatternSettings(fileName: string) {
  const [title, setTitle] = useState(fileName.replace(/\.[^.]+$/, ""));

  const [settings, setSettings] = useState<PatternParams>({
    unitIsCm: true,
    width: UNIT.cm.w,
    height: 0,
    densityPerInch: 14,
    colors: 30,
    k: 8,
    style: "Photo",
  });

  const [keep, setKeep] = useState(true);
  const [heightValue, setHeightValue] = useState(UNIT.cm.h);
  const [colorsText, setColorsText] = useState("30");
  const [thread, setThread] = useState("dmc");

  const [cell, setCell] = useState(12);
  const [symbols, setSymbols] = useState(false);
  const [grid, setGrid] = useState(false);

  const unit = settings.unitIsCm
    ? { ...UNIT.cm, ...cmRange(settings.densityPerInch) }
    : UNIT.st;

  function update(patch: Partial<PatternParams>) {
    setSettings((prev) => ({ ...prev, ...patch }));
  }

  function commitColors() {
    const n = clamp(Number(colorsText) || COLORS.min, COLORS.min, COLORS.max);
    setColorsText(String(n));
    update({ colors: n });
  }

  function changeUnit(cm: boolean) {
    const u = cm ? UNIT.cm : UNIT.st;
    update({ unitIsCm: cm, width: u.w });
    setHeightValue(u.h);
  }

  function changeDensity(density: number) {
    if (settings.unitIsCm) {
      const r = cmRange(density);
      update({ densityPerInch: density, width: clamp(settings.width, r.min, r.max) });
      setHeightValue((h) => clamp(h, r.min, r.max));
    } else {
      update({ densityPerInch: density });
    }
  }

    function zoom(direction: 1 | -1) {
    setCell((c) => clamp(c + direction * ZOOM.step, ZOOM.min, ZOOM.max));
  }

    function fitCell(n: number) {
    setCell(clamp(n, ZOOM.min, ZOOM.max));
  }

  const params: PatternParams = {
    ...settings,
    height: keep ? 0 : heightValue,
  };

  return {
    title, settings, keep, heightValue, colorsText, thread,
    cell, symbols, grid, unit, params,
    setTitle, update, setKeep, setHeightValue, setColorsText, setThread,
    zoom, fitCell, setSymbols, setGrid, commitColors, changeUnit, changeDensity,
  };
}