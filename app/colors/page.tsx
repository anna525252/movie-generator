"use client";

import { useEffect, useState } from "react";
import { MY_MOVIES, type Movie } from "@/lib/movies";
import Shell from "@/components/Shell";
import MovieCard from "@/components/MovieCard";
import { useLang } from "@/lib/useLang";
import { Poster } from "@/components/ui";

const COLORS: Record<string, string> = {
    red: "#a3473d", orange: "#c07a4a", yellow: "#c9a96e", green: "#4f8a62", blue: "#5b7fa8",
    purple: "#8577b5", pink: "#c4848f", black: "#2b2b2b", white: "#d9d4ca",
};

const COLORS_RU: Record<string, string> = {
    red: "красный", orange: "оранжевый", yellow: "жёлтый", green: "зелёный", blue: "синий",
    purple: "фиолетовый", pink: "розовый", black: "чёрный", white: "белый",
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

export default function ColorsPage() {
    const [found, setFound] = useState<Record<string, Shares>>({});
    const [picked, setPicked] = useState<string[]>([]);
    const [open, setOpen] = useState<Movie | null>(null);
    const { ru, toggleLang } = useLang();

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

    const need: Shares = { black: 0.2, white: 0.15 };
    const share = (id: string, c: string) => (FIX[id] ? (FIX[id].includes(c) ? 1 : 0) : found[id]?.[c] ?? 0);
    const score = (id: string) => Math.min(...picked.map((c) => share(id, c)));

    const list = MY_MOVIES.filter((m) => picked.every((c) => share(m.id, c) >= (need[c] ?? 0.07)));
    if (picked.length) list.sort((a, b) => score(b.id) - score(a.id));

    return (
        <Shell kicker={ru ? "выбор по постеру" : "pick by poster"} title={ru ? "Цвета" : "Colors"}>

            <div className="mb-8 flex flex-wrap items-center gap-3">
                {Object.entries(COLORS).map(([name, hex]) => (
                    <button
                        key={name}
                        title={ru ? COLORS_RU[name] : name}
                        aria-label={ru ? COLORS_RU[name] : name}
                        aria-pressed={picked.includes(name)}
                        onClick={() => setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]))}
                        className={`h-10 w-10 rounded-full border border-white/15 transition hover:scale-110 ${picked.includes(name) ? "ring-2 ring-[#f2ede5] ring-offset-2 ring-offset-black" : ""
                            }`}
                        style={{ backgroundColor: hex }}
                    />
                ))}
                <div className="ml-auto flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={toggleLang}
                        className="border border-[#c9a96e]/40 px-3 py-3 text-[11px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]"
                    >
                        {ru ? "english" : "на русском"}
                    </button>
                    <button
                        onClick={() => setOpen(list[Math.floor(Math.random() * list.length)] ?? null)}
                        disabled={!list.length}
                        className="border border-[#c9a96e] px-6 py-3 text-[11px] uppercase tracking-[0.3em] text-[#c9a96e] hover:bg-[#c9a96e] hover:text-black disabled:opacity-30"
                    >
                        ✦ {ru ? "случайный" : "random"} · {list.length}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
                {list.map((m) => (
                    <button key={m.id} onClick={() => setOpen(m)} title={m.title} className="transition hover:-translate-y-1">
                        <Poster src={m.poster} alt={m.title} className="aspect-[2/3] w-full" />
                    </button>
                ))}
            </div>

            {open && <MovieCard m={open} onClose={() => setOpen(null)} />}
        </Shell>
    );
}
