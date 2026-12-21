"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Wifi, WifiOff } from "lucide-react";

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
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        isOnline
          ? "bg-secondary text-secondary-foreground"
          : "bg-amber-100 text-amber-900"
      }`}
    >
      {isOnline ? (
        <Wifi className="size-3.5" />
      ) : (
        <WifiOff className="size-3.5" />
      )}
      <span>
        {isOnline
          ? "Tersimpan lokal untuk dibaca ulang"
          : "Mode luring — materi tetap terbaca"}
      </span>
    </div>
  );
}
