import type { ReactNode } from "react";
import styles from "./ProfileHeader.module.css";

type ProfileHeaderProps = {
    name: string;
    subtitle?: ReactNode;
    action?: ReactNode;
}

export default function ProfileHeader({ name, subtitle, action}: ProfileHeaderProps) {
    return (
        <div className={styles.header}>
            <span className={styles.avatar} />
            <div className={styles.names}>
                <h1 className={styles.name}>{name}</h1>
                {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </div>
            {action && <div className={styles.action}>{action}</div>}
        </div>
    );
}