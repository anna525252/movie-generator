"use client";

import { useCallback, useEffect, useState } from "react";
import { MY_MOVIES } from "@/lib/movies";

const KEY = "kino-library-v1";
const OLD_KEY = "movie-archive";

export type Entry = {
  watched?: boolean;
  watchedAt?: string;
  rating?: number;
  note?: string;
  queued?: boolean;
};

export type Library = Record<string, Entry>;

export function today() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function read(): Library {
  let lib: Library = {};
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) lib = JSON.parse(raw);
  } catch {}
  try {
    const old = JSON.parse(localStorage.getItem(OLD_KEY) || "[]") as string[];
    for (const t of old) {
      const m = MY_MOVIES.find((x) => x.title === String(t).trim());
      if (m && !lib[m.id]) lib[m.id] = { watched: true };
    }
  } catch {}
  return lib;
}

export function useLibrary() {
  const [lib, setLib] = useState<Library>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLib(read());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setLib(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((id: string, patch: Partial<Entry>) => {
    setLib((prev) => {
      const next = { ...prev, [id]: { ...prev[id], ...patch } };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const markWatched = useCallback(
    (id: string, v: boolean) => {
      update(id, v ? { watched: true, watchedAt: today(), queued: false } : { watched: false, watchedAt: undefined });
    },
    [update]
  );

  return { lib, ready, update, markWatched };
}