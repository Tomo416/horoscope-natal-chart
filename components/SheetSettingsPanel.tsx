"use client";

import { useEffect, useState } from "react";
import { loadSettings, saveSettings, type SheetSettings } from "@/components/BlueprintSheet";

/** ブループリント・シートに載せるサロン名・カウンセラー名の設定（この端末のブラウザに保存） */
export default function SheetSettingsPanel() {
  const [s, setS] = useState<SheetSettings>({ salon: "", counselor: "" });
  useEffect(() => { setS(loadSettings()); }, []);
  const update = (patch: Partial<SheetSettings>) => {
    const next = { ...s, ...patch };
    setS(next);
    saveSettings(next);
  };
  const field = "mt-1 w-full rounded border border-slate-300 px-3 py-2";
  return (
    <details className="no-print rounded-2xl bg-white p-4 text-sm shadow">
      <summary className="cursor-pointer font-semibold">ブループリント・シートの設定（サロン名・カウンセラー名）</summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label>サロン名
          <input value={s.salon} onChange={(e) => update({ salon: e.target.value })} className={field} />
        </label>
        <label>カウンセラー名
          <input value={s.counselor} onChange={(e) => update({ counselor: e.target.value })} className={field} />
        </label>
      </div>
      <p className="mt-2 text-xs text-slate-500">この端末のブラウザに保存され、次回からも自動で入ります。</p>
    </details>
  );
}
