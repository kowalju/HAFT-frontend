"use client"
import Link from 'next/link'
import styles from "./Header.module.css"
import { useAuth } from '@/lib/auth/AuthContext';

type HeaderProps = {
    user?: string; 
}

export default function Header() {
    const { status, signOut } = useAuth();
    return (
            <header className={styles.header}>
            <Link className={styles.logo} href="/">NEENE</Link>
            <nav className={styles.nav}>
                <ul className={styles.ul}>
                <li><Link className={styles.tab} href="/create">Stwórz</Link></li>
                <li><Link className={styles.tab} href="/gallery">Galeria</Link></li>
                <li><Link className={styles.tab} href="/forum">Forum</Link></li>
                <li>
                    {status === "in" ? (
                        <button type="button" className={styles.login} onClick={signOut}>Wyloguj się</button>
                    ) : status === "out" ? (
                        <Link href="/login" className={styles.login}>Zaloguj się</Link>
                    ) : null}
                </li>
                </ul>
            </nav>
            </header>

    );
}