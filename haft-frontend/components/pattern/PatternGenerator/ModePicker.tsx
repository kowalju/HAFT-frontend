"use client"

import styles from "./ModePicker.module.css";
import Image from "next/image";
import { useState } from "react";


type ModePickerProps = {
  onFile: (file: File | undefined) => void;
  error: string;
};


export default function ModePicker({ onFile, error }: ModePickerProps) {
    const [dragOver, setDragOver] = useState(false);
  return (
    <div className={styles.panel}>
      <div
        className={`${styles.box} ${dragOver ? styles.over : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            onFile(e.dataTransfer.files[0]);
        }}
        >
        <p className={styles.title}>Aby zacząć wybierz tryb pracy</p>

        <input
        id="file"
        type="file"
        accept="image/*"
        className={styles.srOnly}
        onChange={(e) => onFile(e.target.files?.[0])}
        />
        <label htmlFor="file" className={styles.fileButton}>
        Wgraj zdjęcie
        </label>

        <p className={styles.notice}>
          <Image src="/light_bulb.svg" alt="" width={20} height={18} />
          <strong>Pamiętaj!</strong><br />Wgranie zdjęcia jest równoważne z posiadaniem
          praw autorskich lub zgody autora.
        </p>
           {error && <p role="alert" className={styles.error}>{error}</p>}
      </div>
    </div>
  );
}