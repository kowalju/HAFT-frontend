"use client";

import { useState } from "react";
import ModePicker from "./ModePicker";
import { prepareImage } from "@/lib/wasm";

export default function PatternGenerator() {
 
const [bytes, setBytes] = useState<Uint8Array | null>(null);
const [fileName, setFileName] = useState("");
const [error, setError] = useState("");

async function loadFile(file: File | undefined) {
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    setError("To nie jest plik graficzny.");
    return;
  }
  try {
    setError("");
    setBytes(await prepareImage(file));
    setFileName(file.name);
  } catch (err) {
    setError(`Nie udało się wczytać zdjęcia: ${String(err)}`);
  }
}

if (!bytes) {
  return <ModePicker onFile={loadFile} error={error} />;
}

return (
  <div>
    <p>Widok 2: edytor ({fileName})</p>
    <button type="button" onClick={() => setBytes(null)}>
      TEST: wróć do widoku 1
    </button>
  </div>
);
}