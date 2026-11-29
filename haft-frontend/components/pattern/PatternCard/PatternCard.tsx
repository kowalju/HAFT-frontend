import type { Pattern } from "@/lib/types/pattern";
import styles from "./PatternCard.module.css"
import Image from "next/image";

type PatternCardProps = { pattern: Pattern; onOpen?: () => void; showLike?: boolean };

export default function PatternCard({ pattern, onOpen, showLike = true }: PatternCardProps) {
  return (
    <article>
        <button type="button" className={styles.pictureButton} onClick={onOpen} aria-label={`Otwórz wzór: ${pattern.title}`}>
            <div className={styles.picture}>
            <Image className={styles.image} src={pattern.imageUrl} alt="" fill unoptimized
                sizes="(min-width: 64rem) 25vw, 50vw" />
            </div>
        </button>
            <div className={styles.info}>
                <div>
                    <p className={styles.title}>{pattern.title}</p>
                    {pattern.author && <p className={styles.author}>{pattern.author}</p>}
                </div>
                {showLike && (
                   <button type="button" className={styles.heart} aria-label={`Polub wzór: ${pattern.title}`}></button> 
                )}
                
            </div> 
        </article>
  )
}