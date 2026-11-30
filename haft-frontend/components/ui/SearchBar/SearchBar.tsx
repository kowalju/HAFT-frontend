"use client";

import { useState, type FormEvent } from "react";
import styles from "./SearchBar.module.css";

type SearchBarProps = {
    placeholder?: string;
    initialValue?: string;
    onSearch: (query: string) => void;
}

export default function SearchBar( {placeholder = "Wyszukaj...", initialValue = "", onSearch }: SearchBarProps) {
    const [query, setQuery] = useState(initialValue);

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        onSearch(query.trim());
    }

    return (
        <form className={styles.box} onSubmit={handleSubmit} role="search">
            <input
            className={styles.input}
            placeholder={placeholder}
            aria-label={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className={styles.icon} aria-label="Szukaj">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M15 15l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
            </button>
        </form>
    );
}