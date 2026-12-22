"use client";

import { useEffect, useState } from "react";
import { MY_MOVIES } from "@/lib/movies";
import { useLang } from "@/lib/useLang";

const COLORS: Record<string, string> = {
    red: "#a3473d", orange: "#c07a4a", yellow: "#c9a96e", green: "#4f8a62", blue: "#5b7fa8",
    purple: "#8577b5", pink: "#c4848f", black: "#2b2b2b", white: "#d9d4ca",
};

type Shares = Record<string, number>;

const FIX: Record<string, string[]> = {
    fallen: ["green", "black"],
    express: ["green"],
};

const CACHE = "poster-colors-v3";

function detect(src: string): Promise<Shares | null> {
    return new Promise((resolve) => {
        const img = new Image();
        img.onerror = () => resolve(null);
        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = 32;
            canvas.height = 48;
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(img, 0, 0, 32, 48);
            const data = ctx.getImageData(0, 0, 32, 48).data;
            const count: Record<string, number> = {};
            for (let i = 0; i < data.length; i += 4) {
                const [r, g, b] = [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255];
                const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
                const l = (max + min) / 2;
                const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
                let name = "";
                if (d > 0.07 && s > 0.25 && l > 0.07 && l < 0.9) {
                    let h = max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
                    h = (h * 60 + 360) % 360;
                    name =
                        h < 15 || h >= 345 ? (l > 0.65 ? "pink" : "red") : h < 40 ? "orange" : h < 68 ? "yellow" : h < 185 ? "green" :
                            h < 255 ? "blue" : h < 285 ? "purple" : "pink";
                } else if (l < 0.25) name = "black";
                else if (l > 0.7) name = "white";
                if (name) count[name] = (count[name] || 0) + 1 / 1536;
            }
            resolve(count);
        };
        img.src = src;
    });
}

const LENGTHS: Record<string, [number, number]> = { short: [0, 95], medium: [96, 149], long: [150, 9999] };

const RATINGS = [3, 3.5, 4, 4.5];

const GENRES = Array.from(new Set(MY_MOVIES.flatMap((m) => m.genres))).sort();
const DECADES = Array.from(new Set(MY_MOVIES.map((m) => Math.floor(Number(m.year) / 10) * 10))).sort((a, b) => a - b);
const COUNTRIES = Array.from(new Set(MY_MOVIES.flatMap((m) => m.country))).sort();
const DIRECTORS = Array.from(new Set(MY_MOVIES.map((m) => m.director))).sort();

const RU: Record<string, string> = {
    Drama: "драма", Romance: "мелодрама", Thriller: "триллер", Crime: "криминал", Comedy: "комедия",
    Fantasy: "фэнтези", Mystery: "детектив", Horror: "ужасы", "Science Fiction": "фантастика",
    Adventure: "приключения", Animation: "мультфильм", War: "военный", Music: "музыка",
    Family: "семейный", Action: "боевик", History: "история", Western: "вестерн", Documentary: "документальный",
    USA: "США", USSR: "СССР", UK: "Великобритания", France: "Франция", Italy: "Италия", Germany: "Германия",
    Spain: "Испания", Denmark: "Дания", Sweden: "Швеция", Greece: "Греция", Hungary: "Венгрия",
    Belgium: "Бельгия", Romania: "Румыния", Poland: "Польша", Japan: "Япония", "South Korea": "Южная Корея",
    "Hong Kong": "Гонконг", Taiwan: "Тайвань", Iran: "Иран",
    red: "красный", orange: "оранжевый", yellow: "жёлтый", green: "зелёный", blue: "синий",
    purple: "фиолетовый", pink: "розовый", black: "чёрный", white: "белый",
    short: "короткие", medium: "средние", long: "длинные",
    filters: "фильтры", clear: "очистить", length: "длина", genre: "жанр", decade: "годы", rating: "рейтинг",
    country: "страна", director: "режиссёр", "any country": "любая страна", "any director": "любой режиссёр",
};

const chip = (on: boolean) =>
    `border px-3 py-2 text-[10px] uppercase tracking-[0.2em] transition ${on ? "border-[#c9a96e] text-[#c9a96e]" : "border-[#2a2a2a] text-zinc-500 hover:text-[#c9a96e]"
    }`;

const select = (on: boolean) =>
    `bg-[#090909] border px-3 py-2 text-[10px] uppercase tracking-[0.2em] max-w-[220px] cursor-pointer ${on ? "border-[#c9a96e] text-[#c9a96e]" : "border-[#2a2a2a] text-zinc-500"
    }`;

const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((x) => x !== value) : [...list, value];

export default function ShuffleFilters({ onChange, onOpen }: { onChange: (ids: string[] | null) => void; onOpen?: (open: boolean) => void }) {
    const [found, setFound] = useState<Record<string, Shares>>({});
    const [picked, setPicked] = useState<string[]>([]);
    const [len, setLen] = useState("");
    const [genres, setGenres] = useState<string[]>([]);
    const [decades, setDecades] = useState<string[]>([]);
    const [rating, setRating] = useState(0);
    const [country, setCountry] = useState("");
    const [director, setDirector] = useState("");
    const [open, setOpen] = useState(false);
    useEffect(() => onOpen?.(open), [open, onOpen]);
    const { ru } = useLang();
    const t = (s: string) => (ru ? RU[s] ?? s : s);

    const extra = genres.length + decades.length + (len ? 1 : 0) + (rating ? 1 : 0) + (country ? 1 : 0) + (director ? 1 : 0);
    const total = extra + picked.length;

    useEffect(() => {
        let stop = false;
        (async () => {
            let cache: Record<string, Shares> = {};
            try {
                cache = JSON.parse(localStorage.getItem(CACHE) || "{}");
            } catch { }
            setFound({ ...cache });
            const todo = MY_MOVIES.filter((m) => !cache[m.id]);
            for (let i = 0; i < todo.length && !stop; i += 12) {
                await Promise.all(
                    todo.slice(i, i + 12).map(async (m) => {
                        const color = await detect(m.poster);
                        if (color) cache[m.id] = color;
                    })
                );
                setFound({ ...cache });
                localStorage.setItem(CACHE, JSON.stringify(cache));
            }
        })();
        return () => {
            stop = true;
        };
    }, []);

    useEffect(() => {
        if (!total) return onChange(null);
        const need: Shares = { black: 0.2, white: 0.15 };
        const has = (id: string, c: string) => (FIX[id] ? FIX[id].includes(c) : (found[id]?.[c] ?? 0) >= (need[c] ?? 0.07));
        onChange(
            MY_MOVIES.filter(
                (m) =>
                    picked.every((c) => has(m.id, c)) &&
                    (!len || (m.runtimeMin >= LENGTHS[len][0] && m.runtimeMin <= LENGTHS[len][1])) &&
                    genres.every((g) => (m.genres as string[]).includes(g)) &&
                    (!decades.length || decades.includes(String(Math.floor(Number(m.year) / 10) * 10))) &&
                    (!rating || Number(m.rating) >= rating) &&
                    (!country || (m.country as string[]).includes(country)) &&
                    (!director || m.director === director)
            ).map((m) => m.id)
        );
    }, [picked, len, genres, decades, rating, country, director, total, found, onChange]);

    function clear() {
        setPicked([]);
        setLen("");
        setGenres([]);
        setDecades([]);
        setRating(0);
        setCountry("");
        setDirector("");
    }

    return (
        <div className="mt-5 flex flex-col items-center gap-4 w-full max-w-[640px]">
            <div className="flex flex-wrap justify-center gap-3">
                {Object.entries(COLORS).map(([name, hex]) => (
                    <button
                        key={name}
                        type="button"
                        title={t(name)}
                        aria-label={t(name)}
                        aria-pressed={picked.includes(name)}
                        onClick={() => setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]))}
                        className={`h-7 w-7 rounded-full border border-white/15 ${picked.includes(name) ? "ring-2 ring-[#f2ede5] ring-offset-2 ring-offset-black" : ""}`}
                        style={{ backgroundColor: hex }}
                    />
                ))}
            </div>

            <div className="flex gap-6 text-[10px] uppercase tracking-[0.3em]">
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    className={`transition ${extra ? "text-[#c9a96e]" : "text-zinc-600 hover:text-[#c9a96e]"}`}
                >
                    ✦ {t("filters")}{extra ? ` (${extra})` : ""} {open ? "−" : "+"}
                </button>
                {total > 0 && (
                    <button type="button" onClick={clear} className="text-zinc-600 hover:text-[#c9a96e] transition">
                        ✕ t{("clear")}
                    </button>
                )}
            </div>

            {open && (
                <div className="w-full border border-[#1e1e1e] bg-[#090909]/80 p-4 sm:p-6 flex flex-col gap-5">
                    <div className="flex flex-col items-center gap-2">
                        <div className="text-[9px] uppercase tracking-[0.4em] text-zinc-600">{t("length")}</div>
                        <div className="flex flex-wrap justify-center gap-2">
                            {Object.keys(LENGTHS).map((k) => (
                                <button key={k} type="button" aria-pressed={len === k} onClick={() => setLen(len === k ? "" : k)} className={chip(len === k)}>
                                    {t(k)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                        <div className="text-[9px] uppercase tracking-[0.4em] text-zinc-600">{t("genre")}</div>
                        <div className="flex flex-wrap justify-center gap-2">
                            {GENRES.map((g) => (
                                <button key={g} type="button" aria-pressed={genres.includes(g)} onClick={() => setGenres((p) => toggle(p, g))} className={chip(genres.includes(g))}>
                                    {t(g)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                        <div className="text-[9px] uppercase tracking-[0.4em] text-zinc-600">{t("decade")}</div>
                        <div className="flex flex-wrap justify-center gap-2">
                            {DECADES.map((d) => (
                                <button key={d} type="button" aria-pressed={decades.includes(String(d))} onClick={() => setDecades((p) => toggle(p, String(d)))} className={chip(decades.includes(String(d)))}>
                                    {d}{ru ? "-е" : "s"}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                        <div className="text-[9px] uppercase tracking-[0.4em] text-zinc-600">{t("rating")}</div>
                        <div className="flex flex-wrap justify-center gap-2">
                            {RATINGS.map((r) => (
                                <button key={r} type="button" aria-pressed={rating === r} onClick={() => setRating(rating === r ? 0 : r)} className={chip(rating === r)}>
                                    ★ {r}+
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-wrap justify-center gap-2">
                        <select aria-label={t("country")} value={country} onChange={(e) => setCountry(e.target.value)} className={select(!!country)}>
                            <option value="">{t("any country")}</option>
                            {COUNTRIES.map((c) => (
                                <option key={c} value={c}>{t(c)}</option>
                            ))}
                        </select>
                        <select aria-label={t("director")} value={director} onChange={(e) => setDirector(e.target.value)} className={select(!!director)}>
                            <option value="">{t("any director")}</option>
                            {DIRECTORS.map((d) => (
                                <option key={d} value={d}>{d}</option>
                            ))}
                        </select>
                    </div>
                </div>
            )}
        </div>
    );
}