"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Header.module.css";
import { useAuth } from "@/lib/auth/AuthContext";

const NAV = [
  { href: "/create", label: "Stwórz" },
  { href: "/gallery", label: "Galeria" },
  { href: "/forum", label: "Forum" },
];

export default function Header() {
  const { status, user, openAuth } = useAuth();
  const pathname = usePathname();

  function isCurrent(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className={styles.header}>
      <a href="#main-content" className={styles.skipLink}>
        Przejdź do treści
      </a>

      <Link className={styles.logo} href="/" aria-label="NEENE, strona główna">
        NEENE
      </Link>

      <nav className={styles.nav} aria-label="Menu główne">
        <ul className={styles.ul}>
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                className={styles.tab}
                href={item.href}
                aria-current={isCurrent(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            {status === "in" ? (
              <Link
                href="/dashboard"
                className={styles.login}
                aria-label={`Moje konto: ${user?.username ?? ""}`}
                aria-current={isCurrent("/dashboard") ? "page" : undefined}
              >
                {user?.username ?? "Moje konto"}
              </Link>
            ) : status === "out" ? (
              <button type="button" className={styles.login} onClick={() => openAuth("login")}>
                Zaloguj się
              </button>
            ) : null}
          </li>
        </ul>
      </nav>
    </header>
  );
}