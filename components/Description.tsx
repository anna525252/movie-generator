"use client";

import { useState } from "react";

export default function Description({ text }: { text: string }) {
  const [ru, setRu] = useState("");
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState<"" | "loading" | "error">("");

  async function toggle() {
    if (ru) return setShow(!show);
    setStatus("loading");
    try {
      const res = await fetch(
        "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ru&dt=t&q=" +
          encodeURIComponent(text)
      );
      const data = await res.json();
      setRu(data[0].map((part: string[]) => part[0]).join(""));
      setShow(true);
      setStatus("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="mb-8 sm:mb-10">
      <div className="leading-7 sm:leading-8 text-sm sm:text-base text-zinc-300">{show ? ru : text}</div>
      <button
        type="button"
        onClick={toggle}
        disabled={status === "loading"}
        className="mt-3 text-[10px] tracking-[0.25em] uppercase text-[#c9a96e] border border-[#c9a96e]/30 hover:border-[#c9a96e] px-3 py-1.5 transition disabled:opacity-50"
      >
        {status === "loading" ? "перевожу..." : status === "error" ? "не вышло, еще раз" : show ? "original" : "перевести"}
      </button>
    </div>
  );
}
