"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { getPattern, type PatternDetails } from "@/lib/api/patterns";

export default function PatternPage() {
  const { id } = useParams<{ id: string }>();
  const { status } = useAuth();
  const [pattern, setPattern] = useState<PatternDetails | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status !== "in") return;
    getPattern(id)
      .then(setPattern)
      .catch((err) => setError(err instanceof Error ? err.message : "Nie udało się wczytać wzoru."));
  }, [id, status]);

  if (status === "loading") return null;
  if (status === "out") return <main><p>Zaloguj się, aby zobaczyć ten wzór.</p></main>;
  if (error) return <main><p role="alert">{error}</p></main>;
  if (!pattern) return <main><p>Wczytuję…</p></main>;

  return (
    <main>
      <h1>{pattern.title}</h1>
      <img src={pattern.objectS3Url.patternUrl} alt={`Wzór: ${pattern.title}`} />
      <p>{pattern.canvasWidth} × {pattern.canvasHeight} ściegów, {pattern.visibility === "PUBLIC" ? "publiczny" : "prywatny"}</p>
    </main>
  );
}