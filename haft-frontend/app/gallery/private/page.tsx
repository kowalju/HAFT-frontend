"use client";

import { useAuth } from "@/lib/auth/AuthContext";
import Button from "@/components/ui/Button/Button";

export default function PrivateGalleryPage() {
  const { status, openAuth } = useAuth();

  if (status === "loading") return null;

  if (status === "out") {
    return (
      <main>
        <p>Zaloguj się, aby zobaczyć swoje wzory.</p>
        <Button variant="normal" onClick={() => openAuth("login")}>Zaloguj się</Button>
      </main>
    );
  }

  return (
    <main>
      <p>Tu pojawią się Twoje wzory.</p>
    </main>
  );
}