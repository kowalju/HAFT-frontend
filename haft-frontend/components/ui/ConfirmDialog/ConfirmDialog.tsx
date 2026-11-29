"use client"

import { useEffect, useRef } from "react";
import Button from "../Button/Button";
import styles from "./ConfirmDialog.module.css";

type ConfirmDialogProps = {
    open: boolean;
    question: string;
    onConfirm: () => void;
    onClose: () => void;
};

export default function ConfirmDialog( {open, question, onConfirm, onClose}: ConfirmDialogProps) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog ref={ref} className={styles.dialog} onClose={onClose} aria-labelledby="confirm-title">
            <button type="button" className={styles.close} aria-label="Zamknij" onClick={onClose}>
               <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                    <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                </svg> 
            </button>
            <h2 id="confirm-title" className={styles.title}>{question}</h2>
            <div className={styles.actions}>
                <Button variant="dismiss" onClick={onConfirm}>Tak</Button>
                <Button variant="normal" onClick={onClose}>Nie</Button>
            </div>
        </dialog>
    );
}