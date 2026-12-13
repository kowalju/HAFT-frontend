import type { ReactNode } from "react";
import styles from "./Collapsible.module.css";

type CollapsibleProps = {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

export default function Collapsible({ title, defaultOpen = false, children }: CollapsibleProps) {
  return (
    <details className={styles.section} open={defaultOpen}>
      <summary className={styles.title}>{title}</summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}