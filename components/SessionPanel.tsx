"use client";

import type { Session, SessionThemeId } from "@/lib/session";
import type { SessionTimer } from "@/lib/useSessionTimer";

const TOTAL = 30 * 60_000;
/** 30分の進行の目安 */
const PHASES = [
  { until: 3, label: "導入", hint: "（〜3分）チャートを見せて「生まれた時の星の配置」を紹介" },
  { until: 23, label: "テーマの話", hint: "（〜23分）キーワードを見せながら問いかけ → お客様の言葉を聞く" },
  { until: 30, label: "まとめ", hint: "（〜30分）「この先の目安」を1〜2個に絞って伝える" },
];

const mmss = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** カウンセラーだけが見るセッション用の画面 */
export default function SessionPanel({ session, theme, onTheme, onShowClient, timer }: {
  session: Session;
  theme: SessionThemeId;
  onTheme: (t: SessionThemeId) => void;
  onShowClient: () => void;
  timer: SessionTimer;
}) {
  const t = session.themes.find((x) => x.id === theme)!;
  const min = timer.elapsed / 60_000;
  const phase = PHASES.find((p) => min < p.until) ?? PHASES[PHASES.length - 1];
  const over = timer.elapsed > TOTAL;

  return (
    <section className="no-print space-y-4 rounded-2xl bg-white p-4 shadow sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">セッション用メモ <span className="text-sm font-normal text-slate-500">（カウンセラー用）</span></h2>
        <button type="button" onClick={onShowClient}
          className="rounded-lg bg-slate-800 px-4 py-2 font-bold text-white hover:bg-slate-700">
          📱 お客様画面を表示
        </button>
      </div>

      {/* タイマー */}
      <div className="rounded-xl bg-slate-50 p-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`font-mono text-2xl font-bold ${over ? "text-red-600" : ""}`}>{mmss(timer.elapsed)}</span>
          <span className="text-sm text-slate-500">/ 30:00</span>
          <div className="flex gap-2">
            {timer.running
              ? <button type="button" onClick={timer.pause} className="rounded border px-3 py-1 text-sm">一時停止</button>
              : <button type="button" onClick={timer.start} className="rounded border border-indigo-600 px-3 py-1 text-sm text-indigo-700">{timer.elapsed ? "再開" : "開始"}</button>}
            <button type="button" onClick={timer.reset} className="rounded border px-3 py-1 text-sm text-slate-500">リセット</button>
          </div>
        </div>
        <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-200">
          <div className={over ? "bg-red-500" : "bg-indigo-500"} style={{ width: `${Math.min(100, (timer.elapsed / TOTAL) * 100)}%` }} />
        </div>
        <div className="mt-1 flex whitespace-nowrap text-[11px] text-slate-500">
          {PHASES.map((p, i) => (
            <span key={p.label} style={{ width: `${((p.until - (PHASES[i - 1]?.until ?? 0)) / 30) * 100}%` }}
              className={phase.label === p.label && timer.elapsed ? "font-bold text-indigo-700" : ""}>
              {p.label}
            </span>
          ))}
        </div>
        {timer.elapsed > 0 && <p className="mt-1 text-sm text-indigo-800">今：{phase.hint}</p>}
      </div>

      {session.notes.length > 0 && (
        <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{session.notes.map((n, i) => <p key={i}>{n}</p>)}</div>
      )}

      {/* テーマ切り替え（お客様画面と連動） */}
      <div className="grid grid-cols-3 gap-2">
        {session.themes.map((x) => (
          <button key={x.id} type="button" onClick={() => onTheme(x.id)}
            className={`rounded-lg px-2 py-2 font-semibold ${x.id === theme ? "bg-indigo-600 text-white" : "bg-indigo-50 text-indigo-800"}`}>
            {x.icon} {x.title}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <p className="rounded-lg bg-indigo-50 p-3 font-semibold text-indigo-900">{t.counselor.lead}</p>

        <div>
          <h3 className="text-sm font-bold text-slate-600">お客様画面に出ているキーワード</h3>
          <ul className="mt-1 space-y-1 text-sm">
            {t.cards.map((c, i) => (
              <li key={i}><b>{c.label}</b>（{c.sign.name}）：{c.keywords.join("・")}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
          <h3 className="font-bold text-emerald-900">問いかけ例</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-emerald-950">
            {t.counselor.questions.map((q) => <li key={q}>{q}</li>)}
          </ul>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
          <h3 className="font-bold text-amber-900">この先の目安（まとめで伝える）</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-amber-950">
            {t.counselor.outlook.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </div>

        {t.counselor.chips && (
          <p className="text-sm"><b>向いている仕事の例：</b>{t.counselor.chips.join("・")}</p>
        )}

        <details className="rounded-lg border p-3">
          <summary className="cursor-pointer font-bold">読み解きの根拠（詳しく）</summary>
          <p className="mt-2 text-xs text-slate-500">使った星：{t.counselor.basis.join("　")}</p>
          <div className="mt-2 space-y-2 text-sm leading-relaxed">
            {t.counselor.points.map((p, i) => (
              <div key={i}><p className="font-semibold text-indigo-900">{p.label}</p><p>{p.text}</p></div>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
