"use client";

import { useState } from "react";
import type { PatternParams } from "@/lib/wasm";

export const UNIT = {
  cm: { label: "cm", min: 2, max: 100, w: 20, h: 15 },
  st: { label: "ściegi", min: 20, max: 300, w: 120, h: 90 },
};

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export default function usePatternSettings(fileName: string) {
  const [title, setTitle] = useState(fileName.replace(/\.[^.]+$/, ""));

  const [settings, setSettings] = useState<PatternParams>({
    unitIsCm: true,
    width: UNIT.cm.w,
    height: 0,
    densityPerInch: 14,
    colors: 30,
    k: 8,
  });

  const [keep, setKeep] = useState(true);
  const [heightValue, setHeightValue] = useState(UNIT.cm.h);
  const [colorsText, setColorsText] = useState("30");
  const [thread, setThread] = useState("dmc");

  const [cell, setCell] = useState(12);
  const [symbols, setSymbols] = useState(false);
  const [grid, setGrid] = useState(false);

  const unit = settings.unitIsCm ? UNIT.cm : UNIT.st;

  function update(patch: Partial<PatternParams>) {
    setSettings((prev) => ({ ...prev, ...patch }));
  }

  function commitColors() {
    const n = clamp(Number(colorsText) || 2, 2, 60);
    setColorsText(String(n));
    update({ colors: n });
  }

  function changeUnit(cm: boolean) {
    const u = cm ? UNIT.cm : UNIT.st;
    update({ unitIsCm: cm, width: u.w });
    setHeightValue(u.h);
  }

  const params: PatternParams = {
    ...settings,
    height: keep ? 0 : heightValue,
  };

  return {
    title, settings, keep, heightValue, colorsText, thread,
    cell, symbols, grid, unit, params,
    setTitle, update, setKeep, setHeightValue, setColorsText, setThread,
    setCell, setSymbols, setGrid, commitColors, changeUnit,
  };
}