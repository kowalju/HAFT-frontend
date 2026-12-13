export type LegendEntry = {
  code: string;
  name: string;
  rgb: [number, number, number];
  count: number;
  symbol?: string;
};

export type PatternResult = {
  width: number;
  height: number;
  indices: Uint16Array;
  legend: LegendEntry[];
};

export type PatternStyleName = "Photo" | "Graphic";

export type PatternParams = {
  unitIsCm: boolean;
  width: number;
  height: number;
  densityPerInch: number;
  colors: number;
  k: number;
  style: PatternStyleName;
};

type RawPattern = {
  width(): number;
  height(): number;
  indices(): Uint16Array;
  legend_json(): string;
  free(): void;
};

type WasmModule = {
  default: () => Promise<unknown>;
   PatternStyle: Record<PatternStyleName, number>;
  generate_pattern: (
    bytes: Uint8Array,
    unitIsCm: boolean,
    width: number,
    height: number,
    densityPerInch: number,
    colors: number,
    k: number,
    style: number
  ) => RawPattern;
};

let modulePromise: Promise<WasmModule> | null = null;

export function loadWasm(): Promise<WasmModule> {
  if (!modulePromise) {
    modulePromise = (async () => {
      const url = "/wasm/prototype.js";
      const mod = (await import(/* webpackIgnore: true */ url)) as WasmModule;
      await mod.default();
      return mod;
    })().catch((e) => {
      modulePromise = null;
      throw e;
    });
  }
  return modulePromise;
}

export async function generatePattern(
  bytes: Uint8Array,
  p: PatternParams
): Promise<PatternResult> {
  const wasm = await loadWasm();
    const raw = wasm.generate_pattern(
    bytes, p.unitIsCm, p.width, p.height, p.densityPerInch, p.colors, p.k,
    wasm.PatternStyle[p.style]
  );
  try {
    return {
      width: raw.width(),
      height: raw.height(),
      indices: raw.indices(),
      legend: JSON.parse(raw.legend_json()),
    };
  } finally {
    raw.free();
  }
}

export async function prepareImage(file: File, maxSide = 2000): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Nie udało się zakodować zdjęcia"))),
      "image/png"
    )
  );
  return new Uint8Array(await blob.arrayBuffer());
}

export type DrawOptions = { cell: number; symbols: boolean; grid: boolean };

const MAX_CANVAS_SIDE = 8000;

export function drawPattern(
  canvas: HTMLCanvasElement,
  pat: PatternResult,
  { cell: wantedCell, symbols, grid }: DrawOptions
) {
  const maxCell = Math.max(1, Math.floor(MAX_CANVAS_SIDE / Math.max(pat.width, pat.height)));
  const cell = Math.min(wantedCell, maxCell);
  canvas.width = pat.width * cell;
  canvas.height = pat.height * cell;
  const ctx = canvas.getContext("2d")!;

  const css = pat.legend.map((c) => `rgb(${c.rgb[0]},${c.rgb[1]},${c.rgb[2]})`);
  const textColor = pat.legend.map((c) => {
    const lum = 0.299 * c.rgb[0] + 0.587 * c.rgb[1] + 0.114 * c.rgb[2];
    return lum > 150 ? "#000" : "#fff";
  });

  for (let y = 0; y < pat.height; y++) {
    for (let x = 0; x < pat.width; x++) {
      const idx = pat.indices[y * pat.width + x];
      if (css[idx] === undefined) continue;
      ctx.fillStyle = css[idx];
      ctx.fillRect(x * cell, y * cell, cell, cell);
    }
  }

  if (symbols && cell >= 8) {
    ctx.font = `${Math.floor(cell * 0.7)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let y = 0; y < pat.height; y++) {
      for (let x = 0; x < pat.width; x++) {
        const idx = pat.indices[y * pat.width + x];
        if (css[idx] === undefined) continue;
        ctx.fillStyle = textColor[idx];
        ctx.fillText(pat.legend[idx].symbol ?? "", x * cell + cell / 2, y * cell + cell / 2 + 1);
      }
    }
  }

  if (grid && cell >= 6) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath();
    for (let x = 0; x <= pat.width; x++) {
      if (x % 10 === 0) continue;
      const px = x * cell + (x === pat.width ? -0.5 : 0.5);
      ctx.moveTo(px, 0);
      ctx.lineTo(px, canvas.height);
    }
    for (let y = 0; y <= pat.height; y++) {
      if (y % 10 === 0) continue;
      const py = y * cell + (y === pat.height ? -0.5 : 0.5);
      ctx.moveTo(0, py);
      ctx.lineTo(canvas.width, py);
    }
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(0,0,0,0.6)";
    ctx.beginPath();
    for (let x = 0; x <= pat.width; x += 10) {
      const px = Math.min(x * cell, canvas.width - 1);
      ctx.moveTo(px, 0);
      ctx.lineTo(px, canvas.height);
    }
    for (let y = 0; y <= pat.height; y += 10) {
      const py = Math.min(y * cell, canvas.height - 1);
      ctx.moveTo(0, py);
      ctx.lineTo(canvas.width, py);
    }
    ctx.stroke();
  }
}