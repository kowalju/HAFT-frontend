import { getPattern } from "@/lib/api/patterns";
import type { PatternResult } from "./wasm";

export type SavedPattern = {
    title: string;
    pattern: PatternResult;
    imageBytes: Uint8Array;
    density: number;
}

export async function loadSavedPattern(id: string): Promise<SavedPattern> {
    const details = await getPattern(id);

    const [dataRes, imageRes] = await Promise.all([
        fetch(details.objectS3Url.thumbnail),
        fetch(details.objectS3Url.patternUrl),
    ]);
    if (!dataRes.ok || !imageRes.ok) {
        throw new Error("Nie udało się pobrać plików wzorów.");
    }

    const data = await dataRes.json();
    const pattern: PatternResult = {
        width: data.width,
        height: data.height,
        indices: Uint16Array.from(data.indices),
        legend: data.legend,
    };

    return {
        title: details.title,
        pattern,
        imageBytes: new Uint8Array(await imageRes.arrayBuffer()),
        density: details.canvasDensity,
    };
}