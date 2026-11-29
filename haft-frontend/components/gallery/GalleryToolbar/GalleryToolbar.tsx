"use client";

import { useState, type FormEvent } from "react";
import styles from "./GalleryToolbar.module.css";

type GalleryToolbarProps = {
    options: string[];
    active: string | null;
    onFilter: (option: string | null) => void;
    onSearch: (query: string) => void;
    withCategorySearch?: boolean;
};

function SearchIcon() {
    return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M15 15l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

export default function GalleryTool({ options, active, onFilter, onSearch, withCategorySearch = false}: GalleryToolbarProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [categoryQuery, setCategoryQuery] = useState("");

    const visibleOptions = options.filter((o) => o.toLowerCase().includes(categoryQuery.toLowerCase()));

    function handleSearch(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        onSearch(query.trim());
    }


    return (
        <div className={styles.toolbar}>
            <div className={styles.filter}>
                <button type="button" className={styles.filterButton} aria-expanded={open} onClick={() => setOpen((o) => !o)}>Filtruj</button>

                {open && (
                    <div className={styles.dropdown}>
                        {withCategorySearch && (
                            <div className={styles.searchBox}>
                                <input className={styles.searchInput} placeholder="Wyszukaj w kategoriach..." value={categoryQuery} onChange={(e) => setCategoryQuery(e.target.value)}
                                />
                                <button type="button" className={styles.searchIcon} aria-label="Szukaj kategorii">
                                <SearchIcon />
                                </button>
                            </div>
                        )}
                        {visibleOptions.map((o) => (
                            <button
                                key={o}
                                type="button"
                                className={`${styles.option} ${o === active ? styles.optionActive : ""}`}
                                aria-pressed={o === active}
                                onClick={() => onFilter(o === active ? null : o)}
                            >
                                {o}
                            </button>
                            ))}
                    </div>
                )}
            </div>

            <form className={`${styles.searchBox} ${styles.mainSearch}`} onSubmit={handleSearch} role="search">
                <input className={styles.searchInput} placeholder="Wyszukaj..." aria-label="Wyszukaj wzory" value={query} onChange={(e) => setQuery(e.target.value)}/>
                    <button type="submit" className={styles.searchIcon} aria-label="Szukaj"><SearchIcon /></button>
            </form>
        </div>
    );
}