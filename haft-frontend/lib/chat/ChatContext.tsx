"use client";

import {
  createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode,
} from "react";
import { Client } from "@stomp/stompjs";
import { useAuth } from "@/lib/auth/AuthContext";
import { getFreshAccessToken } from "@/lib/api/client";
import type { BasicUserInfo } from "@/lib/api/users";
import type { ChatMessage } from "@/lib/api/chats";
import ChatWindow from "@/components/chat/ChatWindow/ChatWindow";

type MessageListener = (message: ChatMessage) => void;

type ChatContextValue = {
  openChat: (user: BasicUserInfo) => void;
  unread: Record<string, number>;
  subscribe: (listener: MessageListener) => () => void;
};

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used within a ChatProvider");
  return context;
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const userId = user?.id;
  const [partner, setPartner] = useState<BasicUserInfo | null>(null);
  const [unread, setUnread] = useState<Record<string, number>>({});
  const listeners = useRef(new Set<MessageListener>());
  const partnerId = useRef<string | null>(null);

  useEffect(() => {
    partnerId.current = partner?.id ?? null;
  }, [partner]);

  useEffect(() => {
    if (status !== "in" || !userId) return;

    const client = new Client({
      brokerURL: process.env.NEXT_PUBLIC_WS_URL,
      reconnectDelay: 5000,
      beforeConnect: async () => {
        const token = await getFreshAccessToken();
        client.connectHeaders = { Authorization: `Bearer ${token}` };
      },
      onConnect: () => {
        client.subscribe(`/topic/user.${userId}.messages`, (frame) => {
          const message: ChatMessage = JSON.parse(frame.body);
          listeners.current.forEach((listener) => listener(message));

          const fromSomeoneElse = message.senderId !== userId;
          const notOpenNow = message.senderId !== partnerId.current;
          if (fromSomeoneElse && notOpenNow) {
            setUnread((prev) => ({ ...prev, [message.senderId]: (prev[message.senderId] ?? 0) + 1 }));
          }
        });
      },
    });

    client.activate();
    return () => { client.deactivate(); };
  }, [status, userId]);

  const subscribe = useCallback((listener: MessageListener) => {
    listeners.current.add(listener);
    return () => { listeners.current.delete(listener); };
  }, []);

  function openChat(user: BasicUserInfo) {
    setPartner(user);
    setUnread((prev) => {
      const next = { ...prev };
      delete next[user.id];
      return next;
    });
  }

  return (
    <ChatContext.Provider value={{ openChat, unread, subscribe }}>
      {children}
      <ChatWindow partner={partner} onClose={() => setPartner(null)} />
    </ChatContext.Provider>
  );
}