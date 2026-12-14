"use client";

import type { ReactNode } from "react";

type Props = {
  title: string;
  steps: number;
  onOpen: () => void;
  children: ReactNode;
};

export default function AnimationAccordion({ title, steps, onOpen, children }: Props) {
  return <details className="animation-accordion" onToggle={(event) => {
    if (event.currentTarget.open) onOpen();
  }}>
    <summary className="animation-accordion-summary">
      <span className="animation-accordion-play" aria-hidden="true">▶</span>
      <span><small>Interaktive Animation · {steps} Schritte</small><strong>{title}</strong></span>
      <span className="animation-accordion-chevron" aria-hidden="true">⌄</span>
    </summary>
    {children}
  </details>;
}
