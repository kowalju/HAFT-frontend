"use client";
import { useEffect, useState } from "react";
import { getMyPatterns, getFavouritePatterns, changePatternVisibility, deletePattern, type Visibility } from "@/lib/api/patterns";
import { fullName } from "@/lib/format";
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
    case "Udostępnione": return !p.saved && p.visibility !== "PRIVATE";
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
    const [mine, favourites] = await Promise.all([getMyPatterns(), getFavouritePatterns()]);
    if (cancelled) return;
    setPatterns([
      ...mine.content.map((p) => ({ ...p, saved: false })),
      ...favourites.content.map((p) => ({ ...p, saved: true })),
    ]);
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
      <main className={styles.message}>
        <p className={styles.loginInfo}>
          Biblioteka jest dostępna po zalogowaniu.{" "}
          <button type="button" className={styles.loginLink} onClick={() => openAuth("login")}>
            Zaloguj się
          </button>
        </p>
      </main>
    );
  }

  const visible = patterns.filter(
    (p) => matchesFilter(p, filter) && p.title.toLowerCase().includes(search.toLowerCase())
  );

  const selected = patterns.find((p) => p.id === selectedId) ?? null;

  async function handleVisibility(id: string, visibility: Visibility) {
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

function handleFavourite(id: string, isFavourite: boolean) {
  if (!isFavourite) {
    setPatterns((prev) => prev.filter((p) => !(p.saved && p.id === id)));
    setSelectedId(null);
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
          key={`${p.saved ? "saved" : "mine"}-${p.id}`}
          pattern={{ id: p.id, title: p.title, author: p.saved ? fullName(p.owner) : "", imageUrl: p.url }}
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
        key={selectedId ?? "none"}
        pattern={selected && selected.saved ? selected : null}
        onClose={() => setSelectedId(null)}
        onFavouriteChange={handleFavourite}
      />
    </main>
  );
}