"use client";

import { useSyncExternalStore } from "react";

const KEY = "home-lang";
const EVENT = "lang-change";

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useLang() {
  const ru = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) === "ru",
    () => false
  );

  function toggleLang() {
    localStorage.setItem(KEY, ru ? "en" : "ru");
    window.dispatchEvent(new Event(EVENT));
  }

  return { ru, toggleLang };
}