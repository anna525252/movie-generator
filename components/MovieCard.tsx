"use client";

import { useEffect, useState } from "react";
import type { Movie } from "@/lib/movies";
import Description from "@/components/Description";
import { Poster, Stars } from "@/components/ui";
import { fullTitle } from "@/lib/titlesRu";
import { useLang } from "@/lib/useLang";

export const KEY = "movie-watchlist";
export const readWatchlist = (): string[] => JSON.parse(localStorage.getItem(KEY) || "[]");

const ARCHIVE_KEY = "movie-archive";
const readArchive = (): string[] => JSON.parse(localStorage.getItem(ARCHIVE_KEY) || "[]");

export const NAMES: Record<string, string> = {
  Drama: "драма", Romance: "мелодрама", Thriller: "триллер", Crime: "криминал", Comedy: "комедия",
  Fantasy: "фэнтези", Mystery: "детектив", Horror: "ужасы", "Science Fiction": "фантастика",
  Adventure: "приключения", Animation: "мультфильм", War: "военный", Music: "музыка",
  Family: "семейный", Action: "боевик", History: "история", Western: "вестерн", Documentary: "документальный",
  USA: "США", USSR: "СССР", UK: "Великобритания", France: "Франция", Italy: "Италия", Germany: "Германия",
  Spain: "Испания", Denmark: "Дания", Sweden: "Швеция", Greece: "Греция", Hungary: "Венгрия",
  Belgium: "Бельгия", Romania: "Румыния", Poland: "Польша", Japan: "Япония", "South Korea": "Южная Корея",
  "Hong Kong": "Гонконг", Taiwan: "Тайвань", Iran: "Иран",
};

const BTN = "border border-[#c9a96e]/30 p-2 text-[#c9a96e] transition hover:border-[#c9a96e]/60";

export default function MovieCard({ m, onClose }: { m: Movie; onClose: () => void }) {
  const [saved, setSaved] = useState(false);
  const [watched, setWatched] = useState(false);
  const { ru } = useLang();
  const name = (s: string) => (ru ? NAMES[s] ?? s : s);

  useEffect(() => {
    setSaved(readWatchlist().includes(m.id));
    setWatched(readArchive().includes(m.title));
  }, [m.id, m.title]);

  function save() {
    const list = readWatchlist();
    const next = list.includes(m.id) ? list.filter((x) => x !== m.id) : [...list, m.id];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(KEY));
    setSaved(next.includes(m.id));
  }

  function markWatched() {
    const list = readArchive();
    if (!list.includes(m.title)) localStorage.setItem(ARCHIVE_KEY, JSON.stringify([...list, m.title]));
    setWatched(true);
  }

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/90 p-3 sm:p-10" onClick={onClose}>
      <div
        className="m-auto flex h-fit w-full max-w-[900px] flex-col gap-6 border border-[#2a2a2a] bg-[#090909] p-5 sm:p-8 md:flex-row"
        style={m.backdrop ? { backgroundImage: `linear-gradient(rgba(0,0,0,.78),rgba(0,0,0,.9)), url(${m.backdrop})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <Poster src={m.poster} alt={m.title} className="max-h-[420px] w-48 self-center md:w-72 md:self-start" />
        <div className="flex flex-1 flex-col">
          <div>
            <button onClick={onClose} className="float-right ml-4 text-[11px] uppercase tracking-[0.3em] text-zinc-500 hover:text-[#c9a96e]">✕ {ru ? "закрыть" : "close"}</button>
            <div className="text-[10px] uppercase tracking-[0.3em] text-[#c9a96e]">{m.genres.map(name).join(" / ")}</div>
            <div className="text-3xl font-black leading-tight">{fullTitle(m)}</div>
          </div>
          <div className="mt-2 text-sm text-zinc-400">{m.year} · {m.runtime} · {m.country.map(name).join(", ")}</div>
          <div className="mb-4 mt-1 text-sm text-zinc-500">{ru ? "Режиссёр" : "Directed by"} <span className="text-zinc-200">{m.director}</span></div>
          <Description key={m.id} text={m.description} />
          <div className="mt-auto flex items-end justify-between pt-4">
            <div className="flex items-center gap-2"><Stars rating={m.rating} /><span className="text-sm text-zinc-500">{m.rating}/5</span></div>
            <div className="flex gap-2">
              <button onClick={save} aria-pressed={saved} title={saved ? "In watchlist" : "Want to watch"} className={BTN}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                  <path d="M12 21 4.500 13.500C3 12 2 10.500 2 8.500A5.500 5.500 0 0 1 12 5a5.500 5.500 0 0 1 10 3.500c0 2-1 3.500-2.500 5Z" />
                </svg>
              </button>
              <button onClick={markWatched} disabled={watched} title={watched ? "Archived" : "Mark as watched"} className={`${BTN} disabled:cursor-default disabled:opacity-40`}>
                {watched ? (
                  <img src="/archived.svg" alt="archived" className="h-4 w-4" />
                ) : (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2ZM13 5v2M13 11v2M13 17v2" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}