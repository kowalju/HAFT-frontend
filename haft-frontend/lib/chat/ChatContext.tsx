"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { BasicUserInfo } from "@/lib/api/users";
import ChatWindow from "@/components/chat/ChatWindow/ChatWindow";

type ChatContextValue = {
  openChat: (user: BasicUserInfo) => void;
};

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used within a ChatProvider");
  return context;
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [partner, setPartner] = useState<BasicUserInfo | null>(null);

  return (
    <ChatContext.Provider value={{ openChat: setPartner }}>
      {children}
      <ChatWindow partner={partner} onClose={() => setPartner(null)} />
    </ChatContext.Provider>
  );
}