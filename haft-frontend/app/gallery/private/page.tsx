"use client";
import { useEffect, useState } from "react";
import { getMyPatterns, getPattern, changePatternVisibility, deletePattern } from "@/lib/api/patterns";
import { errorText } from "@/lib/format";
import { useAuth } from "@/lib/auth/AuthContext";
import Button from "@/components/ui/Button/Button";
import GalleryToolbar from "@/components/gallery/GalleryToolbar/GalleryToolbar";
import PatternCard from "@/components/pattern/PatternCard/PatternCard";
import PatternModal from "@/components/pattern/PatternModal/PatternModal";
import OwnPatternModal from "@/components/pattern/OwnPatternModal/OwnPatternModal";
import type { LibraryPattern } from "@/lib/types/pattern";
import styles from "../gallery.module.css";

const FILTERS = ["Wszystkie", "Udostępnione", "Prywatne", "Zapisane"];

function matchesFilter(p: LibraryPattern, filter: string | null) {
  switch(filter) {
    case "Udostępnione": return !p.saved && p.visibility === "PUBLIC";
    case "Prywatne": return !p.saved && p.visibility === "PRIVATE";
    case "Zapisane": return p.saved;
    default: return true;  
  }
}

export default function LibraryPage() {
  const { status, openAuth } = useAuth();
 const [patterns, setPatterns] = useState<LibraryPattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<string | null>("Wszystkie");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
  if (status !== "in") return;
  let cancelled = false;

  async function load() {
    try {
      const res = await getMyPatterns();
      const withVisibility = await Promise.all(
        res.content.map(async (p) => {
          const details = await getPattern(p.id);
          return {
            id: p.id,
            title: p.title,
            url: details.objectS3Url.patternUrl,
            ownerName: p.ownerName,
            visibility: details.visibility,
            saved: false,
          };
        })
      );
      if (!cancelled) setPatterns(withVisibility);
    } catch (err) {
      if (!cancelled) setError(errorText(err, "Nie udało się wczytać wzorów."));
    } finally {
      if (!cancelled) setLoading(false);
    }
  }

  load();
  return () => { cancelled = true; };
}, [status]);

  if (status === "loading") return null;
  if (status === "out") {
    return (
      <main className={styles.page}>
        <p>Zaloguj się, aby zobaczyć swoje wzory.</p>
        <Button variant="normal" onClick={() => openAuth("login")}>Zaloguj się</Button>
      </main>
    );
  }

  const visible = patterns.filter(
    (p) => matchesFilter(p, filter) && p.title.toLowerCase().includes(search.toLowerCase())
  );

  const selected = patterns.find((p) => p.id === selectedId) ?? null;

  async function handleVisibility(id: string, visibility: "PUBLIC" | "PRIVATE") {
  try {
    await changePatternVisibility(id, visibility);
    setPatterns((prev) => prev.map((p) => (p.id === id ? { ...p, visibility } : p)));
  } catch (err) {
    setError(errorText(err, "Nie udało się zmienić widoczności."));
  }
}

async function handleDelete(id: string) {
  try {
    await deletePattern(id);
    setPatterns((prev) => prev.filter((p) => p.id !== id));
    setSelectedId(null);
  } catch (err) {
    setError(errorText(err, "Nie udało się usunąć wzoru."));
  }
}

  return (
    <main className={styles.page}>
      <GalleryToolbar options={FILTERS} active={filter} onFilter={setFilter} onSearch={setSearch} />

      {error && <p role="alert">{error}</p>}
  {loading && <p>Wczytuję…</p>}
  {!loading && visible.length === 0 && <p>Brak wzorów.</p>}

      <div className={styles.grid}>
        {visible.map((p) => (
          <PatternCard
          key={p.id}
          pattern={{ id: p.id, title: p.title, author: p.saved ? p.ownerName : "", imageUrl: p.url }}
            showLike={false}
            onOpen={() => setSelectedId(p.id)}
          />
        ))}
      </div>

      <OwnPatternModal
      pattern={selected && !selected.saved ? selected : null}
      onClose={() => setSelectedId(null)}
      onVisibilityChange={handleVisibility}
      onDelete={handleDelete}
      />
      <PatternModal
      pattern={selected && selected.saved 
        ? { id:selected.id, title: selected.title, ownerName: selected.ownerName, url: selected.url, interactions: { reactions: {}, myReaction: null, commentCount: 0 } }
        : null}
        onClose={() => setSelectedId(null)}
        />
    </main>
  );
}