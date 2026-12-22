"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MY_MOVIES, type Movie } from "@/lib/movies";
import { shuffle } from "@/lib/utils";
import Shell from "@/components/Shell";
import MovieCard from "@/components/MovieCard";
import { Poster, Stars } from "@/components/ui";
import { useLang } from "@/lib/useLang";

export default function SwipePage() {
  const [deck, setDeck] = useState<Movie[]>([]);
  const [i, setI] = useState(0);
  const [dec, setDec] = useState<boolean[]>([]);
  const [dx, setDx] = useState(0);
  const [fly, setFly] = useState(0);
  const [winner, setWinner] = useState<Movie | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [hl, setHl] = useState<string | null>(null);
  const [info, setInfo] = useState<Movie | null>(null);
  const start = useRef<number | null>(null);
  const busy = useRef(false);
  const moved = useRef(false);
  const { ru, toggleLang } = useLang();

  useEffect(() => {
    setDeck(shuffle(MY_MOVIES));
  }, []);

  const kept = deck.filter((_, j) => j < i && dec[j]);
  const cur = deck[i];

  const commit = useCallback(
    (keep: boolean) => {
      if (busy.current || !cur) return;
      busy.current = true;
      setFly(keep ? 700 : -700);
      setTimeout(() => {
        setDec((d) => [...d, keep]);
        setI((v) => v + 1);
        setFly(0);
        setDx(0);
        setWinner(null);
        setHl(null);
        busy.current = false;
      }, 180);
    },
    [cur]
  );

  const undo = useCallback(() => {
    if (busy.current || i === 0) return;
    setI((v) => v - 1);
    setDec((d) => d.slice(0, -1));
    setWinner(null);
    setHl(null);
  }, [i]);

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (info) {
        if (e.key === "Escape") setInfo(null);
        return;
      }
      if (e.key === "ArrowRight") commit(true);
      if (e.key === "ArrowLeft") commit(false);
      if (e.key === "Backspace") undo();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [commit, undo, info]);

  function remove(id: string) {
    setDec((d) => d.map((keep, j) => (deck[j].id === id ? false : keep)));
    setWinner(null);
    setHl(null);
  }

  async function choose() {
    if (!kept.length || spinning) return;
    setSpinning(true);
    setWinner(null);
    for (let k = 0; k < 16; k++) {
      setHl(kept[Math.floor(Math.random() * kept.length)].id);
      await new Promise((r) => setTimeout(r, 60 + k * 18));
    }
    const w = kept[Math.floor(Math.random() * kept.length)];
    setHl(w.id);
    setWinner(w);
    setSpinning(false);
  }

  function restart() {
    setDeck(shuffle(MY_MOVIES));
    setI(0);
    setDec([]);
    setWinner(null);
    setHl(null);
  }

  const pos = fly || dx;

  return (
    <Shell kicker={ru ? "нравится / мимо" : "like / skip"} title={ru ? "Свайп" : "Swipe"}>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={toggleLang}
          className="border border-[#c9a96e]/40 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]"
        >
          {ru ? "english" : "на русском"}
        </button>
      </div>

      <div className="flex flex-col items-center">
        <div className="relative h-[480px] w-full max-w-[340px] select-none">
          {deck[i + 1] && (
            <div className="absolute inset-0 scale-[0.94] border border-[#1e1e1e] bg-[#0a0a0a] opacity-60" />
          )}
          {cur ? (
            <div
              key={cur.id}
              className="absolute inset-0 touch-pan-y cursor-pointer overflow-hidden border border-[#2a2a2a] bg-[#0a0a0a] active:cursor-grabbing"
              style={{
                transform: `translateX(${pos}px) rotate(${pos / 25}deg)`,
                transition: fly || dx === 0 ? "transform .18s ease-out" : "none",
              }}
              onPointerDown={(e) => {
                start.current = e.clientX;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (start.current !== null) setDx(e.clientX - start.current);
              }}
              onPointerUp={(e) => {
                if (start.current === null) return;
                const d = e.clientX - start.current;
                start.current = null;
                moved.current = Math.abs(d) > 6;
                if (d > 110) commit(true);
                else if (d < -110) commit(false);
                else setDx(0);
              }}
              onPointerCancel={() => {
                start.current = null;
                setDx(0);
              }}
              onClick={() => {
                // клик без перетаскивания открывает карточку
                if (!moved.current) setInfo(cur);
              }}
            >
              <img src={cur.poster} alt={cur.title} draggable={false} className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/85 to-transparent p-5 pt-20">
                <div className="text-xl font-black leading-tight">{cur.title}</div>
                <div className="mt-1 text-xs text-zinc-400">
                  {cur.year} · {cur.runtime} · {cur.director}
                </div>
                <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">{cur.genres.join(" / ")}</div>
                <div className="mt-2">
                  <Stars rating={cur.rating} />
                </div>
              </div>
              <div
                className="pointer-events-none absolute left-4 top-4 border-2 border-[#c9a96e] px-3 py-1 text-xl font-black uppercase tracking-widest text-[#c9a96e]"
                style={{ opacity: Math.max(0, Math.min(1, pos / 100)) }}
              >
                {ru ? "беру" : "keep"}
              </div>
              <div
                className="pointer-events-none absolute right-4 top-4 border-2 border-zinc-400 px-3 py-1 text-xl font-black uppercase tracking-widest text-zinc-400"
                style={{ opacity: Math.max(0, Math.min(1, -pos / 100)) }}
              >
                {ru ? "мимо" : "skip"}
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 border border-[#1e1e1e] bg-[#0a0a0a] text-center">
              <div className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">{ru ? "колода закончилась" : "deck is over"}</div>
              <button onClick={restart} className="border border-[#c9a96e] px-6 py-3 text-[11px] uppercase tracking-[0.3em] text-[#c9a96e] hover:bg-[#c9a96e] hover:text-black">
                ↻ {ru ? "перемешать заново" : "shuffle again"}
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center gap-5">
          <button onClick={() => commit(false)} className="h-14 w-14 border border-zinc-600 text-xl text-zinc-400 transition hover:border-zinc-300 hover:text-white active:scale-90">✕</button>
          <button onClick={undo} disabled={i === 0} className="h-10 w-10 border border-[#2a2a2a] text-zinc-500 transition hover:text-[#c9a96e] disabled:opacity-30">↶</button>
          <button onClick={() => commit(true)} className="h-14 w-14 border border-[#c9a96e] text-xl text-[#c9a96e] transition hover:bg-[#c9a96e] hover:text-black active:scale-90">♥</button>
        </div>
        <div className="mt-3 text-[10px] uppercase tracking-[0.25em] text-zinc-700">{ru ? "клик: подробнее · тяни, чтобы свайпнуть · клавиши ← → · backspace: отмена" : "click for details · drag to swipe · ← → keys · backspace undo"}</div>
      </div>

      <div className="mt-14 border border-[#1e1e1e] bg-[#0a0a0a] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[10px] uppercase tracking-[0.35em] text-zinc-600">
            {ru ? "отобранное" : "shortlist"} <span className="text-[#c9a96e]">{kept.length}</span>
          </div>
          <button
            onClick={choose}
            disabled={!kept.length || spinning}
            className="border border-[#c9a96e] px-6 py-2.5 text-[11px] uppercase tracking-[0.3em] text-[#c9a96e] transition hover:bg-[#c9a96e] hover:text-black disabled:opacity-30"
          >
            ✦ {ru ? "выбери за меня" : "pick one for me"}
          </button>
        </div>

        {kept.length === 0 ? (
          <div className="py-8 text-center text-[11px] uppercase tracking-[0.25em] text-zinc-700">{ru ? "свайпай вправо, чтобы добавить фильмы" : "swipe right to add films"}</div>
        ) : (
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
            {kept.map((m) => (
              <div key={m.id} className={`relative transition ${hl === m.id ? "scale-110 ring-2 ring-[#c9a96e]" : hl ? "opacity-40" : ""}`}>
                <button onClick={() => setInfo(m)} title={m.title} className="block w-full">
                  <Poster src={m.poster} alt={m.title} className="aspect-[2/3] w-full" />
                </button>
                <button
                  onClick={() => remove(m.id)}
                  disabled={spinning}
                  aria-label={`remove ${m.title}`}
                  className="absolute -right-2 -top-2 h-6 w-6 rounded-full border border-[#c9a96e]/50 bg-black text-[11px] text-[#c9a96e] hover:bg-[#c9a96e] hover:text-black disabled:opacity-30"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {winner && (
          <button onClick={() => setInfo(winner)} className="mt-6 block w-full border-t border-[#1a1a1a] pt-5 text-center">
            <div className="text-[10px] uppercase tracking-[0.4em] text-[#c9a96e]">{ru ? "сегодня смотришь" : "tonight you watch"}</div>
            <div className="mt-2 text-2xl font-black">{winner.title}</div>
            <div className="mt-1 text-xs text-zinc-500">
              {winner.year} · {winner.runtime} · {winner.director}
            </div>
          </button>
        )}
      </div>

      {info && <MovieCard m={info} onClose={() => setInfo(null)} />}
    </Shell>
  );
}
