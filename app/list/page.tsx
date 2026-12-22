"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MY_MOVIES } from "@/lib/movies";
import { matches } from "@/lib/search";
import { fullTitle } from "@/lib/titlesRu";
import Description from "@/components/Description";
import { useLang } from "@/lib/useLang";

const PAGE_SIZE = 24;
const ARCHIVE_KEY = "movie-archive";
const RU: Record<string, string> = {
  Drama: "драма", Romance: "мелодрама", Thriller: "триллер", Crime: "криминал", Comedy: "комедия",
  Fantasy: "фэнтези", Mystery: "детектив", Horror: "ужасы", "Science Fiction": "фантастика",
  Adventure: "приключения", Animation: "мультфильм", War: "военный", Music: "музыка",
  Family: "семейный", Action: "боевик", History: "история", Western: "вестерн", Documentary: "документальный",
  USA: "США", USSR: "СССР", UK: "Великобритания", France: "Франция", Italy: "Италия", Germany: "Германия",
  Spain: "Испания", Denmark: "Дания", Sweden: "Швеция", Greece: "Греция", Hungary: "Венгрия",
  Belgium: "Бельгия", Romania: "Румыния", Poland: "Польша", Japan: "Япония", "South Korea": "Южная Корея",
  "Hong Kong": "Гонконг", Taiwan: "Тайвань", Iran: "Иран",
  "movie archive": "киноархив", "Full List": "Весь список", shuffle: "рандом",
  "search by title…": "поиск по названию…", "all decades": "все годы", "all genres": "все жанры",
  "all countries": "все страны", reset: "сбросить", "no results found": "ничего не найдено",
  prev: "назад", next: "вперёд",
};

function Dropdown({
  value,
  onChange,
  allLabel,
  options,
  formatLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  allLabel: string;
  options: string[];
  formatLabel?: (v: string) => string;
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

  const display = value ? (formatLabel ? formatLabel(value) : value) : allLabel;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 bg-black border border-[#2a2a2a] hover:border-[#c9a96e]/40 text-[#c9a96e] text-[11px] tracking-[0.15em] uppercase px-4 py-2.5 cursor-pointer transition min-w-[140px] justify-between"
      >
        <span className="truncate">{display}</span>
        <span className={`text-[10px] transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      {open && (
        <div className="absolute z-30 top-full left-0 mt-1.5 w-full min-w-[180px] bg-[#0a0a0a] border border-[#2a2a2a] max-h-[260px] overflow-y-auto scroll-thin">
          <button
            type="button"
            onClick={() => { onChange(""); setOpen(false); }}
            className={`w-full text-left px-4 py-2 text-[11px] tracking-[0.1em] uppercase transition ${!value ? "text-[#c9a96e] bg-[#151005]" : "text-zinc-400 hover:bg-[#141414] hover:text-[#c9a96e]"
              }`}
          >
            {allLabel}
          </button>
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => { onChange(opt); setOpen(false); }}
              className={`w-full text-left px-4 py-2 text-[11px] tracking-[0.1em] uppercase transition ${value === opt ? "text-[#c9a96e] bg-[#151005]" : "text-zinc-400 hover:bg-[#141414] hover:text-[#c9a96e]"
                }`}
            >
              {formatLabel ? formatLabel(opt) : opt}
            </button>
          ))}
        </div>
      )}

      <style>{`
        .scroll-thin::-webkit-scrollbar { width: 5px; }
        .scroll-thin::-webkit-scrollbar-track { background: transparent; }
        .scroll-thin::-webkit-scrollbar-thumb { background: rgba(201,169,110,0.25); border-radius: 10px; }
        .scroll-thin::-webkit-scrollbar-thumb:hover { background: rgba(201,169,110,0.45); }
        .scroll-thin { scrollbar-width: thin; scrollbar-color: rgba(201,169,110,0.3) transparent; }
      `}</style>
    </div>
  );
}

function Stars({ rating, size = "text-[13px]" }: { rating: number; size?: string }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <div className={`flex gap-[1px] text-[#d5b178] ${size}`}>
      {[0, 1, 2, 3, 4].map((i) => {
        if (i < full) return <span key={i}>★</span>;
        if (i === full && half) return <span key={i}>⯨</span>;
        return <span key={i} className="text-[#3a3226]">★</span>;
      })}
    </div>
  );
}

function MovieModal({
  movie,
  archived,
  onArchive,
  onClose,
}: {
  movie: (typeof MY_MOVIES)[number];
  archived: boolean;
  onArchive: (title: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-start sm:items-center justify-center px-3 sm:px-6 py-6 sm:py-10 overflow-y-auto" onClick={onClose}>
      <div
        className="relative w-full max-w-[900px] border border-[#2a2a2a] grid grid-cols-1 md:grid-cols-[340px_1fr] overflow-hidden bg-[#090909]"
        style={
          movie.backdrop
            ? { backgroundImage: `url(${movie.backdrop})`, backgroundSize: "cover", backgroundPosition: "center" }
            : undefined
        }
        onClick={(e) => e.stopPropagation()}
      >
        {movie.backdrop && <div className="absolute inset-0 bg-black/75 z-0" />}

        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-5 sm:right-5 z-20 text-zinc-500 hover:text-[#c9a96e] text-[11px] tracking-[0.3em] uppercase transition"
        >
          ✕ close
        </button>

        <div className="relative z-10 p-4 sm:p-6 flex items-center justify-center h-full">
          <div className="relative p-2 bg-black/20">
            <div className="absolute inset-0 border border-white/5 rounded-sm pointer-events-none" />
            <div className="absolute inset-0 shadow-[inset_0_0_40px_rgba(0,0,0,0.6)] pointer-events-none" />
            <div className="absolute inset-0 ring-1 ring-[#c9a96e]/10 pointer-events-none" />
            <img src={movie.poster} alt={movie.title} className="w-full max-h-[260px] sm:max-h-[340px] md:max-h-[420px] object-cover relative z-10 contrast-[1.03] saturate-[1.02] rounded-sm" />
          </div>
        </div>

        <div className="relative z-10 p-5 sm:p-8 md:p-10 flex flex-col">
          <div className="mb-4 sm:mb-5">
            <div className="text-[#c9a96e] uppercase tracking-[0.2em] sm:tracking-[0.3em] text-[9px] sm:text-[10px]">{movie.genres.join(" / ")}</div>
            <div className="flex items-start sm:items-center justify-between flex-wrap gap-1 sm:gap-0">
              <div className="text-2xl sm:text-3xl font-black leading-tight pr-8">{fullTitle(movie)}</div>
              <div className="text-xs sm:text-sm text-zinc-400 whitespace-nowrap sm:ml-6">{movie.year} · {movie.runtime}</div>
            </div>
          </div>

          <div className="text-zinc-500 text-sm mb-3 sm:mb-4 w-fit">
            Directed by <span className="text-zinc-200 ml-2">{movie.director}</span>
          </div>

          <div className="text-[#c9a96e] uppercase text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.3em] mb-4 sm:mb-5">{movie.country.join(" • ")}</div>

          <div className="w-12 h-px mb-4 sm:mb-6" />

          <Description key={movie.id} text={movie.description} />

          <div className="mt-auto flex justify-between items-end">
            <div className="flex gap-3 sm:gap-4 items-center">
              <Stars rating={movie.rating} />
              <div className="text-zinc-500 text-sm">{movie.rating}/5</div>
            </div>

            <button
              onClick={() => onArchive(movie.title)}
              disabled={archived}
              className="transition border p-2 disabled:opacity-40 disabled:cursor-default hover:border-[#c9a96e]/50"
              style={
                archived
                  ? { borderColor: "#2a2a2a", color: "#555" }
                  : { borderColor: "rgba(201,169,110,0.3)", color: "#c9a96e" }
              }
              title={archived ? "Archived" : "Mark as watched"}
            >
              {archived ? (
                <img src="archived.svg" alt="archived" className="w-4 h-4 opacity-40" />
              ) : (
                <svg xmlns="http://w3.org" className="w-4 h-4" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                  <path d="M13 5v2" />
                  <path d="M13 17v2" />
                  <path d="M13 11v2" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ListPage() {
  const [year, setYear] = useState("");
  const [genre, setGenre] = useState("");
  const [country, setCountry] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<(typeof MY_MOVIES)[number] | null>(null);
  const [archived, setArchived] = useState<string[]>([]);
  const { ru, toggleLang } = useLang();
  const t = (s: string) => (ru ? RU[s] ?? s : s);

  useEffect(() => {
    const saved = localStorage.getItem(ARCHIVE_KEY);
    if (saved) setArchived(JSON.parse(saved));
  }, []);

  function addToArchive(title: string) {
    setArchived((prev) => {
      const next = prev.includes(title) ? prev : [...prev, title];
      localStorage.setItem(ARCHIVE_KEY, JSON.stringify(next));
      return next;
    });
  }

  const decades = useMemo(() => {
    const set = new Set(MY_MOVIES.map((m) => Math.floor(Number(m.year) / 10) * 10));
    return Array.from(set).sort((a, b) => b - a);
  }, []);

  const allGenres = useMemo(
    () => Array.from(new Set(MY_MOVIES.flatMap((m) => m.genres))).sort((a, b) => a.localeCompare(b)),
    []
  );

  const allCountries = useMemo(
    () => Array.from(new Set(MY_MOVIES.flatMap((m) => m.country))).sort((a, b) => a.localeCompare(b)),
    []
  );

  const filtered = MY_MOVIES.filter(
    (m) =>
      (!year || Math.floor(Number(m.year) / 10) * 10 === Number(year)) &&
      (!genre || m.genres.includes(genre)) &&
      (!country || m.country.includes(country)) &&
      (!query.trim() || matches(m, query))
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;

  useEffect(() => {
    setPage(1);
  }, [year, genre, country, query]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  function goToPage(p: number) {
    const clamped = Math.min(totalPages, Math.max(1, p));
    setPage(clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function pageNumbers() {
    const nums: (number | "…")[] = [];
    const add = (n: number) => nums.push(n);
    add(1);
    if (page > 3) nums.push("…");
    for (let p = Math.max(2, page - 1); p <= Math.min(totalPages - 1, page + 1); p++) add(p);
    if (page < totalPages - 2) nums.push("…");
    if (totalPages > 1) add(totalPages);
    return nums;
  }

  return (
    <div className="min-h-screen relative overflow-hidden text-[#f2ede5] bg-[radial-gradient(circle_at_50%_0%,rgba(201,169,110,.09),transparent_45%),linear-gradient(#090909,#000)] pb-20">

      <div className="fixed inset-0 pointer-events-none z-[5] overflow-hidden hidden md:block">
        <div className="absolute left-10 bottom-18 w-[380px] opacity-[0.12]">
          <img src="/popco.svg" alt="" className="w-full drop-shadow-2xl" style={{ transform: "rotate(-14deg)" }} />
        </div>
        <div className="absolute right-10 top-[12%] w-[360px] opacity-[0.12]">
          <img src="/glasse.svg" alt="" className="w-full drop-shadow-2xl" style={{ transform: "rotate(18deg)" }} />
        </div>
      </div>

      {selected && (
        <MovieModal
          movie={selected}
          archived={archived.includes(selected.title)}
          onArchive={addToArchive}
          onClose={() => setSelected(null)}
        />
      )}

      <div className="relative z-10 max-w-[1100px] mx-auto px-4 sm:px-6 pt-10 sm:pt-16">
        <div className="flex items-center justify-between mb-6 sm:mb-10 flex-wrap gap-4">
          <div>
            <div className="text-[9px] sm:text-[10px] tracking-[0.4em] uppercase text-zinc-600 mb-2">
              {t("movie archive")}
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">{t("Full List")}</h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="border border-[#c9a96e]/40 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]"
            >
              {ru ? "english" : "на русском"}
            </button>
            <Link
              href="/"
              className="text-[9px] sm:text-[10px] tracking-[0.25em] sm:tracking-[0.35em] uppercase text-zinc-600 hover:text-[#c9a96e] transition border border-[#1e1e1e] hover:border-[#c9a96e]/30 px-3 sm:px-4 py-2"
            >
              ← {t("shuffle")}
            </Link>
          </div>
        </div>

        <div className="mb-5 sm:mb-6">
          <div className="relative max-w-[420px]">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search by title…")}
              className="w-full bg-black border border-[#2a2a2a] hover:border-[#c9a96e]/40 focus:border-[#c9a96e]/60 focus:outline-none text-[#f2ede5] placeholder:text-zinc-600 text-[12px] sm:text-[13px] tracking-[0.05em] px-4 py-2.5 pr-9 transition"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 text-[12px]">⌕</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-8 sm:mb-10">
          <Dropdown
            value={year}
            onChange={setYear}
            allLabel={t("all decades")}
            options={decades.map(String)}
            formatLabel={(v) => (ru ? `${v}-е` : `${v}s`)}
          />

          <Dropdown
            value={genre}
            onChange={setGenre}
            allLabel={t("all genres")}
            options={[...allGenres].sort((a, b) => t(a).localeCompare(t(b)))}
            formatLabel={t}
          />

          <Dropdown
            value={country}
            onChange={setCountry}
            allLabel={t("all countries")}
            options={[...allCountries].sort((a, b) => t(a).localeCompare(t(b)))}
            formatLabel={t}
          />

          {(year || genre || country || query) && (
            <button
              onClick={() => { setYear(""); setGenre(""); setCountry(""); setQuery(""); }}
              className="text-[10px] tracking-[0.25em] uppercase text-zinc-600 hover:text-[#c9a96e] transition"
            >
              ✕ {t("reset")}
            </button>
          )}

          <div className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-zinc-600 ml-auto">
            {filtered.length} / {MY_MOVIES.length}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-zinc-600 text-sm tracking-[0.2em] uppercase">
            {t("no results found")}
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:gap-4">
            {pageItems.map((m, i) => (
              <button
                key={m.title}
                onClick={() => setSelected(m)}
                className="flex gap-4 sm:gap-5 border border-[#1e1e1e] hover:border-[#c9a96e]/30 bg-[#0a0a0a] hover:bg-[#0d0d0d] transition p-3 sm:p-4 text-left"
              >
                <div className="relative flex-shrink-0">
                  <img
                    src={m.poster}
                    alt={m.title}
                    className="w-20 h-28 sm:w-24 sm:h-32 object-cover rounded-sm"
                  />
                  <div className="absolute -top-2 -left-2 w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center bg-black border border-[#c9a96e]/40 text-[#c9a96e] text-[10px] sm:text-[11px] font-bold rounded-full">
                    {startIndex + i + 1}
                  </div>
                </div>

                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <div className="text-base sm:text-lg font-bold text-[#f2ede5]">{fullTitle(m)}</div>
                    <div className="text-[11px] sm:text-xs text-zinc-500 whitespace-nowrap">{m.year}</div>
                  </div>

                  <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.15em] text-[#c9a96e]/70 mt-1 truncate">
                    {m.genres.join(" / ")}
                  </div>

                  <div className="text-[12px] sm:text-[13px] text-zinc-400 leading-5 sm:leading-6 mt-2 line-clamp-2 sm:line-clamp-3">
                    {m.description}
                  </div>

                  <div className="mt-auto pt-2 flex items-center gap-2">
                    <Stars rating={m.rating} />
                    <span className="text-[10px] sm:text-[11px] text-zinc-600">{m.rating}/5</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 sm:mt-14 flex items-center justify-center gap-2 sm:gap-3 flex-wrap text-[11px] sm:text-xs uppercase tracking-[0.15em]">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page === 1}
              className="text-zinc-500 hover:text-[#c9a96e] disabled:opacity-30 disabled:hover:text-zinc-500 transition px-2 py-1"
            >
              ← {t("prev")}
            </button>

            {pageNumbers().map((n, i) =>
              n === "…" ? (
                <span key={`e${i}`} className="text-zinc-700 px-1">…</span>
              ) : (
                <button
                  key={n}
                  onClick={() => goToPage(n)}
                  className={
                    n === page
                      ? "border border-[#c9a96e] text-[#c9a96e] px-3 py-1.5"
                      : "text-zinc-500 hover:text-[#c9a96e] transition px-3 py-1.5"
                  }
                >
                  {n}
                </button>
              )
            )}

            <button
              onClick={() => goToPage(page + 1)}
              disabled={page === totalPages}
              className="text-zinc-500 hover:text-[#c9a96e] disabled:opacity-30 disabled:hover:text-zinc-500 transition px-2 py-1"
            >
              {t("next")} →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}