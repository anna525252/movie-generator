"use client";

import { useEffect, useState } from "react";
import { MY_MOVIES, type Movie } from "@/lib/movies";
import { useLang } from "@/lib/useLang";
import Shell from "@/components/Shell";
import Description from "@/components/Description";
import MovieCard from "@/components/MovieCard";

const random = () => MY_MOVIES[Math.floor(Math.random() * MY_MOVIES.length)];
const hide = (m: Movie) => m.description.split(m.title).join("█████");

export default function BlindPage() {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [open, setOpen] = useState(false);
  const { ru, toggleLang } = useLang();

  useEffect(() => setMovie(random()), []);

  return (
    <Shell kicker={ru ? "без названия и постера" : "no title, no poster"} title={ru ? "Свидание вслепую" : "Blind Date"}>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={toggleLang}
          className="border border-[#c9a96e]/40 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]"
        >
          {ru ? "english" : "на русском"}
        </button>
      </div>

      {movie && (
        <div className="mx-auto max-w-[640px] border border-[#2a2a2a] bg-[#0a0a0a] p-6 sm:p-10">
          <div className="mb-5 text-[10px] uppercase tracking-[0.3em] text-[#c9a96e]">{movie.genres.join(" / ")}</div>
          <Description key={movie.id} text={hide(movie)} />
          <div className="flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.3em]">
            <button onClick={() => setOpen(true)} className="border border-[#c9a96e] px-6 py-3 text-[#c9a96e] hover:bg-[#c9a96e] hover:text-black">♥ {ru ? "беру" : "i’m in"}</button>
            <button onClick={() => setMovie(random())} className="border border-[#2a2a2a] px-6 py-3 text-zinc-500 hover:text-white">{ru ? "следующий" : "next"}</button>
          </div>
        </div>
      )}
      {open && movie && <MovieCard m={movie} onClose={() => setOpen(false)} />}
    </Shell>
  );
}