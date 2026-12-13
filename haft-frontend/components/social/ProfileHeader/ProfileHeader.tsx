import type { ReactNode } from "react";
import styles from "./ProfileHeader.module.css";
import Avatar from "@/components/ui/Avatar/Avatar";

type ProfileHeaderProps = {
    name: string;
    subtitle?: ReactNode;
    action?: ReactNode;
    avatarUrl?: string | null;
}

export default function ProfileHeader({ name, subtitle, action, avatarUrl}: ProfileHeaderProps) {
    return (
        <div className={styles.header}>
            <Avatar url={avatarUrl} className={styles.avatar} />
            <div className={styles.names}>
                <h1 className={styles.name}>{name}</h1>
                {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </div>
            {action && <div className={styles.action}>{action}</div>}
        </div>
    );
}