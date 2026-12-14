"use client";

import { useState, type FormEvent } from "react";
import styles from "./SearchBar.module.css";
import Image from "next/image";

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
                <Image src="/material-symbols_search-rounded.svg" alt="" width={22} height={22} />
            </button>
        </form>
    );
}