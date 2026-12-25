"use client";
import type { ReactNode } from "react";
import { Info } from "lucide-react";
import styles from "./info.module.css";

export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  return <details className={styles.info}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false; }}
    onKeyDown={event => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.currentTarget.open = false;
        event.currentTarget.querySelector("summary")?.focus();
      }
    }}>
    <summary aria-label={label}><Info size={16} strokeWidth={1.5} aria-hidden="true" /></summary>
    <div className={styles.content}>{children}</div>
  </details>;
}
