"use client";

import { useEffect, useState } from "react";
import type { Movie } from "@/lib/movies";
import Description from "@/components/Description";
import { Poster, Stars } from "@/components/ui";
import { fullTitle } from "@/lib/titlesRu";

export const KEY = "movie-watchlist";
export const readWatchlist = (): string[] => JSON.parse(localStorage.getItem(KEY) || "[]");

export default function MovieCard({ m, onClose }: { m: Movie; onClose: () => void }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => setSaved(readWatchlist().includes(m.id)), [m.id]);

  function save() {
    const list = readWatchlist();
    const next = list.includes(m.id) ? list.filter((x) => x !== m.id) : [...list, m.id];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(KEY));
    setSaved(next.includes(m.id));
  }

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/90 p-3 sm:p-10" onClick={onClose}>
      <div
        className="m-auto flex h-fit w-full max-w-[900px] flex-col gap-6 border border-[#2a2a2a] bg-[#090909] p-5 sm:p-8 md:flex-row"
        style={m.backdrop ? { backgroundImage: `linear-gradient(rgba(0,0,0,.78),rgba(0,0,0,.9)), url(${m.backdrop})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <Poster src={m.poster} alt={m.title} className="max-h-[420px] w-48 self-center md:w-72 md:self-start" />
        <div className="flex-1">
          <button onClick={onClose} className="float-right ml-4 text-[11px] uppercase tracking-[0.3em] text-zinc-500 hover:text-[#c9a96e]">✕ close</button>
          <div className="text-[10px] uppercase tracking-[0.3em] text-[#c9a96e]">{m.genres.join(" / ")}</div>
          <div className="text-3xl font-black leading-tight">{fullTitle(m)}</div>
          <div className="mt-2 text-sm text-zinc-400">{m.year} · {m.runtime} · {m.country.join(", ")}</div>
          <div className="mt-1 text-sm text-zinc-500">Directed by <span className="text-zinc-200">{m.director}</span></div>
          <div className="my-4 flex items-center gap-2"><Stars rating={m.rating} /><span className="text-sm text-zinc-500">{m.rating}/5</span></div>
          <button onClick={save} className="mb-4 border border-[#c9a96e]/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]">
            {saved ? "♥ in watchlist" : "♡ want to watch"}
          </button>
          <Description text={m.description} />
        </div>
      </div>
    </div>
  );
}
