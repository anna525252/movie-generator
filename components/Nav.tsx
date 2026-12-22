"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/useLang";

// [адрес, по-английски, по-русски]
const MAIN = [
  ["/", "shuffle", "рандом"],
  ["/list", "list", "список"],
  ["/tonight", "tonight", "вечер"],
  ["/watchlist", "watchlist", "позже"],
] as const;

const PLAY = [
  ["/swipe", "swipe", "свайп"],
  ["/duo", "duo", "дуэт"],
  ["/blind", "blind date", "вслепую"],
  ["/double", "double feature", "двойной сеанс"],
  ["/colors", "colors", "цвета"],
  ["/map", "world", "мир"],
] as const;

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { ru } = useLang();
  const inPlay = PLAY.some(([href]) => href === path);
  const color = (active: boolean) => (active ? "text-[#c9a96e]" : "text-zinc-500 hover:text-[#c9a96e] transition");

  return (
    <nav className="sticky top-0 z-40 border-b border-[#1a1a1a] bg-black/90 backdrop-blur">
      <div className="relative mx-auto flex max-w-[1100px] items-center justify-between px-4 text-[10px] uppercase tracking-[0.15em] sm:justify-start sm:gap-8 sm:px-6 sm:tracking-[0.3em]">
        {MAIN.map(([href, en, rus]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} className={`py-4 ${color(path === href)}`}>
            {ru ? rus : en}
          </Link>
        ))}
        <button onClick={() => setOpen(!open)} aria-expanded={open} className={`py-4 uppercase tracking-[inherit] ${color(open || inPlay)}`}>
          {ru ? "игры" : "play"} {open ? "▴" : "▾"}
        </button>

        {open && (
          <>
            <div className="fixed inset-0 h-screen" onClick={() => setOpen(false)} />
            <div className="absolute right-3 top-full grid w-52 border border-[#2a2a2a] bg-[#0a0a0a] sm:right-auto sm:left-[380px]">
              {PLAY.map(([href, en, rus]) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className={`px-5 py-3.5 ${color(path === href)}`}>
                  {ru ? rus : en}
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </nav>
  );
}