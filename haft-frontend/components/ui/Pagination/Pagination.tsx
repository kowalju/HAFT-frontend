import styles from "./Pagination.module.css"

type PaginationProps = {
    page: number;
    totalPages: number;
    onChange: (page: number) => void;
};

function pageNumbers(current: number, total: number): (number | "…")[] {
    const wanted = new Set([0, total - 1, current - 1, current, current + 1]);
    const sorted = [...wanted].filter((p) => p >= 0 && p < total).sort((a, b) => a - b);

    const result: (number | "…")[] = [];
    sorted.forEach((p, i) => {
        if(i > 0 && p - sorted[i - 1] > 1) result.push("…");
        result.push(p);
    });
    return result;
}

export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
    if(totalPages <= 1) return null;

    return (
        <nav className={styles.nav} arial-label="Paginacja">
        <button 
        type="button" 
        className={styles.item} 
        aria-label="Poprzednia strona"
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
        >‹</button>

        {pageNumbers(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className={styles.gap}>…</span>
        ) : (
          <button
            key={p}
            type="button"
            className={p === page ? styles.current : styles.item}
            aria-current={p === page ? "page" : undefined}
            onClick={() => onChange(p)}
          >
            {p + 1}
          </button>
        )
      )}

      <button
        type="button"
        className={styles.item}
        aria-label="Następna strona"
        disabled={page === totalPages - 1}
        onClick={() => onChange(page + 1)}
      >
        ›
      </button>
        </nav>
    );

}