# Sip — 水分摂取リマインダー 設計ドキュメント

**作成日**: 2026-04-13  
**ステータス**: 承認済み  
**対象仕様書**: `docs/Sip_仕様書.md`

---

## Context

「Sip」はアカウント登録不要・1タップ記録を優先した水分摂取リマインダーPWAアプリ。Next.js 15 (App Router) + TypeScript + Tailwind CSS + shadcn/ui で構築し、Bun をパッケージマネージャー・ランタイムとして使用。データはLocalStorageに保存（MVP）。

---

## 決定事項（ブレインストーミングで確定）

| 項目 | 決定内容 |
|---|---|
| メインUI | 波紋アニメーション付き水タンク風UI（タンク自体がタップで記録） |
| カラーテーマ | 水色・青系（達成率で色変化） |
| ナビゲーション | ボトムタブバー（アイコン＋ラベル、4タブ） |
| レベル表示 | ストリークと横並びでさりげなく表示 |
| 通知設定 | 間隔・時間帯・曜日別ON/OFF |
| 状態管理 | カスタムフック＋Context（Zustandは使わない） |
| パッケージマネージャー | Bun |

---

## セクション1：アーキテクチャ全体像

### ディレクトリ構成

```
sip/
├── app/
│   ├── layout.tsx              # AppProvider（Context）をラップ
│   ├── page.tsx                # ホーム（水タンクUI + タップ記録）
│   ├── history/page.tsx        # カレンダー + グラフ
│   ├── badges/page.tsx         # バッジ一覧
│   └── settings/page.tsx       # 通知・目標・コップサイズ設定
├── context/
│   └── AppContext.tsx           # water / badges / settings / notification を束ねる
├── hooks/
│   ├── useWaterLog.ts           # 記録CRUD + 累計・達成率計算
│   ├── useBadges.ts             # バッジ判定・解除ロジック
│   ├── useNotification.ts       # 通知スケジュール・曜日制御
│   └── useStreak.ts             # ストリーク・最長連続日数計算
├── lib/
│   ├── storage.ts               # LocalStorage 抽象化（get/set/clear）
│   ├── badges.ts                # バッジ定義 + 判定ルール
│   ├── notifications.ts         # Service Worker 登録 + setInterval制御
│   └── date.ts                  # 日付ユーティリティ（today/isGoalMet 等）
├── components/
│   ├── WaterTank.tsx            # 波紋アニメーション水タンク（タップで記録）
│   ├── StreakBar.tsx            # ストリーク + レベル横並び表示
│   ├── BadgeCard.tsx            # 獲得済み / 未獲得バッジ
│   ├── HeatmapCalendar.tsx      # 月間達成カレンダー
│   ├── WeeklyChart.tsx          # Recharts 週グラフ
│   └── Navigation.tsx           # ボトムタブバー（4タブ）
├── public/
│   ├── sw.js                    # Service Worker
│   └── manifest.json            # PWA設定
├── types/
│   └── index.ts                 # 型定義
└── next.config.js
```

### データフロー

```
ユーザーが水タンクをタップ
    → useWaterLog.addLog(amount)
    → storage.ts でLocalStorageを更新
    → useBadges がバッジ条件を評価（新規獲得あればトースト表示）
    → useStreak がストリークを再計算
    → WaterTank がリアルタイムで水位アニメーション更新
```

---

## セクション2：ホーム画面UI（水タンク）

### レイアウト

```
┌─────────────────────────────┐
│  🔥 12日連続  💧 Lv.3 川    │  ← StreakBar（上部、さりげなく）
│                             │
│   ┌─────────────────┐       │
│   │    ~~~~波紋~~~~  │       │
│   │   ~~~~~~~~~~~~  │       │
│   │  ░░░░░░░░░░░░░  │       │  ← WaterTank（中央・大、タップで記録）
│   │  ░░░░░░░░░░░░░  │       │
│   │ 1400ml / 2000ml │       │
│   │     70%         │       │
│   └─────────────────┘       │
│        タップして記録         │
│                             │
│  [↩ アンドゥ]  最後: 14:32 350ml│
│                             │
├─────────────────────────────┤
│  🏠ホーム  📊履歴  🏅バッジ ⚙設定│
└─────────────────────────────┘
```

### WaterTankコンポーネント仕様

- 水位は達成率（%）に連動してアニメーションで上昇
- 波紋はCSSアニメーション（`@keyframes`）で実装。Canvasは使わない
- タップで記録 → 水位が上昇するアニメーション（0.3秒）
- 色：0〜49%は水色、50〜99%は青、100%は濃い青＋達成エフェクト
- 記録直後にトーストで「+350ml 記録しました」と表示

### アンドゥの挙動

- 最後の1件のみ取り消し可能（複数アンドゥは非対応）
- 記録後5分以内のみ表示（時間経過で非表示）

---

## セクション3：通知システム

### アーキテクチャ

```
useNotification.ts
    ├── 通知権限の取得（ユーザーがONを押したタイミングで要求）
    ├── setInterval でアクティブ時間・曜日チェック
    └── Service Worker (sw.js) へメッセージ送信 → バックグラウンド通知

notifications.ts（lib）
    ├── scheduleNotification()   通知をスケジュール登録
    ├── cancelNotification()     通知キャンセル
    └── isActiveTime()           現在が通知時間帯・曜日かどうか判定
```

### 通知の動作フロー

```
アプリ起動
    → Service Worker 登録
    → 設定から interval / activeHours / activeDays を読み込み
    → setInterval（interval分ごと）をセット
        → isActiveTime() が true のとき SW 経由で通知発火
        → 通知タップ → アプリのホーム画面へ遷移
```

### Settingsの拡張（曜日対応）

```typescript
interface Settings {
  // 既存フィールドに追加
  activeDays: number[];  // [0,1,2,3,4] = 月〜金（0=月, 6=日）
}
```

### 通知権限の取得タイミング

- 設定画面で「通知をONにする」を初めて押したときのみ `Notification.requestPermission()` を呼ぶ
- 拒否された場合は「ブラウザの設定から通知を許可してください」とガイドを表示

### iOS Safariの考慮

- PWA（ホーム画面に追加）状態でないとバックグラウンド通知が届かない
- 初回アクセス時に「ホーム画面に追加すると通知が届きます」のバナーを表示

---

## セクション4：バッジ・ストリーク・レベルシステム

### バッジ判定の仕組み

```typescript
// lib/badges.ts
interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;           // emoji
  evaluate: (data: AppData) => boolean;
}

const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_drop',
    name: '最初の一滴',
    icon: '💧',
    evaluate: (data) => data.records.length >= 1,
  },
  {
    id: 'goal_achieved',
    name: '目標達成',
    icon: '🎯',
    evaluate: (data) => isTodayGoalMet(data),
  },
  // ... 他バッジ
]
```

記録が追加されるたびに `useBadges` が全バッジを評価 → 新規獲得があればトーストでアニメーション表示。

### ストリーク計算ロジック

```
今日の記録を保存するたびに streak を再計算
  → 昨日の DailyRecord が存在 かつ 目標達成 → current + 1
  → 昨日が未達成 or 記録なし        → current = 1（リセット）
  → longest = Math.max(longest, current)
```

アプリ起動時にも「昨日以降更新されていないか」をチェックして自動リセット。

### レベル定義

| レベル | 名前 | 条件（累計摂取量） |
|---|---|---|
| 1 | 💧 雫 | 0ml〜 |
| 2 | 🌊 川 | 10,000ml〜 |
| 3 | 🏞 湖 | 50,000ml〜 |
| 4 | 🌊 海 | 200,000ml〜 |

---

## セクション5：データ・テスト・エラーハンドリング

### LocalStorage抽象化レイヤー

```typescript
// lib/storage.ts
const STORAGE_KEY = 'sip_app_data';

export const storage = {
  get: (): AppData => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultAppData;
  },
  set: (data: AppData): void => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
  clear: (): void => {
    localStorage.removeItem(STORAGE_KEY);
  },
};
```

Hydration対策として、各フックは `useEffect` 内でのみ `storage.get()` を呼び出し、読み込み完了まで `isLoaded: false` でスケルトンUIを表示。

### エラーハンドリング方針

- LocalStorage の読み書き失敗 → `try/catch` でデフォルト値にフォールバック
- 通知権限拒否 → 設定画面でガイド表示（再要求は行わない）
- Service Worker 未対応ブラウザ → 通知機能を無効化し、インアプリのタイマーのみ動作

### テスト方針（MVP）

- `lib/badges.ts` の判定ロジックをユニットテスト（`bun test`）
- `lib/date.ts` のユーティリティをユニットテスト（`bun test`）
- UIは手動確認（Lighthouse でパフォーマンス・PWAスコアを計測）
- E2Eテストはv2以降で検討

---

## 技術スタック（確定版）

| カテゴリ | 採用技術 |
|---|---|
| フレームワーク | Next.js 15（App Router） |
| 言語 | TypeScript |
| スタイリング | Tailwind CSS |
| UIコンポーネント | shadcn/ui |
| グラフ | Recharts |
| アイコン | lucide-react |
| 通知 | Web Notifications API + Service Worker |
| データ保存 | LocalStorage（MVP） |
| PWA化 | next-pwa |
| パッケージマネージャー | Bun |
| ホスティング | Vercel |

---

## 検証方法（end-to-end）

1. `bun run dev` で起動、水タンクをタップして記録が増えることを確認
2. 通知をONにして設定した時間帯・曜日に通知が届くことを確認
3. バッジ獲得トーストがトリガー条件で発火することを確認
4. Lighthouse でPerformance 90以上・PWAスコアを確認
5. iOS Safari（PWA化後）でバックグラウンド通知を確認

---

## 実装ステップ（概要）

| ステップ | 内容 |
|---|---|
| 1 | `bunx create-next-app@latest` でプロジェクト初期化 + shadcn/ui導入 |
| 2 | 型定義（`types/index.ts`）+ `lib/storage.ts` + `lib/date.ts` |
| 3 | `useWaterLog` + `WaterTank`コンポーネント（波紋アニメーション） |
| 4 | `useStreak` + `StreakBar`コンポーネント |
| 5 | `lib/badges.ts` + `useBadges` + バッジトースト |
| 6 | Service Worker + `useNotification`（曜日対応） |
| 7 | 履歴画面（HeatmapCalendar + WeeklyChart） |
| 8 | バッジ画面（BadgeCard一覧） |
| 9 | 設定画面（目標・コップサイズ・通知） |
| 10 | PWA化（manifest.json + next-pwa）+ Vercelデプロイ |
