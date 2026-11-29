"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import Button from "@/components/ui/Button/Button";
import GalleryToolbar from "@/components/gallery/GalleryToolbar/GalleryToolbar";
import PatternCard from "@/components/pattern/PatternCard/PatternCard";
import PatternModal from "@/components/pattern/PatternModal/PatternModal";
import OwnPatternModal from "@/components/pattern/OwnPatternModal/OwnPatternModal";
import { libraryPattern } from "@/lib/mock-data";
import type { LibraryPattern } from "@/lib/types/pattern";
import styles from "../gallery.module.css";
import { changePatternVisability } from "@/lib/api/patterns";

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
  //pobieranie wzorów użytkownika
  const [patterns, setPatterns] = useState<LibraryPattern[]>(libraryPattern);
  const [filter, setFilter] = useState<string | null>("Wszystkie");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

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

  function handleVisibility(id: string, visibility: "PUBLIC" | "PRIVATE") {
    //await changePatternVisability(id, visibility);
    setPatterns((prev) => prev.map((p) => (p.id === id ? { ...p, visibility}: p)));
  }

  function handleDelete(id: string) {
    //await deletePattern(id);
    setPatterns((prev) => prev.filter((p) => p.id !== id));
    setSelectedId(null);
  }

  return (
    <main className={styles.page}>
      <GalleryToolbar options={FILTERS} active={filter} onFilter={setFilter} onSearch={setSearch} />

      {visible.length === 0 && <p>Brak wzorów.</p>}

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
        ? { id:selected.id, title: selected.title, ownerName: selected.ownerName, url: selected.url }
        : null}
        onClose={() => setSelectedId(null)}
        />
    </main>
  );
}