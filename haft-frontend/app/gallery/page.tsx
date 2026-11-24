"use client"

import { useEffect, useState } from "react";
import PatternCard from "@/components/pattern/PatternCard/PatternCard";
import Pagination from "@/components/ui/Pagination/Pagination";
import { getPatterns, type PatternPage } from "@/lib/api/patterns";
import styles from "./gallery.module.css"

export default function GalleryPage() {
    const [page, setPage] = useState(0);
    const [data, setData] = useState<PatternPage | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError("");

        getPatterns(page)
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
    }, [page]);

    return (
      <main className={styles.page}>
      {error && <p role="alert">{error}</p>}
      {loading && !data && <p>Wczytuję…</p>}
      {data && data.content.length === 0 && <p>Nie ma jeszcze żadnych wzorów.</p>}

      <div className={styles.grid}>
        {data?.content.map((p) => (
          <PatternCard
            key={p.id}
            pattern={{ id: p.id, title: p.title, author: p.ownerName, imageUrl: p.url }}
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
    </main>
  );
}