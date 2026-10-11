import Link from 'next/link'
import styles from "./Footer.module.css"


export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div>
                <ul className={styles.ul}>
                <li><Link className={styles.tab} href="/">Polityka prywatności</Link></li>
                <li><Link className={styles.tab} href="/">Regulamin</Link></li>
                <li><Link className={styles.tab} href="/">Kontakt</Link></li>
                </ul>
            </div>
            <div>
                <ul className={styles.ul}>
                <li><Link className={styles.tab} href="/create">Stwórz</Link></li>
                <li><Link className={styles.tab} href="/gallery">Galeria</Link></li>
                <li><Link className={styles.tab} href="/forum">Forum</Link></li>
                </ul>
            </div>
            <div>
                <Link className={styles.logo} href="/">NEENE</Link>
            </div>
        </footer>

    );
}






