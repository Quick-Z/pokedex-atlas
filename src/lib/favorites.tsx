"use client";

import { useSyncExternalStore } from "react";

const key = "pokemon-dex-favorites";
const listeners = new Set<() => void>();
let memory: string | undefined;

function read() {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return memory ?? "[]";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function parse(raw: string): number[] {
  try {
    const values = JSON.parse(raw);
    if (Array.isArray(values)) return values.filter(Number.isInteger);
  } catch {
    /* Ignore damaged data from older browsers. */
  }
  return [];
}

export function useFavorites() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  function toggleFavorite(id: number) {
    const saved = parse(read());
    memory = JSON.stringify(
      saved.includes(id) ? saved.filter((n) => n !== id) : [...saved, id],
    );
    try {
      localStorage.setItem(key, memory);
    } catch {
      /* Storage may be blocked. */
    }
    listeners.forEach((notify) => notify());
  }
  return { favoriteSet: new Set(parse(raw)), toggleFavorite };
}

export function Favorite({ id }: { id: number }) {
  const { favoriteSet, toggleFavorite } = useFavorites();
  const saved = favoriteSet.has(id);
  return (
    <button
      className={`profile-favorite ${saved ? "is-favorite" : ""}`}
      aria-pressed={saved}
      onClick={() => toggleFavorite(id)}
    >
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        stroke="currentColor"
        strokeWidth="1.8"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path d="M20.8 8.8c0 5.3-8.8 10.1-8.8 10.1S3.2 14.1 3.2 8.8A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.8 2.4Z" />
      </svg>
      {saved ? "已收藏" : "加入收藏"}
    </button>
  );
}
