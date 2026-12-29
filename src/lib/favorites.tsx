"use client";

import { Button } from "pixel-retroui";
import { ink, Pixel } from "./pixels";
import { useSyncExternalStore } from "react";

const key = "pokemon-dex-favorites";
const listeners = new Set<() => void>();
let memory: string | undefined;
let storageBlocked = false;

function read() {
  if (storageBlocked) return memory ?? "[]";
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
      storageBlocked = true;
    }
    listeners.forEach((notify) => notify());
  }
  return { favoriteSet: new Set(parse(raw)), toggleFavorite };
}

export function Favorite({ id }: { id: number }) {
  const { favoriteSet, toggleFavorite } = useFavorites();
  const saved = favoriteSet.has(id);
  return (
    <Button bg={saved?"#ffd9dc":"#ffdb60"} borderColor={ink} shadow={saved?"#d7929b":"#de9d3b"} className="pixel-button profile-favorite"
      aria-pressed={saved} onClick={() => toggleFavorite(id)}>
      <Pixel name="heart" filled={saved} size={19} />
      {saved ? "已收藏" : "加入收藏"}
    </Button>
  );
}
