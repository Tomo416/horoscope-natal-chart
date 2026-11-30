import { PLANETS } from "@/data/planets";
import { SIGNS } from "@/data/signs";
import { READINGS, type SignReading } from "@/data/readings";
import { HOUSE10, HOUSE2, HOUSE7 } from "@/data/themeReadings";
import { HOUSES, PLANET_IN_HOUSE, PLANET_THEME, SIGN_MANNER } from "@/data/chartMeanings";
import type { PlanetKey } from "./types";

/** 個人天体は、より詳しい既存の解説文を使う */
const DETAILED: Partial<Record<PlanetKey, keyof SignReading>> = {
  sun: "sun", moon: "moon", venus: "venus", mars: "mars",
};

/** 「○座にある△△」の意味 */
export function planetInSignText(k: PlanetKey, signIndex: number): string {
  const field = DETAILED[k];
  if (field) return READINGS[signIndex][field];
  return `${PLANET_THEME[k]}が、${SIGN_MANNER[signIndex]}形で表れます。`;
}

/** 「第Nハウスにある△△」の意味（house は 1〜12） */
export function planetInHouseText(k: PlanetKey, house: number): string {
  const specific = house === 10 ? HOUSE10[k] : house === 2 ? HOUSE2[k] : house === 7 ? HOUSE7[k] : undefined;
  const general = `${HOUSES[house - 1].area}の場面で、${PLANET_IN_HOUSE[k]}`;
  return specific ? `${general}${specific}` : general;
}

/** ハウスの始まり（カスプ）の星座による色合い */
export function houseSignText(house: number, signIndex: number): string {
  const s = SIGNS[signIndex];
  return `${s.name}から始まるため、${HOUSES[house - 1].area}では「${s.catchCopy}」の雰囲気が出やすくなります。`;
}

export const planetLabel = (k: PlanetKey) => `${PLANETS[k].symbol} ${PLANETS[k].name}`;
