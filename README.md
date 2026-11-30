# 西洋占星術（解説付きインタラクティブ・ホロスコープ診断）

天体計算は無料のオープンソースライブラリ astronomy-engine（MITライセンス・商用利用可）でブラウザ内計算し、アプリ側は **SVG描画** と **解説辞書による初心者向けレポート** を担当する Next.js アプリです。外部の有料API・AIは一切使わないため、料金はかかりません。

## ディレクトリ構成
```
app/
  layout.tsx / page.tsx / globals.css
components/
  BirthForm.tsx         … 入力フォーム（時間不明チェック・47都道府県）
  HoroscopeChart.tsx    … SVGホロスコープ＋ツールチップ（ホバー／タップ）
  ChartSummary.tsx      … 天体一覧・時間不明時の注意・月星座の両候補
  Report.tsx            … レポート表示
lib/
  types.ts / astroCalc.ts（天体・ハウス計算／時間不明→正午計算、月星座境界判定）/ report.ts（辞書から鑑定レポート生成）/ aspects.ts（アスペクト判定）
data/
  planets.ts / signs.ts / aspects.ts / prefectures.ts / readings.ts … 初心者向けマスターデータ
index.html              … 以前のスタンドアロン版プロトタイプ（未変更）
  .github/workflows/deploy.yml … GitHub Pages への自動デプロイ
```

## セットアップ
```bash
npm install
npm run dev
```
APIキーや環境変数の設定は不要です。

## 年代への対応
- 和暦（明治〜令和、「元年」対応）・西暦どちらでも入力可。改元日をまたぐ不正な日付は入力時にエラー表示
- 日本のサマータイム（1948〜1951年）期間中の出生時刻は自動で1時間補正（`lib/japanDst.ts`、IANA tzdb と照合済み）
- 計算対象は1900〜2100年

## 時間不明時の挙動
- 12:00 で計算し、アセンダント・ハウスを描画／解説から除外
- 同日の 0:00 と 23:59 の月も計算し、月星座が変わる日は両方の候補を補足表示＆レポートでも両方解説

## GitHub Pages へのデプロイ
サーバー不要の静的サイト（`output: "export"`）として書き出し、GitHub Actions で自動公開します。

1. リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にする（初回のみ）
2. `main` に push すると `.github/workflows/deploy.yml` が実行され、
   `https://<ユーザー名>.github.io/horoscope-natal-chart/` に公開されます

## セッションモード（対面30分カウンセリング用）
- 計算後に表示される **セッション用メモ**（カウンセラー用）：恋愛・結婚／仕事・将来／人生 のタブごとに、要点・問いかけ例・この先の目安・根拠を表示。30分タイマー付き（導入3分→テーマ20分→まとめ7分）
- **📱 お客様画面を表示**：最初にホロスコープを表示。星をポイントすると「○座にある△△」「第○ハウスにある△△」の意味、ハウスをポイントするとハウスの意味、星座をポイントすると星座の意味を表示（`data/chartMeanings.ts`・`lib/chartText.ts`）。ほかに文章を出さず、星のアイコンとキーワードだけを大きく表示する「ブループリント・シート」。タブはカウンセラー画面と連動。右上の「⋯」で戻る
- キーワードと問いかけ例は `data/sessionKeywords.ts`、組み立ては `lib/session.ts`
