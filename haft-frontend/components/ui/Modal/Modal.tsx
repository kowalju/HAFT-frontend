"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Modal.module.css";

type ModalProps = {
    open: boolean;
    onClose: () => void;
    labelledBy?: string;
    variant?: "forum" | "content" | "bare";
    children: ReactNode;
    showClose?: boolean;
};

export default function Modal({ open, onClose, labelledBy, variant="forum", children, showClose = true }: ModalProps) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
        if (e.target === e.currentTarget) onClose();
    }

    return (
        <dialog
            ref={ref}
            className={`${styles.dialog} ${styles[variant]}`}
            onClose={onClose}
            onClick={handleBackdropClick}
            aria-labelledby={labelledBy}
        >
        <div className={styles.inner}>
            {showClose && (
                <button type="button" className={styles.close} aria-label="Zamknij" onClick={onClose}>
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                    <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                </svg>
                </button>
            )}
            {open && children}
        </div>    
        </dialog>
    );
}
