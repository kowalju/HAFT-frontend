import Link from 'next/link'
import styles from "./Header.module.css"

type HeaderProps = {
    user?: string; 
}

export default function Header({ user }: HeaderProps) {
    return (
            <header className={styles.header}>
            <Link className={styles.logo} href="/">NEENE</Link>
            <nav className={styles.nav}>
                <ul className={styles.ul}>
                <li><Link className={styles.tab} href="/create">Stwórz</Link></li>
                <li><Link className={styles.tab} href="/gallery">Galeria</Link></li>
                <li><Link className={styles.tab} href="/forum">Forum</Link></li>
                <li>{user ? (
                    <Link href="/dashboard" className={styles.loggedIn}>
                        {user}
                    </Link>
                    ) : (
                    <Link href="/login" className={styles.login}>
                        Zaloguj się
                    </Link>
                    )}
                </li>
                </ul>
            </nav>
            </header>

    );
}






