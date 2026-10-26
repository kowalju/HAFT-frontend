"use client";

import { useState } from "react";

export default function PatternGenerator() {
  const [hasImage, setHasImage] = useState(false);

  if (!hasImage) {
    return (
      <div>
        <p>Widok 1: wybór trybu</p>
        <button type="button" onClick={() => setHasImage(true)}>
          TEST: przejdź do widoku 2
        </button>
      </div>
    );
  }

  return (
    <div>
      <p>Widok 2: edytor</p>
      <button type="button" onClick={() => setHasImage(false)}>
        TEST: wróć do widoku 1
      </button>
    </div>
  );
}