"use client";

import { useEffect, useState } from "react";
import { MY_MOVIES, type Movie } from "@/lib/movies";
import { useLang } from "@/lib/useLang";
import Shell from "@/components/Shell";
import MovieCard, { KEY, readWatchlist } from "@/components/MovieCard";
import { Poster } from "@/components/ui";

export default function WatchlistPage() {
  const [ids, setIds] = useState<string[]>([]);
  const [open, setOpen] = useState<Movie | null>(null);
  const { ru, toggleLang } = useLang();

  useEffect(() => {
    const load = () => setIds(readWatchlist());
    load();
    window.addEventListener(KEY, load);
    return () => window.removeEventListener(KEY, load);
  }, []);

  const list = MY_MOVIES.filter((m) => ids.includes(m.id));

  return (
    <Shell kicker={ru ? "хочу посмотреть" : "want to watch"} title={ru ? "Буду смотреть" : "Watchlist"}>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={toggleLang}
          className="border border-[#c9a96e]/40 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]"
        >
          {ru ? "english" : "на русском"}
        </button>
      </div>

      {list.length === 0 ? (
        <p className="py-16 text-center text-sm text-zinc-500">
          {ru
            ? "Пока пусто. Открой карточку любого фильма и нажми «want to watch»."
            : "Nothing yet. Open any film card and press “want to watch”."}
        </p>
      ) : (
        <>
          <button onClick={() => setOpen(list[Math.floor(Math.random() * list.length)])} className="mb-8 border border-[#c9a96e] px-8 py-3 text-[11px] uppercase tracking-[0.3em] text-[#c9a96e] hover:bg-[#c9a96e] hover:text-black">
            ✦ {ru ? "случайный" : "random"} · {list.length}
          </button>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {list.map((m) => (
              <button key={m.id} onClick={() => setOpen(m)} title={m.title}>
                <Poster src={m.poster} alt={m.title} className="aspect-[2/3] w-full" />
              </button>
            ))}
          </div>
        </>
      )}
      {open && <MovieCard m={open} onClose={() => setOpen(null)} />}
    </Shell>
  );
}