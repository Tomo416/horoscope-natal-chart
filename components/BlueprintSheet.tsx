"use client";

import { useEffect, useState } from "react";
import HoroscopeChart from "@/components/HoroscopeChart";
import ChartSummary from "@/components/ChartSummary";
import { buildReport } from "@/lib/report";
import type { ChartData } from "@/lib/types";

/**
 * お客様に見せる・お渡しするための「ブループリント・シート」
 * カウンセリングで使う、生まれ持った傾向の目安資料。
 * 操作用の要素は印刷されず、画面上でもお客様向けの体裁で表示する。
 */

export interface SheetSettings { salon: string; counselor: string }
const KEY = "blueprint-sheet-settings";

export function loadSettings(): SheetSettings {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return { salon: v.salon ?? "", counselor: v.counselor ?? "" };
  } catch {
    return { salon: "", counselor: "" };
  }
}
export function saveSettings(s: SheetSettings) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 保存できない環境では無視 */ }
}

/** 鑑定レポートの見出しを、資料向けの落ち着いた表現に置き換える */
const TITLES: [RegExp, string][] = [
  [/太陽星座/, "基本の性質と人生のテーマ（太陽）"],
  [/月星座/, "心が安らぐポイントと素の自分（月）"],
  [/アセンダント/, "人に与える印象と行動のクセ（アセンダント）"],
  [/金星星座/, "大切にしたい楽しみと愛情の表し方（金星）"],
  [/火星星座/, "エネルギーの出し方と仕事の進め方（火星）"],
  [/星のつながり/, "特徴的な星どうしの関係"],
];
const sheetTitle = (t: string) => TITLES.find(([re]) => re.test(t))?.[1] ?? t;

const fmtDate = (iso: string) =>
  iso.replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, m, d) => `${y}年${Number(m)}月${Number(d)}日`);

export default function BlueprintSheet({ chart, onClose }: { chart: ChartData; onClose: () => void }) {
  const [settings, setSettings] = useState<SheetSettings>({ salon: "", counselor: "" });
  const [clientName, setClientName] = useState(chart.input.name ?? "");
  const [notes, setNotes] = useState("");
  const sections = buildReport(chart);

  useEffect(() => { setSettings(loadSettings()); }, []);
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="sheet mx-auto max-w-3xl px-4 py-6">
      {/* 操作バー（印刷されない） */}
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={onClose} className="text-sm text-slate-500 underline">
          ← 入力画面に戻る
        </button>
        <button type="button" onClick={() => window.print()}
          className="rounded-lg bg-slate-800 px-5 py-2 text-sm font-bold text-white hover:bg-slate-700">
          🖨 印刷・PDF保存
        </button>
      </div>

      <div className="sheet-paper space-y-6 bg-white p-6 shadow-sm sm:p-10">
        {/* ヘッダー */}
        <header className="border-b-2 border-slate-800 pb-3">
          {settings.salon && <p className="text-xs tracking-widest text-slate-500">{settings.salon}</p>}
          <h1 className="mt-1 font-serif text-2xl font-bold tracking-wide">ブループリント・シート</h1>
          <p className="mt-2 flex items-baseline gap-1 text-lg">
            <input value={clientName} onChange={(e) => setClientName(e.target.value)}
              placeholder="お名前（任意）" aria-label="お客様のお名前"
              className="sheet-name w-48 border-b border-slate-400 bg-transparent px-1 focus:outline-none" />
            <span>様</span>
          </p>
          <p className="mt-2 text-sm text-slate-700">
            生年月日：{fmtDate(chart.input.date)}
            　出生時間：{chart.input.time ?? "不明"}
            　出生地：{chart.input.placeName}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            作成日：{new Date().toLocaleDateString("ja-JP")}
            {settings.counselor && <>　カウンセラー：{settings.counselor}</>}
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="font-serif text-lg font-bold">生まれた時の星の配置</h2>
          <HoroscopeChart chart={chart} />
          <ChartSummary chart={chart} />
        </section>

        <section className="page-break space-y-4">
          <h2 className="font-serif text-lg font-bold">生まれ持った傾向の目安</h2>
          <p className="text-sm text-slate-600">
            生まれた日時と場所の星の配置から読み取れる、あなたの持ち味や傾向の目安です。
            「当てはまる」「少し違う」と感じるところも含めて、ご自身を見つめるヒントとしてお役立てください。
          </p>
          {sections.map((s, i) => (
            <div key={i} className="avoid-break">
              <h3 className="border-l-4 border-slate-500 pl-3 font-bold">{sheetTitle(s.title)}</h3>
              {s.paragraphs.map((p, j) => <p key={j} className="mt-1 text-sm leading-relaxed">{p}</p>)}
            </div>
          ))}
        </section>

        <section className="avoid-break">
          <h2 className="font-serif text-lg font-bold">本日のセッションで見えたこと</h2>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={5}
            placeholder="セッションで話した内容や気づきを記入できます（空欄のまま印刷すると手書き用の罫線になります）"
            className="no-print mt-2 w-full rounded border border-slate-300 p-3 text-sm" />
          <div className="print-only mt-2">
            {notes.trim()
              ? <p className="whitespace-pre-wrap text-sm leading-relaxed">{notes}</p>
              : <div className="ruled" aria-hidden />}
          </div>
        </section>

        <footer className="border-t border-slate-200 pt-3 text-[11px] leading-relaxed text-slate-500">
          天体の位置は、生年月日・出生時刻・出生地をもとに天文計算で求めています。
          本シートは生まれ持った傾向の目安であり、将来の出来事を断定するものではありません。
        </footer>
      </div>
    </div>
  );
}
