import type { Pattern } from "@/lib/types/pattern";
import styles from "./PatternCard.module.css"
import Image from "next/image";

type PatternCardProps = { pattern: Pattern };

export default function PatternCard({ pattern }: PatternCardProps) {
  return <article style={{ width: "14rem" }}>
            <div className={styles.picture} >
                <Image className={styles.image} src={pattern.imageUrl} alt={pattern.title} fill sizes="(min-width: 64rem) 25vw, 50vw" />
            </div>
            <div className={styles.info}>
                <div>
                    <p className={styles.title}>{pattern.title}</p>
                    <p className={styles.author}>{pattern.author}</p> 
                </div>
                <button type="button" className={styles.heart} aria-label={`Polub wzór: ${pattern.title}`}></button>
            </div>
           
            
        </article>
  
}