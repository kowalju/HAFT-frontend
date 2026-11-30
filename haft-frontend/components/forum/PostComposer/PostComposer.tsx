"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import styles from "./PostComposer.module.css";

type PostComposerProps = {
    onPublish: (text: string, image: File | null) => void;
}

export default function({ onPublish }: PostComposerProps) {
    const [text, setText] = useState("");
    const [image, setImage] = useState<File | null>(null);

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!text.trim() && !image) return;
        onPublish(text.trim(), image);
        setText("");
        setImage(null);
    }

    return (
        <form className={styles.composer} onSubmit={handleSubmit}>
            <textarea
                className={styles.textarea}
                placeholder="Napisz coś..."
                aria-label="Treść posta"
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
            />
            <div className={styles.bottom}>
                <input id="post-image" type="file" accept="image/*" className={styles.srOnly}
                onChange={(e) => setImage(e.target.files?.[0] ?? null)} />
                <label htmlFor="post-image" className={styles.attach} title="Dodaj zdjęcie">
                <Image src="/icon-park-outline_picture.svg" alt="Dodaj zdjęcie" width={24} height={24} />
                </label>
                {image && <span className={styles.fileName}>{image.name}</span>}
                <button type="submit" className={styles.publish}>Opublikuj</button>
            </div>
        </form>
    )
}