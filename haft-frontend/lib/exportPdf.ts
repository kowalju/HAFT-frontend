import { jsPDF } from "jspdf";
import { drawPattern, type PatternResult } from "./wasm";

const PDF_CELL = 16;

function textColorFor([r,g,b]: [number, number, number]) {
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return lum > 140 ? "#000" : "#fff";
}

function drawLegend(pattern: PatternResult, title: string) {
    const rows = [...pattern.legend].sort((a,b) => b.count - a.count);
    const rowH = 48;
    const headH = 110;
    const width = 1000;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = headH + rows.length * rowH + 40;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#000";
    ctx.textBaseline = "middle";
    ctx.font = "600 34px system-ui, sans-serif";
    ctx.fillText(title, 40, 45);
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText(
      `${pattern.width} × ${pattern.height} ściegów, ${pattern.legend.length} kolorów`,
      40,
      85
  );

  rows.forEach((c, i) => {
    const y = headH + i * rowH;

    ctx.fillStyle = `rgb(${c.rgb.join(",")})`;
    ctx.fillRect(40, y, 36, 36);
    ctx.strokeStyle = "rgba(0,0,0,0.4)";
    ctx.strokeRect(40, y, 36, 36);

    ctx.fillStyle = textColorFor(c.rgb);
    ctx.font = "24px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(c.symbol ?? "", 58, y + 19);

    ctx.fillStyle = "#000";
    ctx.font = "22px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`DMC ${c.code}`, 100, y + 19);
    ctx.fillText(c.name, 260, y + 19);
    ctx.textAlign = "right";
    ctx.fillText(String(c.count), width - 40, y + 19);
  });

  return canvas;
}

export async function downloadPatternPdf(
  pattern: PatternResult,
  title: string,
  photoBytes: Uint8Array
) {

  const bitmap = await createImageBitmap(new Blob([new Uint8Array(photoBytes)]));
  const photoCanvas = document.createElement("canvas");
  photoCanvas.width = bitmap.width;
  photoCanvas.height = bitmap.height;
  photoCanvas.getContext("2d")!.drawImage(bitmap, 0, 0);
  bitmap.close();

  const patternCanvas = document.createElement("canvas");
  drawPattern(patternCanvas, pattern, { cell: PDF_CELL, symbols: true, grid: true });
  const legendCanvas = drawLegend(pattern, title);

  const iw = photoCanvas.width;
  const ih = photoCanvas.height;
  const pdf = new jsPDF({
    orientation: iw >= ih ? "landscape" : "portrait",
    unit: "px",
    format: [iw, ih],
  });
  pdf.addImage(photoCanvas.toDataURL("image/jpeg", 0.9), "JPEG", 0, 0, iw, ih);

  const pw = patternCanvas.width;
  const ph = patternCanvas.height;
  pdf.addPage([pw, ph], pw >= ph ? "landscape" : "portrait");
  pdf.addImage(patternCanvas.toDataURL("image/png"), "PNG", 0, 0, pw, ph);

  const lw = legendCanvas.width;
  const lh = legendCanvas.height;
  pdf.addPage([lw, lh], lw >= lh ? "landscape" : "portrait");
  pdf.addImage(legendCanvas.toDataURL("image/png"), "PNG", 0, 0, lw, lh);

  pdf.save(`${title || "wzor"}.pdf`);
}