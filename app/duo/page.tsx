"use client";

import { useState } from "react";
import { MY_MOVIES, type Movie } from "@/lib/movies";
import { shuffle } from "@/lib/utils";
import { useLang } from "@/lib/useLang";
import Shell from "@/components/Shell";
import MovieCard from "@/components/MovieCard";
import { Poster } from "@/components/ui";

const SIZE = 15;

export default function DuoPage() {
  const [deck, setDeck] = useState<Movie[]>([]);
  const [player, setPlayer] = useState(0); // 0 первый, 1 второй
  const [i, setI] = useState(0);
  const [likes, setLikes] = useState<string[][]>([[], []]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState<Movie | null>(null);
  const { ru, toggleLang } = useLang();

  function start() {
    setDeck(shuffle(MY_MOVIES).slice(0, SIZE));
    setPlayer(0);
    setI(0);
    setLikes([[], []]);
    setReady(true);
  }

  function vote(yes: boolean) {
    const cur = deck[i];
    if (yes) setLikes((l) => l.map((x, p) => (p === player ? [...x, cur.id] : x)));
    if (i + 1 < deck.length) return setI(i + 1);
    setI(0);
    setPlayer(player + 1);
    setReady(false);
  }

  const cur = deck[i];
  const matches = deck.filter((m) => likes[0].includes(m.id) && likes[1].includes(m.id));
  const gold = "border border-[#c9a96e] px-8 py-4 text-xs uppercase tracking-[0.3em] text-[#c9a96e] active:scale-95";

  return (
    <Shell kicker={ru ? "передай телефон" : "pass the phone"} title={ru ? "Дуэт" : "Duo"}>
      <div className="mx-auto flex max-w-[360px] flex-col items-center gap-5 text-center">
        {!deck.length ? (
          <>
            <p className="text-sm text-zinc-400">
              {ru
                ? `Фильмов: ${SIZE}. Сначала голосует один, потом другой. В конце увидите совпадения.`
                : `${SIZE} films. One person votes, then the other. You get the matches.`}
            </p>
            <button onClick={start} className={gold}>✦ {ru ? "начать" : "start"} ✦</button>
          </>
        ) : player === 1 && !ready ? (
          <>
            <p className="text-lg font-black">{ru ? "Передай телефон второму игроку. Не подглядывать." : "Pass the phone to player 2. No peeking."}</p>
            <button onClick={() => setReady(true)} className={gold}>{ru ? "я готов" : "i’m ready"}</button>
          </>
        ) : player < 2 && cur ? (
          <>
            <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">
              {ru ? `игрок ${player + 1} · ${i + 1} из ${deck.length}` : `player ${player + 1} · ${i + 1} of ${deck.length}`}
            </div>
            <button onClick={() => setOpen(cur)} className="w-full">
              <Poster src={cur.poster} alt={cur.title} className="mx-auto max-h-[52svh] w-full !object-contain" />
              <div className="mt-3 text-xl font-black">{cur.title}</div>
              <div className="text-xs text-zinc-500">{cur.year} · {cur.runtime} · {ru ? "нажми для подробностей" : "tap for details"}</div>
            </button>
            <div className="grid w-full grid-cols-2 gap-3">
              <button onClick={() => vote(false)} className="border border-zinc-700 py-4 text-xl text-zinc-400 active:scale-95">✕</button>
              <button onClick={() => vote(true)} className="border border-[#c9a96e] py-4 text-xl text-[#c9a96e] active:scale-95">♥</button>
            </div>
          </>
        ) : (
          <>
            <p className="text-lg font-black">
              {matches.length
                ? ru ? "Вы оба хотите посмотреть" : "You both want these"
                : ru ? "В этот раз без совпадений" : "No matches this time"}
            </p>
            <div className="grid w-full grid-cols-2 gap-3">
              {matches.map((m) => (
                <button key={m.id} onClick={() => setOpen(m)} title={m.title}>
                  <Poster src={m.poster} alt={m.title} className="aspect-[2/3] w-full" />
                </button>
              ))}
            </div>
            <button onClick={start} className={gold}>↻ {ru ? "ещё раз" : "again"}</button>
          </>
        )}

        <button
          type="button"
          onClick={toggleLang}
          className="mt-2 border border-[#c9a96e]/40 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]"
        >
          {ru ? "english" : "на русском"}
        </button>
      </div>
      {open && <MovieCard m={open} onClose={() => setOpen(null)} />}
    </Shell>
  );
}