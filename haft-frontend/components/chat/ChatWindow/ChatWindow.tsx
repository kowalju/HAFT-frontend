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

type ChatWindowProps = {
  partner: BasicUserInfo | null;
  onClose: () => void;
};

export default function ChatWindow({ partner, onClose }: ChatWindowProps) {
  return (
    <Modal open={partner !== null} onClose={onClose} variant="bare" showClose={false}>
      {partner && <Conversation partner={partner} />}
    </Modal>
  );
}

function Conversation({ partner }: { partner: BasicUserInfo }) {
  const { user } = useAuth();
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [lastReadAt, setLastReadAt] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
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
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function send() {
    if (!chatId || !text.trim() || sending) return;
    setSending(true);
    try {
      const sent = await sendChatMessage(chatId, text.trim());
      setMessages((prev) => [...prev, sent]);
      setText("");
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
        <span className={styles.avatar} />
        <span className={styles.name}>{partner.firstName} {partner.lastName}</span>
        <span className={styles.dot} />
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
                <span className={showAvatar ? styles.avatar : styles.avatarSpace} />
                <div className={styles.bubble}>
                  {m.content}
                  {m.imageUrl && <img src={m.imageUrl} alt="" className={styles.image} />}
                </div>
              </div>
            </Fragment>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form className={styles.composer} onSubmit={handleSubmit}>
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
        <button type="submit" className={styles.send} disabled={!chatId || sending}>Wyślij</button>
      </form>
    </div>
  );
}