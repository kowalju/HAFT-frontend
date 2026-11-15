"use client"
import Link from 'next/link'
import styles from "./Header.module.css"
import { useAuth } from '@/lib/auth/AuthContext';


type HeaderProps = {
    user?: string; 
}

export default function Header() {
    const { status, user, openAuth } = useAuth();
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
                        <Link href="/dashboard" className={styles.login}>
                            {user?.firstName ?? "Moje konto"}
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