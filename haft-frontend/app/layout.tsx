import type { Metadata } from 'next'
import { Lora, Alan_Sans } from "next/font/google";
import "./globals.css";
import Header from '@/components/layout/Header/Header';
import Footer from '@/components/layout/Footer/Footer';
import { AuthProvider } from '@/lib/auth/AuthContext';
import AuthModal from '@/components/auth/AuthModal/AuthModal';
import DrawerGate from '@/components/social/ContactsDrawer/DrawerGate';
import { ChatProvider } from "@/lib/chat/ChatContext";

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin-ext"],
});

const alan_sans = Alan_Sans({
  variable: "--font-alan",
  subsets: ["latin-ext"],
});

export const metadata: Metadata = {
  title: 'NeNee',
  description: '',
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pl"
      className={`${lora.variable} ${alan_sans.variable}`}
    >
      <body><AuthProvider><ChatProvider><Header /><div id="main-content" tabIndex={-1}>
              {children}
            </div><Footer /><AuthModal /><DrawerGate /></ChatProvider></AuthProvider></body>
    </html>
  );
}
