"use client";

import { useEffect, useState } from "react";
import { MY_MOVIES, type Movie } from "@/lib/movies";
import { useLang } from "@/lib/useLang";
import Shell from "@/components/Shell";
import MovieCard from "@/components/MovieCard";
import { Poster } from "@/components/ui";

const COUNTRIES_RU: Record<string, string> = {
  USA: "США", USSR: "СССР", UK: "Великобритания", France: "Франция", Italy: "Италия", Germany: "Германия",
  Spain: "Испания", Denmark: "Дания", Sweden: "Швеция", Greece: "Греция", Hungary: "Венгрия",
  Belgium: "Бельгия", Romania: "Румыния", Poland: "Польша", Japan: "Япония", "South Korea": "Южная Корея",
  "Hong Kong": "Гонконг", Taiwan: "Тайвань", Iran: "Иран", Canada: "Канада", Australia: "Австралия", Switzerland: "Швейцария", Luxembourg: "Люксембург", Netherlands: "Нидерланды", Norway: "Норвегия", Argentina: "Аргентина", Ireland: "Ирландия", Finland: "Финляндия", Iceland: "Исландия", Russia: "Россия", Turkey: "Турция", China: "Китай",
};

const COUNTRIES = Array.from(new Set(MY_MOVIES.flatMap((m) => m.country)))
  .map((name) => ({ name, films: MY_MOVIES.filter((m) => m.country.includes(name)) }))
  .sort((a, b) => b.films.length - a.films.length);

export default function MapPage() {
  const [watched, setWatched] = useState<string[]>([]);
  const [country, setCountry] = useState("");
  const [open, setOpen] = useState<Movie | null>(null);
  const { ru, toggleLang } = useLang();

  useEffect(() => setWatched(JSON.parse(localStorage.getItem("movie-archive") || "[]")), []);

  const films = COUNTRIES.find((c) => c.name === country)?.films ?? [];
  const label = (name: string) => (ru ? COUNTRIES_RU[name] ?? name : name);

  return (
    <Shell kicker={ru ? "где ты уже был" : "where have you been"} title={ru ? "Мир" : "World"}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {COUNTRIES.map((c) => {
          const seen = c.films.filter((m) => watched.includes(m.title)).length;
          return (
            <button key={c.name} onClick={() => setCountry(c.name)} className={`border p-3 text-left ${country === c.name ? "border-[#c9a96e]" : "border-[#222] hover:border-[#c9a96e]/40"}`}>
              <div className="font-bold">{label(c.name)}</div>
              <div className="text-[11px] text-zinc-500">
                {ru ? `просмотрено ${seen} из ${c.films.length}` : `${seen} of ${c.films.length} watched`}
              </div>
              <div className="mt-2 h-1 bg-[#1a1a1a]">
                <div className="h-full bg-[#c9a96e]" style={{ width: `${(seen / c.films.length) * 100}%` }} />
              </div>
            </button>
          );
        })}
        <button
          type="button"
          onClick={toggleLang}
          className="border border-[#c9a96e]/40 p-3 text-[10px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]"
        >
          {ru ? "english" : "на русском"}
        </button>
      </div>
      {country && <h2 className="mb-4 mt-10 text-2xl font-black">{label(country)}</h2>}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {films.map((m) => (
          <button key={m.id} onClick={() => setOpen(m)} title={m.title}>
            <Poster src={m.poster} alt={m.title} className={`aspect-[2/3] w-full ${watched.includes(m.title) ? "opacity-40" : ""}`} />
          </button>
        ))}
      </div>
      {open && <MovieCard m={open} onClose={() => setOpen(null)} />}
    </Shell>
  );
}