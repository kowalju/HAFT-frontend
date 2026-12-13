"use client"

import { useEffect, useState } from "react";
import PatternCard from "@/components/pattern/PatternCard/PatternCard";
import Pagination from "@/components/ui/Pagination/Pagination";
import { getPatterns, getPopularPatterns, getRecommendedPatterns, type PatternPage } from "@/lib/api/patterns";
import styles from "./gallery.module.css"
import GalleryToolbar from "@/components/gallery/GalleryToolbar/GalleryToolbar";
import PatternModal from "@/components/pattern/PatternModal/PatternModal";
import { useAuth } from "@/lib/auth/AuthContext";
import { fullName } from "@/lib/format";

export default function GalleryPage() {
    const [page, setPage] = useState(0);
    const [data, setData] = useState<PatternPage | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const selected = data?.content.find((p) => p.id === selectedId) ?? null;
    const { status, openAuth } = useAuth();

    useEffect(() => {
        if (status === "loading") return;
        if (filter === "Polecane" && status !== "in") return;
        let cancelled = false;
        setLoading(true);
        setError("");

        loadPage(filter, page)
        .then((res) => {
            if(!cancelled) setData(res);
        })
        .catch((err) => {
            if(!cancelled) setError(err instanceof Error ? err.message: "Nie udało się wczytać galerii.")
        })
        .finally(() => {
            if(!cancelled) setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [page, status]);

    const visible = (data?.content ?? []).filter((p) =>
      p.title.toLowerCase().includes(search.toLowerCase())
    );

    function handleLike(id: string, liked: boolean, likes: number) {
  setData((prev) => prev && {
    ...prev,
    content: prev.content.map((p) =>
      p.id === id
        ? {
            ...p,
            interactions: {
              ...p.interactions,
              myReaction: liked ? "LOVE" : null,
              reactions: { ...p.interactions.reactions, LOVE: likes },
            },
          }
        : p
    ),
  });
}

  function handleFavourite(id: string, isFavourite: boolean) {
  setData((prev) => prev && {
    ...prev,
    content: prev.content.map((p) => (p.id === id ? { ...p, isFavourite } : p)),
  });
}

function loadPage(filter: string | null, page: number): Promise<PatternPage> {
  switch (filter) {
    case "Popularne": return getPopularPatterns(page);
    case "Polecane": return getRecommendedPatterns(page);
    default: return getPatterns(page);
  }
}

function handleFilter(next: string | null) {
  if (next === "Polecane" && status !== "in") {
    openAuth("login");
    return;
  }
  setFilter(next);
  setPage(0);
}
    return (
      <main className={styles.page}>
        <GalleryToolbar
          options={["Nowości", "Popularne", "Polecane"]}
          active={filter}
          onFilter={handleFilter}
          onSearch={setSearch}
          withCategorySearch
        />
      {error && <p role="alert">{error}</p>}
      {loading && !data && <p>Wczytuję…</p>}
      {data && data.content.length === 0 && <p>Nie ma jeszcze żadnych wzorów.</p>}

      <div className={styles.grid}>
        {visible.map((p) => (
          <PatternCard
            key={p.id}
            pattern={{
              id: p.id,
              title: p.title,
              author: fullName(p.owner),
              imageUrl: p.url,
              liked: p.interactions.myReaction === "LOVE",
            }}
            onOpen={() => setSelectedId(p.id)}
            onLikeChange={handleLike}
          />
        ))}
      </div>

      {data && (
        <Pagination
          page={data.page.number}
          totalPages={data.page.totalPages}
          onChange={(p) => {
            setPage(p);
            window.scrollTo({ top: 0 });
          }}
        />
      )}
      <PatternModal
  key={selectedId ?? "none"}
  pattern={selected}
  onClose={() => setSelectedId(null)}
  onLikeChange={handleLike}
  onFavouriteChange={handleFavourite}
/>
    </main>
  );
}