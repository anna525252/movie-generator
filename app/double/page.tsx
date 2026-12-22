"use client";

import { useState } from "react";
import { MY_MOVIES, type Movie } from "@/lib/movies";
import { shuffle } from "@/lib/utils";
import { useLang } from "@/lib/useLang";
import Shell from "@/components/Shell";
import MovieCard from "@/components/MovieCard";
import { Poster } from "@/components/ui";

// жанры и страны для подписи пары
const NAMES_RU: Record<string, string> = {
  Drama: "драма", Romance: "мелодрама", Thriller: "триллер", Crime: "криминал", Comedy: "комедия",
  Fantasy: "фэнтези", Mystery: "детектив", Horror: "ужасы", "Science Fiction": "фантастика",
  Adventure: "приключения", Animation: "мультфильм", War: "военный", Music: "музыка",
  Family: "семейный", Action: "боевик", History: "история", Western: "вестерн", Documentary: "документальный",
  USA: "США", USSR: "СССР", UK: "Великобритания", France: "Франция", Italy: "Италия", Germany: "Германия",
  Spain: "Испания", Denmark: "Дания", Sweden: "Швеция", Greece: "Греция", Hungary: "Венгрия",
  Belgium: "Бельгия", Romania: "Румыния", Poland: "Польша", Japan: "Япония", "South Korea": "Южная Корея",
  "Hong Kong": "Гонконг", Taiwan: "Тайвань", Iran: "Иран",
};
const name = (s: string) => NAMES_RU[s] ?? s;

type Why = { en: string; ru: string };

const LINKS: ((a: Movie, b: Movie) => Why | false)[] = [
  (a, b) => a.director === b.director && {
    en: `same director: ${a.director}`,
    ru: `один режиссёр: ${a.director}`,
  },
  (a, b) => a.year === b.year && a.genres[0] === b.genres[0] && {
    en: `${a.year}, both ${a.genres[0].toLowerCase()}`,
    ru: `${a.year}, общий жанр: ${name(a.genres[0])}`,
  },
  (a, b) => a.country[0] === b.country[0] && Math.abs(a.year - b.year) <= 3 && {
    en: `${a.country[0]}, a few years apart`,
    ru: `${name(a.country[0])}, разница в пару лет`,
  },
];

function makePair() {
  for (const link of shuffle(LINKS)) {
    for (const a of shuffle(MY_MOVIES)) {
      for (const b of shuffle(MY_MOVIES)) {
        const why = a.id !== b.id && link(a, b);
        if (why) return { films: [a, b], why };
      }
    }
  }
  return null;
}

export default function DoublePage() {
  const [pair, setPair] = useState<ReturnType<typeof makePair>>(null);
  const [open, setOpen] = useState<Movie | null>(null);
  const { ru, toggleLang } = useLang();

  return (
    <Shell kicker={ru ? "два фильма, один вечер" : "two films, one evening"} title={ru ? "Двойной сеанс" : "Double Feature"}>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={toggleLang}
          className="border border-[#c9a96e]/40 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]"
        >
          {ru ? "english" : "на русском"}
        </button>
      </div>

      <div className="flex flex-col items-center gap-6">
        <button onClick={() => setPair(makePair())} className="border border-[#c9a96e] px-10 py-4 text-sm uppercase tracking-[0.35em] text-[#c9a96e] hover:bg-[#c9a96e] hover:text-black">
          ✦ {ru ? "подобрать пару" : "pair them"} ✦
        </button>
        {pair && (
          <>
            <div className="text-[11px] uppercase tracking-[0.3em] text-zinc-400">{ru ? pair.why.ru : pair.why.en}</div>
            <div className="grid w-full max-w-[640px] grid-cols-2 gap-5">
              {pair.films.map((m) => (
                <button key={m.id} onClick={() => setOpen(m)} className="text-left">
                  <Poster src={m.poster} alt={m.title} className="aspect-[2/3] w-full" />
                  <div className="mt-3 font-black">{m.title}</div>
                  <div className="text-xs text-zinc-500">{m.year} · {m.runtime}</div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      {open && <MovieCard m={open} onClose={() => setOpen(null)} />}
    </Shell>
  );
}