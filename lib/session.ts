import { PLANETS } from "@/data/planets";
import { signOf, type SignInfo } from "@/data/signs";
import { SIGN_KEYWORDS, QUESTIONS, type SignKeywords } from "@/data/sessionKeywords";
import { buildThemeReport, meanNode, type ThemeSection } from "./themeReport";
import type { ChartData, PlanetKey } from "./types";

/** 30分セッションで扱う3テーマ */
export type SessionThemeId = "love" | "work" | "life";

/** お客様画面に出すカード（星のアイコン＋キーワードだけ） */
export interface ClientCard {
  glyph: string;      // 星の記号など
  color: string;
  label: string;      // 例：「愛し方」
  sign: SignInfo;
  keywords: string[];
}

/** カウンセラーだけが見る話す材料 */
export interface CounselorNotes {
  lead: string;
  basis: string[];
  points: { label: string; text: string }[];
  outlook: string[];   // この先の目安
  questions: string[]; // 問いかけ例
  chips?: string[];    // 向いている仕事の例など
}

export interface SessionTheme {
  id: SessionThemeId;
  title: string;
  icon: string;
  cards: ClientCard[];
  counselor: CounselorNotes;
}

export interface Session {
  notes: string[]; // 時間不明・サマータイムなどの注意
  themes: SessionTheme[];
}

export function buildSession(chart: ChartData): Session {
  const report = buildThemeReport(chart);
  const sec = (id: string) => report.sections.find((s) => s.id === id) as ThemeSection;
  const lon = (k: PlanetKey) => chart.planets.find((p) => p.key === k)!.longitude;
  const timeKnown = report.timeKnown;

  const planetCard = (k: PlanetKey, label: string, field: keyof SignKeywords): ClientCard => {
    const sign = signOf(lon(k));
    return { glyph: PLANETS[k].symbol, color: PLANETS[k].color, label, sign, keywords: SIGN_KEYWORDS[sign.index][field] };
  };
  const pointCard = (glyph: string, label: string, longitude: number, field: keyof SignKeywords): ClientCard => {
    const sign = signOf(longitude);
    return { glyph, color: "#475569", label, sign, keywords: SIGN_KEYWORDS[sign.index][field] };
  };

  const notesOf = (s: ThemeSection, extra: ThemeSection | undefined, keySign: SignInfo, theme: SessionThemeId): CounselorNotes => ({
    lead: s.lead,
    basis: s.basis,
    points: [...s.blocks, ...(extra?.blocks ?? [])],
    outlook: [...s.advice, ...(extra?.advice ?? [])].slice(0, 4),
    questions: QUESTIONS[theme][keySign.element],
    chips: s.chips,
  });

  /* 恋愛・結婚：金星（愛し方）＋ 7ハウス（縁のある相手） */
  const loveCards = [planetCard("venus", "愛し方", "love")];
  if (timeKnown && chart.houses) loveCards.push(pointCard("DSC", "縁のある相手", chart.houses[6], "partner"));
  loveCards.push(planetCard("mars", "恋の動き方", "style"));

  /* 仕事・将来：MC（または太陽）＋ 火星（働き方） */
  const workMain = timeKnown && chart.midheaven !== undefined
    ? pointCard("MC", "仕事で活きる力", chart.midheaven, "work")
    : planetCard("sun", "仕事で活きる力", "work");
  const workCards = [workMain, planetCard("mars", "働き方", "style")];

  /* 人生：太陽（本来の自分）＋ ドラゴンヘッド（向かっていく方向） */
  const lifeCards = [
    planetCard("sun", "本来の自分", "core"),
    pointCard("☊", "向かっていく方向", meanNode(chart.input), "path"),
  ];

  return {
    notes: report.notes,
    themes: [
      { id: "love", title: "恋愛・結婚", icon: "💗", cards: loveCards,
        counselor: notesOf(sec("love"), sec("relation"), loveCards[0].sign, "love") },
      { id: "work", title: "仕事・将来", icon: "💼", cards: workCards,
        counselor: notesOf(sec("work"), sec("money"), workMain.sign, "work") },
      { id: "life", title: "人生", icon: "🌟", cards: lifeCards,
        counselor: notesOf(sec("life"), undefined, lifeCards[0].sign, "life") },
    ],
  };
}
