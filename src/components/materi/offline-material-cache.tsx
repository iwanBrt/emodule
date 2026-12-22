"use client";

import { useEffect, useSyncExternalStore } from "react";

interface OfflineMaterialCacheProps {
  slug: string;
  title: string;
}

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot() {
  return navigator.onLine;
}

function getServerOnlineSnapshot() {
  return true;
}

export function OfflineMaterialCache({
  slug,
  title,
}: OfflineMaterialCacheProps) {
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    getServerOnlineSnapshot
  );

  useEffect(() => {
    try {
      const articleEl = document.querySelector("[data-materi-content]");
      if (articleEl) {
        window.localStorage.setItem(
          `emodul:materi:${slug}`,
          JSON.stringify({
            slug,
            title,
            text: articleEl.textContent ?? "",
            cachedAt: new Date().toISOString(),
          })
        );
      }
    } catch {
      // Abaikan jika storage penuh / mode privat
    }
  }, [slug, title]);

  return (
    <span
      className={`text-xs ${
        isOnline ? "text-muted-foreground" : "font-medium text-amber-800"
      }`}
    >
      {isOnline ? "Tersimpan luring" : "Mode luring aktif"}
    </span>
  );
}
