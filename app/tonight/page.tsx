"use client";

import { useState } from "react";
import { MY_MOVIES, type Movie } from "@/lib/movies";
import { useLibrary } from "@/lib/useLibrary";
import { fmt } from "@/lib/utils";
import { fullTitle } from "@/lib/titlesRu";
import Shell from "@/components/Shell";
import Description from "@/components/Description";
import { useLang } from "@/lib/useLang";
import { Poster, Stars } from "@/components/ui";

const MOODS: Record<string, [string, string]> = {
  "good cry": ["#6f8fb5", "moizver couldimagine mist paradiso mile dancer nobody precious marymax thecure notebook hunt 10years mariko mommy matsuko gia memoirofasnail cries au"],
  "rom-com": ["#c4848f", "trap devchata amelie yesman headoverheels crazystupid anonymous lalaland cheerleader run sodamneasygoi express lars funny"],
  "big romance": ["#a8525f", "notebook portraitofaladyonfire bridge wings eternal thread blueval waves happy sidnancy hisher whitenight letter solanin exposure cabaret texas couldimagine"],
  "comedy": ["#c9a96e", "devchata beans graffiti nice toctoc fallguy barbie holdovers 1+1 sunshine swing kamikaze summer walter yesman slc linda"],
  "weird comedy": ["#a98bb8", "boating kamikaze shapes lasvegas fargo matsuko exposure lars synecdoche cheerleader goldfish day"],
  "family night": ["#8fae72", "trap klaus songofthesea ernest zucchini paradiso gump titans thecure goosebumps swing wood truman"],
  "retro action": ["#c07a4a", "beans bastards tears crow robot sorcerer killbill1"],
  "crime & gangsters": ["#a3473d", "godfather fellas dogs squad drive queens killbill1 killbill2 onlygod pines goodbye fargo catch nice gray"],
  "gripping": ["#c2604f", "seven lambs prisoners memento prestige dk inception interstellar secret hunt queens fracture insomnia cuckoo amadeus oppenheimer truman catch"],
  "mind-bending": ["#8577b5", "solaris mullholland donniedarko eternal synecdoche memento stay inception tenet ending following spider peaks blade blade2049"],
  "scary": ["#8c3b3b", "fire birds road lambs seven cure twosisters split midsommar pearl kotoko peaks spider"],
  "background": ["#9a9284", "trap beans graffiti yesman headoverheels fallguy gray robot swing numbers kimi igby toctoc goosebumps things"],
  "slow & beautiful": ["#5f9a93", "solaris sacrifice spirit wings texas mist ray moving blue3 werckmeister hour wintersleep days thread life translation sonata ourlittlesister ritual love"],
  "growing up": ["#b59a52", "stand society trainspotting lahaine 100days moving blue singst cria au term graffiti littlewomen yonosuke horsemen donniedarko"],
  "music": ["#b0689a", "cabaret floyd stains amadeus slc linda swing singst soundofmetal lalaland horsemen dancer soloist"],
  "animation": ["#4f8a62", "marymax ernest zucchini day songofthesea klaus memoirofasnail"],
  "true story": ["#7d94a0", "fellas catch insider grandin titans first oppenheimer mind gia bigshort 1+1 dunkirk nwr mylife megadoc lorne seduced"],
};

const PLACES: Record<string, string[]> = {
  soviet: ["USSR"],
  japan: ["Japan"],
  "other asia": ["South Korea", "Hong Kong", "Taiwan", "Iran"],
  europe: ["France", "Italy", "Germany", "Spain", "Denmark", "Sweden", "UK", "Greece", "Hungary", "Belgium", "Romania", "Poland"],
  usa: ["USA"],
};

const ERAS: Record<string, (y: number) => boolean> = {
  "60s–70s": (y) => y < 1980,
  "80s–90s": (y) => y >= 1980 && y < 2000,
  "2000s": (y) => y >= 2000 && y < 2010,
  "2010+": (y) => y >= 2010,
};

const RU: Record<string, string> = {
  "good cry": "поплакать", "rom-com": "ромком", "big romance": "большая любовь", "comedy": "комедия",
  "weird comedy": "странная комедия", "family night": "семейный вечер", "retro action": "ретро-боевик",
  "crime & gangsters": "криминал и гангстеры", "gripping": "не оторваться", "mind-bending": "взрыв мозга",
  "scary": "страшное", "background": "фоном", "slow & beautiful": "медленно и красиво",
  "growing up": "взросление", "music": "музыка", "animation": "мультики", "true story": "реальная история",
  soviet: "советское", japan: "япония", "other asia": "другая азия", europe: "европа", usa: "сша",
  "60s–70s": "60–70-е", "80s–90s": "80–90-е", "2000s": "2000-е", "2010+": "с 2010",
  mood: "настроение", from: "откуда", when: "когда", films: "фильмов", "total time": "общее время",
  "no limit": "без лимита", "hide watched": "скрыть просмотренные", "pick films": "подобрать фильмы",
  reroll: "ещё раз", "films match": "фильмов подходит", "total runtime": "общая длительность",
  locked: "закреплён", lock: "закрепить", swap: "заменить", details: "подробнее", close: "закрыть",
  "Directed by": "Режиссёр", "program builder": "составить программу", Tonight: "Сегодня вечером",
  Romance: "мелодрама", Comedy: "комедия", Family: "семейный", Drama: "драма",
};

type T = (s: string) => string;

const toggle = (list: string[], k: string) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);
const sum = (a: Movie[]) => a.reduce((s, m) => s + m.runtimeMin, 0);
const hits = (m: Movie, moods: string[]) => moods.filter((k) => MOODS[k][1].split(" ").includes(m.id)).length;

const order = (list: Movie[], moods: string[]) =>
  list
    .map((m) => ({ m, key: Math.random() ** (1 / ((m.rating || 3.5) ** 4 * (hits(m, moods) || 1) ** 3)) }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.m);

function MoodChips({ value, onChange, t }: { value: string[]; onChange: (v: string[]) => void; t: T }) {
  return (
    <div>
      <div className="mb-3 text-[10px] uppercase tracking-[0.3em] text-zinc-600">{t("mood")}</div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(MOODS).map(([k, [color]]) => {
          const on = value.includes(k);
          return (
            <button
              key={k}
              aria-pressed={on}
              onClick={() => onChange(toggle(value, k))}
              className="border px-3 py-2 text-[10px] uppercase tracking-[0.2em] transition hover:brightness-125 active:scale-95"
              style={{ color, borderColor: on ? color : `${color}40`, backgroundColor: on ? `${color}26` : "transparent" }}
            >
              {t(k)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Chips({ title, options, value, onChange, t }: { title: string; options: string[]; value: string[]; onChange: (v: string[]) => void; t: T }) {
  return (
    <div>
      <div className="mb-3 text-[10px] uppercase tracking-[0.3em] text-zinc-600">{t(title)}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((k) => (
          <button
            key={k}
            onClick={() => onChange(toggle(value, k))}
            className={`border px-3 py-2 text-[10px] uppercase tracking-[0.2em] transition active:scale-95 ${
              value.includes(k) ? "border-[#c9a96e] bg-[#c9a96e]/10 text-[#c9a96e]" : "border-[#2a2a2a] text-zinc-500 hover:text-[#c9a96e]"
            }`}
          >
            {t(k)}
          </button>
        ))}
      </div>
    </div>
  );
}

function MovieCard({ m, onClose, t }: { m: Movie; onClose: () => void; t: T }) {
  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/90 p-3 sm:p-10" onClick={onClose}>
      <div
        className="m-auto flex h-fit w-full max-w-[900px] flex-col gap-6 border border-[#2a2a2a] bg-[#090909] p-5 sm:p-8 md:flex-row"
        style={m.backdrop ? { backgroundImage: `linear-gradient(rgba(0,0,0,.78),rgba(0,0,0,.9)), url(${m.backdrop})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <Poster src={m.poster} alt={m.title} className="max-h-[420px] w-48 self-center md:w-72 md:self-start" />
        <div className="flex-1">
          <button onClick={onClose} className="float-right ml-4 text-[11px] uppercase tracking-[0.3em] text-zinc-500 hover:text-[#c9a96e]">✕ {t("close")}</button>
          <div className="text-[10px] uppercase tracking-[0.3em] text-[#c9a96e]">{m.genres.map(t).join(" / ")}</div>
          <div className="text-3xl font-black leading-tight">{fullTitle(m)}</div>
          <div className="mt-2 text-sm text-zinc-400">{m.year} · {m.runtime} · {m.country.join(", ")}</div>
          <div className="mt-1 text-sm text-zinc-500">{t("Directed by")} <span className="text-zinc-200">{m.director}</span></div>
          <div className="my-4 flex items-center gap-2"><Stars rating={m.rating} /><span className="text-sm text-zinc-500">{m.rating}/5</span></div>
          <Description text={m.description} />
        </div>
      </div>
    </div>
  );
}

export default function TonightPage() {
  const { lib } = useLibrary();
  const { ru, toggleLang } = useLang();
  const [moods, setMoods] = useState<string[]>([]);
  const [places, setPlaces] = useState<string[]>([]);
  const [eras, setEras] = useState<string[]>([]);
  const [count, setCount] = useState(2);
  const [hours, setHours] = useState(0);
  const [hideSeen, setHideSeen] = useState(true);
  const [result, setResult] = useState<Movie[]>([]);
  const [locked, setLocked] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [tried, setTried] = useState(false);

  const t: T = (s) => (ru ? RU[s] ?? s : s);

  const pool = MY_MOVIES.filter(
    (m) =>
      (!hideSeen || !lib[m.id]?.watched) &&
      (!moods.length || hits(m, moods) > 0) &&
      (!places.length || places.some((p) => m.country.some((c) => PLACES[p].includes(c)))) &&
      (!eras.length || eras.some((e) => ERAS[e](m.year)))
  );

  const fits = (chosen: Movie[], m: Movie) => !hours || sum(chosen) + m.runtimeMin <= hours * 60;

  function roll() {
    const kept = result.filter((m) => locked.includes(m.id)).slice(0, count);
    const next = [...kept];
    const old = new Set(result.map((m) => m.id));
    const ordered = order(pool.filter((m) => !kept.some((k) => k.id === m.id)), moods);
    ordered.sort((a, b) => Number(old.has(a.id)) - Number(old.has(b.id)));
    for (const m of ordered) {
      if (next.length >= count) break;
      if (fits(next, m)) next.push(m);
    }
    setResult(next);
    setLocked(kept.map((m) => m.id));
    setTried(true);
  }

  function swap(i: number) {
    const others = result.filter((_, j) => j !== i);
    const pick = order(pool.filter((m) => !result.some((r) => r.id === m.id)), moods).find((m) => fits(others, m));
    if (pick) setResult(result.map((m, j) => (j === i ? pick : m)));
  }

  return (
    <Shell kicker={t("program builder")} title={t("Tonight")}>
      <div className="mb-4 flex justify-end">
        <button
          onClick={toggleLang}
          className="border border-[#c9a96e]/40 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-[#c9a96e] hover:border-[#c9a96e]"
        >
          {ru ? "english" : "на русском"}
        </button>
      </div>

      <div className="mb-10 flex flex-col gap-7 border border-[#1e1e1e] bg-[#0a0a0a] p-5 sm:p-7">
        <MoodChips value={moods} onChange={setMoods} t={t} />
        <Chips title="from" options={Object.keys(PLACES)} value={places} onChange={setPlaces} t={t} />
        <Chips title="when" options={Object.keys(ERAS)} value={eras} onChange={setEras} t={t} />

        <div className="flex flex-wrap gap-6 text-[10px] uppercase tracking-[0.25em] text-zinc-500">
          <label className="flex items-center gap-2">
            {t("films")}
            <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="border border-[#2a2a2a] bg-black p-2 text-[#c9a96e]">
              {[1, 2, 3, 4, 5, 6].map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2">
            {t("total time")}
            <select value={hours} onChange={(e) => setHours(Number(e.target.value))} className="border border-[#2a2a2a] bg-black p-2 text-[#c9a96e]">
              <option value={0}>{t("no limit")}</option>
              {[2, 3, 4, 5, 6, 8, 10, 12].map((h) => <option key={h} value={h}>{ru ? `до ${h} ч` : `up to ${h}h`}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={hideSeen} onChange={(e) => setHideSeen(e.target.checked)} className="accent-[#c9a96e]" />
            {t("hide watched")}
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <button
            onClick={roll}
            className="border border-[#c9a96e] px-10 py-4 text-sm uppercase tracking-[0.35em] text-[#c9a96e] transition hover:bg-[#c9a96e] hover:text-black active:scale-95"
          >
            ✦ {result.length ? t("reroll") : t("pick films")} ✦
          </button>
          <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-600">{pool.length} {t("films match")}</div>
        </div>
      </div>

      {tried && result.length < count && (
        <div className="mb-6 text-center text-xs uppercase tracking-[0.2em] text-zinc-500">
          {ru
            ? `подошло только ${result.length} из ${count}. уберите фильтр или добавьте времени`
            : `only ${result.length} of ${count} fit. remove a filter or add more time`}
        </div>
      )}

      <div className="flex flex-col gap-4">
        {result.map((m, i) => (
          <div key={m.id} className={`flex gap-5 border bg-[#0b0a08] p-5 ${locked.includes(m.id) ? "border-[#c9a96e]/70" : "border-[#2a2a2a]"}`}>
            <button onClick={() => setOpen(m.id)} className="shrink-0 self-start">
              <Poster src={m.poster} alt={m.title} className="h-36 w-24 transition hover:scale-[1.03] sm:h-44 sm:w-28" />
            </button>
            <div className="min-w-0">
              <button onClick={() => setOpen(m.id)} className="text-left text-xl font-black leading-tight hover:text-[#c9a96e]">{fullTitle(m)}</button>
              <div className="mt-1 text-xs text-zinc-400">{m.year} · {m.runtime} · {m.director}</div>
              <div className="mt-2 text-[10px] uppercase tracking-[0.2em] text-zinc-500">{m.genres.map(t).join(" / ")}</div>
              <div className="my-3"><Stars rating={m.rating} /></div>
              <div className="flex flex-wrap gap-4 text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                <button onClick={() => setLocked(toggle(locked, m.id))}>{locked.includes(m.id) ? `● ${t("locked")}` : `○ ${t("lock")}`}</button>
                <button onClick={() => swap(i)}>↻ {t("swap")}</button>
                <button onClick={() => setOpen(m.id)}>+ {t("details")}</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {result.length > 0 && (
        <div className="mt-4 text-[11px] uppercase tracking-[0.3em] text-zinc-600">
          {t("total runtime")} <span className="text-[#c9a96e]">{fmt(sum(result))}</span>
        </div>
      )}
      {result.filter((m) => m.id === open).map((m) => (
        <MovieCard key={m.id} m={m} t={t} onClose={() => setOpen(null)} />
      ))}
    </Shell>
  );
}
