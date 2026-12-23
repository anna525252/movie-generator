"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MY_MOVIES, type Movie } from "@/lib/movies";
import { matches } from "@/lib/search";
import { fullTitle } from "@/lib/titlesRu";
import MovieCard, { NAMES } from "@/components/MovieCard";
import { Stars } from "@/components/ui";
import { useLang } from "@/lib/useLang";

const PAGE_SIZE = 24;
const RU: Record<string, string> = {
  ...NAMES,
  "movie archive": "киноархив", "Full List": "Весь список", shuffle: "рандом",
  "search by title…": "поиск по названию…", "all decades": "все годы", "all genres": "все жанры",
  "all countries": "все страны", reset: "сбросить", "no results found": "ничего не найдено",
  prev: "назад", next: "вперёд",
};

const DECADES = Array.from(new Set(MY_MOVIES.map((m) => Math.floor(Number(m.year) / 10) * 10))).sort((a, b) => b - a).map(String);
const GENRES = Array.from(new Set(MY_MOVIES.flatMap((m) => m.genres)));
const COUNTRIES = Array.from(new Set(MY_MOVIES.flatMap((m) => m.country)));

function Dropdown({ value, onChange, allLabel, options, formatLabel }: {
  value: string;
  onChange: (v: string) => void;
  allLabel: string;
  options: string[];
  formatLabel: (v: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex min-w-[140px] items-center justify-between gap-2 border border-[#2a2a2a] bg-black px-4 py-2.5 text-[11px] uppercase tracking-[0.15em] text-[#c9a96e] transition hover:border-[#c9a96e]/40">
        <span className="truncate">{value ? formatLabel(value) : allLabel}</span>
        <span className={`text-[10px] transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-1.5 max-h-[260px] w-full min-w-[180px] overflow-y-auto border border-[#2a2a2a] bg-[#0a0a0a] [scrollbar-color:rgba(201,169,110,0.3)_transparent] [scrollbar-width:thin]">
          {["", ...options].map((opt) => (
            <button key={opt} type="button" onClick={() => { onChange(opt); setOpen(false); }} className={`w-full px-4 py-2 text-left text-[11px] uppercase tracking-[0.1em] transition ${value === opt ? "bg-[#151005] text-[#c9a96e]" : "text-zinc-400 hover:bg-[#141414] hover:text-[#c9a96e]"}`}>
              {opt ? formatLabel(opt) : allLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ListPage() {
  const [year, setYear] = useState("");
  const [genre, setGenre] = useState("");
  const [country, setCountry] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Movie | null>(null);
  const { ru, toggleLang } = useLang();
  const t = (s: string) => (ru ? RU[s] ?? s : s);
  const byName = (a: string, b: string) => t(a).localeCompare(t(b));

  const filtered = MY_MOVIES.filter(
    (m) =>
      (!year || Math.floor(Number(m.year) / 10) * 10 === Number(year)) &&
      (!genre || m.genres.includes(genre)) &&
      (!country || m.country.includes(country)) &&
      (!query.trim() || matches(m, query))
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const startIndex = (page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  useEffect(() => setPage(1), [year, genre, country, query]);

  function goToPage(p: number) {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const numbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_50%_0%,rgba(201,169,110,.09),transparent_45%),linear-gradient(#090909,#000)] pb-20 text-[#f2ede5]">
      <div className="pointer-events-none fixed inset-0 z-[5] hidden overflow-hidden md:block">
        <img src="/popco.svg" alt="" className="bottom-18 absolute left-10 w-[380px] -rotate-[14deg] opacity-[0.12]" />
        <img src="/glasse.svg" alt="" className="absolute right-10 top-[12%] w-[360px] rotate-[18deg] opacity-[0.12]" />
      </div>

      {selected && <MovieCard m={selected} onClose={() => setSelected(null)} />}

      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pt-10 sm:px-6 sm:pt-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 sm:mb-10">
          <div>
            <div className="mb-2 text-[9px] uppercase tracking-[0.4em] text-zinc-600 sm:text-[10px]">{t("movie archive")}</div>
            <h1 className="text-2xl font-black tracking-tight sm:text-4xl">{t("Full List")}</h1>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={toggleLang} className="border border-[#c9a96e]/40 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]">
              {ru ? "english" : "на русском"}
            </button>
            <Link href="/" className="border border-[#1e1e1e] px-3 py-2 text-[9px] uppercase tracking-[0.25em] text-zinc-600 transition hover:border-[#c9a96e]/30 hover:text-[#c9a96e] sm:px-4 sm:text-[10px]">
              ← {t("shuffle")}
            </Link>
          </div>
        </div>

        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("search by title…")} className="mb-5 w-full max-w-[420px] border border-[#2a2a2a] bg-black px-4 py-2.5 text-[13px] transition placeholder:text-zinc-600 focus:border-[#c9a96e]/60 focus:outline-none sm:mb-6" />

        <div className="mb-8 flex flex-wrap items-center gap-3 sm:mb-10 sm:gap-4">
          <Dropdown value={year} onChange={setYear} allLabel={t("all decades")} options={DECADES} formatLabel={(v) => (ru ? `${v}-е` : `${v}s`)} />
          <Dropdown value={genre} onChange={setGenre} allLabel={t("all genres")} options={[...GENRES].sort(byName)} formatLabel={t} />
          <Dropdown value={country} onChange={setCountry} allLabel={t("all countries")} options={[...COUNTRIES].sort(byName)} formatLabel={t} />
          {(year || genre || country || query) && (
            <button onClick={() => { setYear(""); setGenre(""); setCountry(""); setQuery(""); }} className="text-[10px] uppercase tracking-[0.25em] text-zinc-600 hover:text-[#c9a96e]">
              ✕ {t("reset")}
            </button>
          )}
          <div className="ml-auto text-[10px] tracking-[0.2em] text-zinc-600">{filtered.length} / {MY_MOVIES.length}</div>
        </div>

        {filtered.length === 0 && <div className="py-20 text-center text-sm uppercase tracking-[0.2em] text-zinc-600">{t("no results found")}</div>}

        <div className="flex flex-col gap-3 sm:gap-4">
          {pageItems.map((m, i) => (
            <button key={m.id} onClick={() => setSelected(m)} className="flex gap-4 border border-[#1e1e1e] bg-[#0a0a0a] p-3 text-left transition hover:border-[#c9a96e]/30 hover:bg-[#0d0d0d] sm:gap-5 sm:p-4">
              <div className="relative flex-shrink-0">
                <img src={m.poster} alt={m.title} className="h-28 w-20 rounded-sm object-cover sm:h-32 sm:w-24" />
                <div className="absolute -left-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#c9a96e]/40 bg-black text-[11px] font-bold text-[#c9a96e]">{startIndex + i + 1}</div>
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-base font-bold sm:text-lg">{fullTitle(m)}</div>
                  <div className="text-xs text-zinc-500">{m.year}</div>
                </div>
                <div className="mt-1 truncate text-[10px] uppercase tracking-[0.15em] text-[#c9a96e]/70">{m.genres.map(t).join(" / ")}</div>
                <div className="mt-2 line-clamp-2 text-[13px] leading-6 text-zinc-400 sm:line-clamp-3">{m.description}</div>
                <div className="mt-auto flex items-center gap-2 pt-2">
                  <Stars rating={m.rating} />
                  <span className="text-[11px] text-zinc-600">{m.rating}/5</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2 text-xs uppercase tracking-[0.15em] text-zinc-500 sm:mt-14 sm:gap-3">
            <button onClick={() => goToPage(page - 1)} disabled={page === 1} className="px-2 py-1 hover:text-[#c9a96e] disabled:opacity-30">← {t("prev")}</button>
            {numbers.map((n, i) => (
              <span key={n} className="flex items-center gap-2">
                {i > 0 && n - numbers[i - 1] > 1 && <span className="text-zinc-700">…</span>}
                <button onClick={() => goToPage(n)} className={n === page ? "border border-[#c9a96e] px-3 py-1.5 text-[#c9a96e]" : "px-3 py-1.5 hover:text-[#c9a96e]"}>{n}</button>
              </span>
            ))}
            <button onClick={() => goToPage(page + 1)} disabled={page === totalPages} className="px-2 py-1 hover:text-[#c9a96e] disabled:opacity-30">{t("next")} →</button>
          </div>
        )}
      </div>
    </div>
  );
}