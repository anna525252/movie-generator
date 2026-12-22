import type { Movie } from "@/lib/movies";

export const TITLES_RU: Record<string, string> = {
  trap: "Ловушка для родителей",
  devchata: "Девчата",
  conformist: "Конформист",
};

export const fullTitle = (m: Movie) => (TITLES_RU[m.id] ? `${m.title} / ${TITLES_RU[m.id]}` : m.title);
