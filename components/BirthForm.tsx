"use client";

import { useEffect, useRef, useState } from "react";
import { PREFECTURES, TOKYO } from "@/data/prefectures";
import { MUNICIPALITIES } from "@/data/municipalities";
import type { BirthInput } from "@/lib/types";

/** 和暦 → 西暦。開始日（改元日）と最終年を持つ */
const ERAS = [
  { key: "西暦", offset: 0, start: "1900-01-01", end: "2100-12-31" },
  { key: "令和", offset: 2018, start: "2019-05-01", end: "2100-12-31" },
  { key: "平成", offset: 1988, start: "1989-01-08", end: "2019-04-30" },
  { key: "昭和", offset: 1925, start: "1926-12-25", end: "1989-01-07" },
  { key: "大正", offset: 1911, start: "1912-07-30", end: "1926-12-24" },
  { key: "明治", offset: 1867, start: "1900-01-01", end: "1912-07-29" },
] as const;
type EraKey = (typeof ERAS)[number]["key"];

const pad = (n: number) => String(n).padStart(2, "0");
const toHalf = (s: string) => s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));

/**
 * 入力内容の一時保存（ページを行き来しても消えないように）
 * sessionStorage はブラウザのタブを閉じると自動で消えるため、お客様の情報が残り続けない。
 */
const STORE_KEY = "birth-form";
interface Saved {
  era: EraKey; year: string; month: string; day: string; time: string;
  timeUnknown: boolean; prefCode: number; muniCode: string; submitted: boolean;
}
function loadSaved(): Saved | null {
  try { return JSON.parse(sessionStorage.getItem(STORE_KEY) ?? "null"); } catch { return null; }
}
function save(v: Saved | null) {
  try { v ? sessionStorage.setItem(STORE_KEY, JSON.stringify(v)) : sessionStorage.removeItem(STORE_KEY); } catch { /* 保存できない環境では無視 */ }
}

/** 西暦年 → 「昭和23年」のような表記（確認表示用） */
function warekiLabel(iso: string) {
  const era = ERAS.slice(1).find((e) => iso >= e.start && iso <= e.end);
  if (!era) return "";
  const n = Number(iso.slice(0, 4)) - era.offset;
  return `${era.key}${n === 1 ? "元" : n}年`;
}

export default function BirthForm({ onSubmit, onClear, loading }: { onSubmit: (v: BirthInput) => void; onClear?: () => void; loading: boolean }) {
  const [era, setEra] = useState<EraKey>("西暦");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [prefCode, setPrefCode] = useState(TOKYO.code);
  const [muniCode, setMuniCode] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [restored, setRestored] = useState(false);
  const autoRun = useRef(false);

  // ページを開いたとき、前のページで入力した内容を復元
  useEffect(() => {
    const v = loadSaved();
    if (v) {
      setEra(v.era); setYear(v.year); setMonth(v.month); setDay(v.day); setTime(v.time);
      setTimeUnknown(v.timeUnknown); setPrefCode(v.prefCode); setMuniCode(v.muniCode); setSubmitted(v.submitted);
      autoRun.current = v.submitted; // 結果を出していた場合は自動で再計算
    }
    setRestored(true);
  }, []);

  // 入力のたびに保存
  useEffect(() => {
    if (restored) save({ era, year, month, day, time, timeUnknown, prefCode, muniCode, submitted });
  }, [restored, era, year, month, day, time, timeUnknown, prefCode, muniCode, submitted]);

  // 入力値 → ISO日付（不正なら理由を返す）
  const resolveDate = (): { iso?: string; error?: string } => {
    const ys = toHalf(year).trim();
    const y = ys === "元" ? 1 : Number(ys), m = Number(month), d = Number(day);
    if (!year || !m || !d) return {};
    if (!Number.isInteger(y) || y < 1) return { error: "年は数字（または「元」）で入力してください" };
    const e = ERAS.find((x) => x.key === era)!;
    const gy = y + e.offset;
    const dt = new Date(Date.UTC(gy, m - 1, d));
    if (dt.getUTCMonth() !== m - 1) return { error: `${m}月${d}日は存在しない日付です` };
    const iso = `${gy}-${pad(m)}-${pad(d)}`;
    if (iso < e.start || iso > e.end) return { error: `${era}${y === 1 ? "元" : y}年${m}月${d}日は${era}の期間外です（${e.start.replace(/-/g, "/")}〜${e.end.replace(/-/g, "/")}）` };
    if (iso < "1900-01-01" || iso > "2100-12-31") return { error: "1900〜2100年の範囲で入力してください" };
    return { iso };
  };
  const { iso, error } = resolveDate();

  const run = () => {
    if (!iso) return;
    setSubmitted(true);
    const t = toHalf(time).replace(/[^0-9:]/g, "");
    const hm = /^\d{1,2}:\d{2}$/.test(t) ? t : /^\d{3,4}$/.test(t) ? `${t.slice(0, -2)}:${t.slice(-2)}` : "";
    const unknown = timeUnknown || !hm;
    const pref = PREFECTURES.find((p) => p.code === prefCode) ?? TOKYO;
    const muni = (MUNICIPALITIES[pref.code] ?? []).find((m) => m.code === muniCode);
    onSubmit({
      date: iso,
      time: unknown ? null : hm.padStart(5, "0"),
      timeUnknown: unknown,
      lat: muni ? muni.lat : pref.lat,
      lon: muni ? muni.lon : pref.lon,
      tzone: 9,
      placeName: muni ? `${pref.name}${muni.name}` : `${pref.name}（${pref.city}）`,
    });
  };
  const submit = (e: React.FormEvent) => { e.preventDefault(); run(); };

  // 復元後、前のページで結果を出していたら同じ内容で自動表示
  useEffect(() => {
    if (restored && autoRun.current) { autoRun.current = false; run(); }
  });

  const clear = () => {
    setEra("西暦"); setYear(""); setMonth(""); setDay(""); setTime("");
    setTimeUnknown(false); setPrefCode(TOKYO.code); setMuniCode(""); setSubmitted(false);
    save(null);
    onClear?.();
  };

  const field = "rounded border border-slate-300 px-3 py-2";

  return (
    <form onSubmit={submit} className="no-print space-y-4 rounded-2xl bg-white p-6 shadow">
      <div>
        <span className="font-semibold">生年月日 <span className="text-red-500">*</span></span>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <select value={era} onChange={(e) => setEra(e.target.value as EraKey)} className={field} aria-label="年号">
            {ERAS.map((x) => <option key={x.key}>{x.key}</option>)}
          </select>
          <input inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)}
            placeholder={era === "西暦" ? "1975" : "50 / 元"} className={`${field} w-24`} aria-label="年" />年
          <select value={month} onChange={(e) => setMonth(e.target.value)} className={field} aria-label="月">
            <option value="">--</option>
            {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>月
          <select value={day} onChange={(e) => setDay(e.target.value)} className={field} aria-label="日">
            <option value="">--</option>
            {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>日
        </div>
        {iso && <p className="mt-1 text-sm text-slate-600">→ {iso.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1年$2月$3日")}（{warekiLabel(iso)}）</p>}
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>

      <div>
        <span className="font-semibold">出生時間（任意）</span>
        <input value={time} disabled={timeUnknown} onChange={(e) => setTime(e.target.value)}
          inputMode="numeric" placeholder="例：8:30 または 0830（24時間表記）"
          className={`mt-1 w-full ${field} disabled:bg-slate-100 disabled:text-slate-400`} />
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={timeUnknown} onChange={(e) => setTimeUnknown(e.target.checked)} />
          時間がわからない（空欄のままでも「不明」として扱います）
        </label>
        {(timeUnknown || !time) && (
          <p className="mt-1 text-xs text-slate-500">
            正午（12:00）で計算します。時間で変わる「アセンダント」と「ハウス」は表示しません（出生地は選んでも結果は変わりません）。
          </p>
        )}
      </div>

      <label className="block">
        <span className="font-semibold">出生地</span>
        <select value={prefCode}
          onChange={(e) => { setPrefCode(Number(e.target.value)); setMuniCode(""); }}
          className={`mt-1 w-full ${field} disabled:bg-slate-100`}>
          {PREFECTURES.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
        </select>
      </label>

      <label className="block">
        <span className="font-semibold">市区町村（任意）</span>
        <select value={muniCode}
          onChange={(e) => setMuniCode(e.target.value)}
          className={`mt-1 w-full ${field} disabled:bg-slate-100`}>
          <option value="">選ばない（{(PREFECTURES.find((p) => p.code === prefCode) ?? TOKYO).city}で計算）</option>
          {(MUNICIPALITIES[prefCode] ?? []).map((m) => <option key={m.code} value={m.code}>{m.name}</option>)}
        </select>
        <span className="mt-1 block text-xs text-slate-500">出生時間がわかる場合、生まれた市区町村を選ぶとアセンダントとハウスがより正確になります。</span>
      </label>

      <div className="flex gap-2">
        <button type="submit" disabled={loading || !iso}
          className="flex-1 rounded-lg bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-50">
          {loading ? "計算中…" : "ホロスコープを作成する"}
        </button>
        <button type="button" onClick={clear}
          className="rounded-lg border border-slate-300 px-4 text-sm text-slate-600 hover:bg-slate-50">
          入力をクリア
        </button>
      </div>
    </form>
  );
}
