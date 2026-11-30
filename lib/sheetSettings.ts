/** お客様画面に表示するサロン名・カウンセラー名（この端末のブラウザに保存） */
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
