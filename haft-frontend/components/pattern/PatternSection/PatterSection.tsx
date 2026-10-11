import Link from "next/link";
import type { Pattern } from "@/lib/types/pattern";
import PatternCard from "@/components/pattern/PatternCard/PatternCard";
import styles from "./PatternSection.module.css";

type PatternSectionProps = {
  tone: "light" | "cream";
  id: string;
  title: string;
  patterns: Pattern[];
  href: string;
};

export default function PatternSection({
  tone,
  id,
  title,
  patterns,
  href,
}: PatternSectionProps) {
  const classes = [styles.section, styles[tone]]
  .join(" ");
  return (
    <section className={classes} aria-labelledby={id}>
  <p id={id} className={styles.title}>
    {title}
  </p>

      <div className={styles.grid}>
        {patterns.map((pattern) => (
          <PatternCard key={pattern.id} pattern={pattern} />
        ))}
      </div>

      <Link className={styles.more} href={href}>
        Zobacz więcej →
      </Link>
    </section>
  );
}