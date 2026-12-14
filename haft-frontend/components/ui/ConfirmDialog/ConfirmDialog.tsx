"use client"

import { useEffect, useRef } from "react";
import Button from "../Button/Button";
import styles from "./ConfirmDialog.module.css";
import Image from "next/image";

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
               <Image src="/material-symbols_close-rounded.svg" alt="" width={24} height={24} />
            </button>
            <h2 id="confirm-title" className={styles.title}>{question}</h2>
            <div className={styles.actions}>
                <Button variant="dismiss" onClick={onConfirm}>Tak</Button>
                <Button variant="normal" onClick={onClose}>Nie</Button>
            </div>
        </dialog>
    );
}