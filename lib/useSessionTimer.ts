"use client";

import { useEffect, useState } from "react";

/** 30分セッション用のタイマー（画面を切り替えても止まらないようページ側で保持） */
export function useSessionTimer() {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [carried, setCarried] = useState(0); // 一時停止までの経過ミリ秒
  const [, tick] = useState(0);

  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const elapsed = carried + (startedAt === null ? 0 : Date.now() - startedAt);
  return {
    elapsed,
    running: startedAt !== null,
    start: () => setStartedAt(Date.now()),
    pause: () => { setCarried(elapsed); setStartedAt(null); },
    reset: () => { setCarried(0); setStartedAt(null); },
  };
}
export type SessionTimer = ReturnType<typeof useSessionTimer>;
