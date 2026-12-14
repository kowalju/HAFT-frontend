"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Modal.module.css";
import Image from "next/image";

type ModalProps = {
    open: boolean;
    onClose: () => void;
    labelledBy?: string;
    variant?: "forum" | "content" | "bare";
    children: ReactNode;
    showClose?: boolean;
    label?: string;
};

export default function Modal({ open, onClose, labelledBy, label, variant="forum", children, showClose = true }: ModalProps) {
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
                        aria-label={label}
        >
        <div className={styles.inner}>
            {showClose && (
                <button type="button" className={styles.close} aria-label="Zamknij" onClick={onClose}>
                <Image src="/material-symbols_close-rounded.svg" alt="" width={24} height={24} />
                </button>
            )}
            {open && children}
        </div>    
        </dialog>
    );
}
