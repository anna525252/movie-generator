export function Stars({ rating, size = "text-[14px]" }: { rating: number; size?: string }) {
  const pct = Math.max(0, Math.min(5, rating)) * 20;
  return (
    <span className={`relative inline-block leading-none tracking-[1px] ${size}`}>
      <span className="text-[#3a3226]">★★★★★</span>
      <span className="absolute left-0 top-0 overflow-hidden whitespace-nowrap text-[#d5b178]" style={{ width: `${pct}%` }}>
        ★★★★★
      </span>
    </span>
  );
}

export function Bar({ label, value, max, hint }: { label: string; value: number; max: number; hint?: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.15em]">
      <div className="w-28 sm:w-36 shrink-0 truncate text-zinc-400">{label}</div>
      <div className="flex-1 h-[6px] bg-[#141414]">
        <div className="h-full bg-[#c9a96e]" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
      </div>
      <div className="w-12 text-right text-zinc-500">{hint ?? value}</div>
    </div>
  );
}

export function Poster({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return <img src={src} alt={alt} loading="lazy" className={`object-cover rounded-sm bg-[#111] ${className}`} />;
}