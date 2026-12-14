"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Modal from "@/components/ui/Modal/Modal";
import { useAuth } from "@/lib/auth/AuthContext";
import type { BasicUserInfo } from "@/lib/api/users";
import {
  openDirectChat, getChatMessages, sendChatMessage, markChatRead, getMyChats,
  type ChatMessage,
} from "@/lib/api/chats";
import styles from "./ChatWindow.module.css";
import { fullName } from "@/lib/format";
import Avatar from "@/components/ui/Avatar/Avatar";
import { useChat } from "@/lib/chat/ChatContext";
import { getOnlineUsers } from "@/lib/api/users";
import { uploadMedia } from "@/lib/api/media";
import Image from "next/image";

type ChatWindowProps = {
  partner: BasicUserInfo | null;
  onClose: () => void;
};

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

export default function ChatWindow({ partner, onClose }: ChatWindowProps) {
  return (
        <Modal open={partner !== null} onClose={onClose} variant="bare" showClose={false}
      label={partner ? `Rozmowa z ${fullName(partner)}` : undefined}>
      {partner && <Conversation partner={partner} />}
    </Modal>
  );
}

function Conversation({ partner }: { partner: BasicUserInfo }) {
  const { user } = useAuth();
  const { subscribe } = useChat();
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [lastReadAt, setLastReadAt] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
    const [online, setOnline] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const { chatRoomId } = await openDirectChat(partner.id);
        const [history, myChats] = await Promise.all([
          getChatMessages(chatRoomId),
          getMyChats(),
        ]);
        if (cancelled) return;
        setChatId(chatRoomId);
        setMessages([...history.messages].reverse());
        setLastReadAt(myChats.rooms.find((r) => r.roomId === chatRoomId)?.lastReadAt ?? null);
        await markChatRead(chatRoomId);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Nie udało się otworzyć rozmowy.");
      }
    }

    load();
    return () => { cancelled = true; };
  }, [partner.id]);

  useEffect(() => {
  if (!chatId) return;
  return subscribe((message) => {
    if (message.chatRoomId !== chatId) return;
    setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
    if (message.senderId !== user?.id) markChatRead(chatId).catch(() => {});
  });
}, [chatId, subscribe, user?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

    useEffect(() => {
    let cancelled = false;

    function check() {
      getOnlineUsers([partner.id])
        .then((res) => { if (!cancelled) setOnline(res.online.includes(partner.id)); })
        .catch(() => {});
    }

    check();
    const timer = setInterval(check, 30_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [partner.id]);

    useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function pickFile(f: File | undefined) {
    if (!f) return;
    if (!IMAGE_TYPES.includes(f.type)) {
      setError("Można wysłać tylko JPG, PNG, GIF lub WebP.");
      return;
    }
    setError("");
    setFile(f);
  }

  function removeFile() {
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
  }

    const canSend = !!chatId && !sending && (text.trim() !== "" || file !== null);

  async function send() {
    if (!canSend || !chatId) return;
    setSending(true);
    setError("");
    try {
      const mediaIds = file ? [(await uploadMedia(file, "CHAT_ATTACHMENT")).id] : [];
      const sent = await sendChatMessage(chatId, text.trim(), mediaIds);
      setMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
      setText("");
      removeFile();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nie udało się wysłać wiadomości.");
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    send();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const firstNewIndex = lastReadAt
    ? messages.findIndex((m) => m.senderId !== user?.id && m.createdAt > lastReadAt)
    : -1;

  return (
    <div className={styles.chat}>
      <header className={styles.header}>
        <Avatar url={partner.avatarUrl} className={styles.avatar} />
        <span className={styles.name}>{fullName(partner)}</span>
                <span
          className={`${styles.dot} ${online ? styles.online : ""}`}
          aria-label={online ? "online" : "offline"}
        />
        <button type="button" className={styles.more} aria-label="Więcej opcji">•••</button>
      </header>

      <div className={styles.messages}>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        {!error && chatId && messages.length === 0 && (
          <p className={styles.empty}>Napisz pierwszą wiadomość.</p>
        )}

        {messages.map((m, i) => {
  const mine = m.senderId === user?.id;
  const showAvatar = i === 0 || messages[i - 1].senderId !== m.senderId;
  return (
    <Fragment key={m.id}>
      {i === firstNewIndex && (
        <div className={styles.separator}><span>NOWE WIADOMOŚCI</span></div>
      )}
      <div className={`${styles.row} ${mine ? styles.mine : ""}`}>
        {showAvatar ? (
          <Avatar url={mine ? user?.avatarUrl : partner.avatarUrl} className={styles.avatar} />
        ) : (
          <span className={styles.avatarSpace} />
        )}
        <div className={styles.bubble}>
          {m.content}
          {m.attachments.map((a) =>
                    a.kind === "IMAGE" ? <img key={a.id} src={a.url} alt="" className={styles.image} /> : null
                  )}
        </div>
      </div>
    </Fragment>
  );
})}
        <div ref={bottomRef} />
      </div>

            <form className={styles.composer} onSubmit={handleSubmit}>
        {preview && (
          <div className={styles.attachment}>
            <img src={preview} alt="Wybrany obrazek" className={styles.attachmentImage} />
            <button type="button" className={styles.attachmentRemove}
              aria-label="Usuń obrazek" onClick={removeFile}>
              ✕
            </button>
          </div>
        )}

        <textarea
          className={styles.textarea}
          placeholder="Napisz wiadomość..."
          aria-label="Treść wiadomości"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!chatId}
        />

        <div className={styles.composerActions}>
          <input
            ref={fileRef}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            hidden
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
          <button type="button" className={styles.attach}
            aria-label="Dodaj obrazek" disabled={!chatId}
            onClick={() => fileRef.current?.click()}>
            <Image src="/icon-park-outline_picture.svg" alt="" width={24} height={24} />
          </button>

          <button type="submit"
            className={`${styles.send} ${canSend ? styles.sendReady : ""}`}
            disabled={!canSend}>
            {sending ? "Wysyłam…" : "Wyślij"}
          </button>
        </div>
      </form>
    </div>
  );
}