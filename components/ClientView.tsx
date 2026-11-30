"use client";

import { useEffect, useState } from "react";
import HoroscopeChart from "@/components/HoroscopeChart";
import { loadSettings, type SheetSettings } from "@/lib/sheetSettings";
import type { Session, SessionThemeId } from "@/lib/session";
import type { ChartData } from "@/lib/types";

type Tab = SessionThemeId | "chart";

/**
 * お客様に見せる画面（ブループリント・シート）
 * 文章は出さず、星のアイコンとキーワードだけを大きく表示する。意味はカウンセラーが言葉で伝える。
 */
export default function ClientView({ chart, session, theme, onTheme, onClose }: {
  chart: ChartData;
  session: Session;
  theme: SessionThemeId;
  onTheme: (t: SessionThemeId) => void;
  onClose: () => void;
}) {
  const [settings, setSettings] = useState<SheetSettings>({ salon: "", counselor: "" });
  const [tab, setTab] = useState<Tab>("chart"); // ホロスコープを最初に表示
  useEffect(() => { setSettings(loadSettings()); }, []);

  const select = (t: Tab) => { setTab(t); if (t !== "chart") onTheme(t); };
  const current = session.themes.find((t) => t.id === tab);

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-slate-800">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
        <header className="flex items-start justify-between gap-4">
          <div>
            {settings.salon && <p className="text-xs tracking-[0.3em] text-slate-500">{settings.salon}</p>}
            <h1 className="mt-1 font-serif text-2xl tracking-wide sm:text-3xl">ブループリント・シート</h1>
          </div>
          {/* カウンセラー用画面へ戻る（目立たないボタン） */}
          <button type="button" onClick={onClose} aria-label="カウンセラー画面に戻る"
            className="rounded-full px-3 py-1 text-lg text-slate-300 hover:bg-slate-200 hover:text-slate-500">
            ⋯
          </button>
        </header>

        <nav className="mt-6 grid grid-cols-4 gap-2 text-xs sm:text-base">
          {[{ id: "chart" as Tab, label: "ホロスコープ", icon: "✦" }, ...session.themes.map((t) => ({ id: t.id as Tab, label: t.title, icon: t.icon }))].map((t) => (
            <button key={t.id} type="button" onClick={() => select(t.id)}
              className={`whitespace-nowrap rounded-xl px-1 py-3 font-semibold ${tab === t.id ? "bg-slate-800 text-white shadow" : "bg-white text-slate-600 hover:bg-slate-100"}`}>
              <span className="block text-xl">{t.icon}</span>{t.label}
            </button>
          ))}
        </nav>

        <main className="mt-6">
          {tab === "chart" && (
            <div className="rounded-3xl bg-white p-3 shadow-sm sm:p-6">
              <p className="mb-2 text-center text-sm text-slate-500">星・星座・ハウスに触れると、意味が表示されます</p>
              <HoroscopeChart chart={chart} />
            </div>
          )}

          {current && (
            <div className={`grid gap-4 ${current.cards.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
              {current.cards.map((c, i) => (
                <div key={i} className="flex flex-col items-center rounded-3xl bg-white p-6 text-center shadow-sm">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 text-3xl font-semibold"
                    style={{ borderColor: c.color, color: c.color }}>
                    {c.glyph}
                  </div>
                  <p className="mt-3 text-sm tracking-widest text-slate-500">{c.label}</p>
                  <p className="mt-1 font-serif text-2xl">{c.sign.symbol} {c.sign.name}</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {c.keywords.map((k) => (
                      <span key={k} className="rounded-full bg-[#efe9dd] px-4 py-2 text-lg font-semibold text-slate-700">{k}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        <footer className="mt-10 text-center text-xs text-slate-400">
          生まれた日時と場所の星の配置（天文計算）にもとづく、傾向の目安です
          {settings.counselor && <>　／　{settings.counselor}</>}
        </footer>
      </div>
    </div>
  );
}
