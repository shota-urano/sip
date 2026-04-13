# 💧 Sip - 水分摂取リマインダー 仕様書

**バージョン**: 1.0（MVP）
**最終更新**: 2026-04-13

---

## 1. プロダクト概要

### 1.1 コンセプト
「通知で気づかせ、バッジで続けさせる」水分摂取リマインダー。設定は1分、記録は1タップ。アカウント登録不要で、ブラウザを開いた瞬間から使い始められる手軽さを最優先する。

### 1.2 ターゲットユーザー
- デスクワーク中心で水を飲み忘れがちな人
- 健康習慣を手軽に始めたい人
- アプリインストールや会員登録を面倒に感じる層

### 1.3 提供価値
- **気づき**: 一定間隔の通知で飲水を意識化
- **継続**: バッジ・ストリークで習慣化を後押し
- **見える化**: グラフとカレンダーで達成感を提供

---

## 2. 機能要件

### 2.1 コア機能（MVP）

#### リマインダー通知
- 通知間隔を選択可能（30分 / 1時間 / 2時間）
- 通知する時間帯を指定（例: 9:00〜18:00）
- Web Notifications API + Service Worker で実装
- 通知タップで記録画面に遷移
- タブを閉じていても通知が届くようService Worker経由で配信

#### ワンタップ記録
- コップサイズを事前設定（100ml / 200ml / 350ml / 500ml など）
- メイン画面の大きなボタン1タップで記録完了
- 本日の累計と目標を円形リングで表示
- 記録の取り消し（アンドゥ）機能あり

#### ゲーミフィケーション
- **達成バッジ**: 条件達成で獲得（後述のバッジ一覧参照）
- **ストリーク**: 連続達成日数をホーム画面に大きく表示
- **レベル制**: 記録を積むと「水滴レベル」が上昇（雫 → 川 → 湖 → 海）
- **月間ヒートマップ**: 達成日に色が付くカレンダー表示

### 2.2 設定項目
- 1日の目標摂取量（デフォルト: 2000ml）
- コップサイズ（複数登録可）
- 通知間隔
- 通知する時間帯（開始・終了時刻）
- 通知のON/OFF

### 2.3 バッジ一覧（初期リリース分）

| バッジ名 | 獲得条件 | 分類 |
|---|---|---|
| 最初の一滴 | 初めて記録 | 初心者 |
| 目標達成 | 1日の目標を達成 | 日次 |
| 3日坊主を超えて | 3日連続達成 | ストリーク |
| 1週間チャンピオン | 7日連続達成 | ストリーク |
| 月間マスター | 30日連続達成 | ストリーク |
| 早起きの鳥 | 朝9時前に記録 | 時間帯 |
| 夜の守り人 | 夜22時以降に記録 | 時間帯 |
| パーフェクトウィーク | 1週間すべて目標達成 | 達成率 |
| 水の支配者 | 累計100L達成 | 累計 |

---

## 3. 画面構成

| 画面 | パス | 役割 |
|---|---|---|
| ホーム | `/` | 摂取量リング、記録ボタン、ストリーク表示 |
| 履歴 | `/history` | カレンダー、週・月グラフ |
| バッジ | `/badges` | 獲得済み・未獲得バッジ一覧 |
| 設定 | `/settings` | 目標、コップサイズ、通知設定 |

### 3.1 ホーム画面の構成要素
- 本日の摂取量リング（中央に大きく表示）
- 目標との達成率（%）
- ストリーク日数（炎アイコン付き）
- コップサイズ別の記録ボタン群
- アンドゥボタン
- 直近の記録タイムライン（任意）

---

## 4. 技術スタック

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
| ホスティング | Vercel |
| バージョン管理 | GitHub |

---

## 5. プロジェクト構成

```
sip/
├── app/
│   ├── layout.tsx           # 共通レイアウト・メタデータ
│   ├── page.tsx             # ホーム（記録画面）
│   ├── history/page.tsx     # 履歴・グラフ
│   ├── badges/page.tsx      # バッジ一覧
│   └── settings/page.tsx    # 設定
├── components/
│   ├── WaterRing.tsx        # 摂取量リング
│   ├── LogButton.tsx        # 記録ボタン
│   ├── StreakBadge.tsx      # 連続日数表示
│   ├── BadgeCard.tsx        # バッジカード
│   └── Navigation.tsx       # ナビゲーション
├── lib/
│   ├── storage.ts           # LocalStorage操作
│   ├── notifications.ts     # 通知制御
│   ├── badges.ts            # バッジ判定ロジック
│   └── date.ts              # 日付ユーティリティ
├── hooks/
│   ├── useWaterLog.ts       # 記録管理
│   ├── useNotification.ts   # 通知管理
│   └── useBadges.ts         # バッジ管理
├── public/
│   ├── sw.js                # Service Worker
│   └── manifest.json        # PWA設定
├── types/
│   └── index.ts             # 型定義
└── next.config.js
```

---

## 6. データ構造

### 6.1 LocalStorageスキーマ

```typescript
interface AppData {
  settings: Settings;
  records: DailyRecord[];
  badges: string[];       // 獲得済みバッジID
  streak: Streak;
  totalAmount: number;    // 累計摂取量（ml）
}

interface Settings {
  dailyGoal: number;              // 目標量（ml）
  cupSizes: number[];             // コップサイズ（ml）
  notificationInterval: number;   // 間隔（分）
  activeHours: {
    start: number;                // 開始時刻（0-23）
    end: number;                  // 終了時刻（0-23）
  };
  notificationEnabled: boolean;
}

interface DailyRecord {
  date: string;                   // "YYYY-MM-DD"
  amount: number;                 // 合計摂取量（ml）
  logs: LogEntry[];
}

interface LogEntry {
  timestamp: number;              // Unix time
  amount: number;                 // 記録量（ml）
}

interface Streak {
  current: number;                // 現在の連続日数
  longest: number;                // 最長連続日数
  lastDate: string;               // 最終達成日
}
```

### 6.2 LocalStorageキー
- `sip_app_data`: 上記 `AppData` 全体を保存

---

## 7. 技術的な考慮事項

### 7.1 Next.js App Router対応
- LocalStorageや通知APIを扱うコンポーネントは `"use client"` を明示
- ホーム画面はほぼクライアントコンポーネントになる想定
- サーバーコンポーネントは静的な要素（ヘッダー、フッター等）のみ

### 7.2 Hydration対策
- LocalStorageは初期レンダリング時に参照できない
- `useEffect` 内で読み込み、読み込み完了までスケルトンUIを表示
- SSRとクライアントでの表示差分を防ぐ

### 7.3 Service Worker
- `public/sw.js` に配置し、クライアント側で登録
- バックグラウンド通知の配信を担当
- next-pwaプラグインで自動生成も検討可

### 7.4 PWA化
- ホーム画面に追加でネイティブアプリ風の体験
- オフラインでも記録可能
- iOS Safari 16.4以降はPush API対応
- `manifest.json` でアイコン、テーマカラー、表示モードを設定

### 7.5 通知権限の扱い
- 初回アクセス時は通知権限を要求せず、ユーザーが「通知ON」を選択したタイミングで要求
- 拒否された場合は設定画面で再要求方法をガイド

---

## 8. 非機能要件

### 8.1 パフォーマンス
- First Contentful Paint: 1.5秒以内
- Lighthouse Performance スコア: 90以上

### 8.2 対応ブラウザ
- Chrome / Edge: 最新2バージョン
- Safari: 16.4以降（Push API対応のため）
- Firefox: 最新2バージョン

### 8.3 レスポンシブ対応
- モバイルファースト設計
- 375px〜1920pxに対応
- タッチ操作を前提とした大きめのタップ領域

### 8.4 アクセシビリティ
- WCAG 2.1 Level AA に準拠する方向性
- キーボード操作対応
- スクリーンリーダー向けのaria属性

---

## 9. 開発ステップ

| ステップ | 内容 | 所要時間 |
|---|---|---|
| 1 | `create-next-app` でプロジェクト初期化 + shadcn/ui導入 | 0.5日 |
| 2 | 記録UI + LocalStorage（`useWaterLog` フック） | 0.5日 |
| 3 | Service Worker + 通知機能の実装 | 1日 |
| 4 | バッジ・ストリークのロジック実装 | 1日 |
| 5 | 履歴グラフ画面（Recharts） | 0.5日 |
| 6 | 設定画面・PWA化・デザイン調整 | 1日 |
| 7 | Vercelデプロイ・動作確認 | 0.5日 |

**合計目安: 5日程度**

---

## 10. デプロイ

### 10.1 Vercel設定
1. GitHubリポジトリを作成し、コードをプッシュ
2. Vercelで「Import Project」からリポジトリを連携
3. ビルド設定は自動検出（Next.jsは設定不要）
4. デプロイ後、`*.vercel.app` のURLが発行される
5. 独自ドメイン設定はダッシュボードから可能

### 10.2 環境変数
- MVPでは特に不要（すべてクライアント完結）
- 将来的にアナリティクスやバックエンドを追加する際に設定

---

## 11. 将来の拡張案（v2以降）

- アカウント登録＆データ同期（Supabase / Firebase）
- 体重・気温に応じた目標量の自動調整
- 飲み物の種類（水・お茶・コーヒー）を分けて記録
- Apple Health / Google Fit 連携
- フレンド機能・ランキング
- 有料プランでバッジ追加・テーマ変更

---

## 12. 注意事項・リスク

- **通知の制限**: ブラウザによってはバックグラウンド通知に制約あり。特にiOS SafariはPWA化必須
- **LocalStorage上限**: 5MB程度のため、長期間利用を見据えるとIndexedDBへの移行も検討
- **データ消失リスク**: ブラウザのキャッシュクリアでデータが消える。将来的なエクスポート機能を検討
- **押し間違い対策**: アンドゥ機能は必須。記録直後に取り消せる導線を確保
