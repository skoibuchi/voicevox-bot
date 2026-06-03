# VOICEVOX Chat Bot

VOICEVOXと生成AI（現状OpenAIのみ）を組み合わせた、キャラクターと自然な会話ができるWebアプリケーションです。

## 動作要件

### 必須
- Node.js 16.0以降
- [VOICEVOX](https://voicevox.hiroshiba.jp/) 0.14以降
- OpenAI APIキーまたは互換APIキー
- インターネット接続

### 推奨
- Google Chrome（現状Web Speech API対応環境必須）
- マイク（音声入力を使用する場合）

## セットアップ

### 1. VOICEVOXのインストールと起動

1. [VOICEVOX公式サイト](https://voicevox.hiroshiba.jp/)からダウンロード
2. インストール後、VOICEVOXを起動
3. デフォルトでは `http://localhost:50021` で起動します

### 2. プロジェクトのセットアップ

```bash
# リポジトリをクローン
git clone <repository-url>
cd voicevox-bot

# 依存関係をインストール
npm install

# 環境変数を設定
cp .env.example .env.local
# .env.localを編集してAPIキーを設定
```

### 3. 環境変数の設定

`.env.local`ファイルを作成し、以下を設定：

```env
# OpenAI API設定
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_API_ENDPOINT=https://api.openai.com/v1
OPENAI_MODEL=gpt-3.5-turbo

# VOICEVOX設定
VOICEVOX_ENDPOINT=http://localhost:50021
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:3000` にアクセス

## 使い方

### 基本的な会話

1. **テキスト入力**
   - 入力フィールドにメッセージを入力
   - Enterキーまたは送信ボタンで送信
   - Shift+Enterで改行

2. **音声入力**
   - 🎤ボタンをクリック
   - マイクに向かって話す
   - 自動的に認識結果が送信されます

3. **音声再生**
   - AIの応答が自動的に音声で再生されます
   - 🔊ボタンで再度再生可能

### キャラクターの変更

1. ⚙️設定ボタンをクリック
2. キャラクター選択ドロップダウンから選択
3. 性格設定（システムプロンプト）をカスタマイズ
4. 保存ボタンをクリック

### 設定のカスタマイズ

⚙️設定ボタンから以下を変更できます：

#### OpenAI API設定
- **APIキー**: OpenAI APIキー
- **エンドポイント**: カスタムエンドポイント（GitHub Modelsなど）
- **モデル**: 使用するモデル（gpt-3.5-turbo、gpt-4など）

#### キャラクター設定
- **キャラクター選択**: 使用するキャラクター
- **性格設定**: システムプロンプトでキャラクターの性格や口調を設定

例：
```
あなたは「ずんだもん」です。語尾に「のだ」をつけて話します。
明るく元気な性格で、ユーザーを楽しませることが好きです。
```

#### UI設定
- **自動スクロール**: 新しいメッセージで自動的にスクロール
- **音声自動再生**: AIの応答を自動的に音声で再生

## トラブルシューティング

### VOICEVOXに接続できない

**症状**: 「VOICEVOXが起動していません」というエラー

**解決方法**:
1. VOICEVOXが起動しているか確認
2. エンドポイントが正しいか確認（デフォルト: `http://localhost:50021`）
3. ファイアウォールでブロックされていないか確認

### 音声認識が動作しない

**症状**: 音声入力ボタンが表示されない、または動作しない

**解決方法**:
1. Google Chromeを使用（推奨）
2. HTTPSまたはlocalhostでアクセス
3. マイクの権限を許可
4. ブラウザの設定でマイクが有効になっているか確認

### APIエラーが発生する

**症状**: 「APIキーが無効です」などのエラー

**解決方法**:
1. `.env.local`のAPIキーが正しく設定されているか確認
2. APIキーに十分なクレジットがあるか確認
3. エンドポイントが正しいか確認
4. インターネット接続を確認

## プロジェクト構造

```
voice-bot-nextjs/
├── app/                      # Next.js App Router
│   ├── api/                 # API Routes
│   │   ├── chat/           # OpenAI チャットAPI
│   │   ├── voicevox/       # VOICEVOX 音声合成API
│   │   └── speakers/       # VOICEVOX 話者リストAPI
│   ├── layout.tsx          # ルートレイアウト
│   ├── page.tsx            # メインページ
│   └── globals.css         # グローバルスタイル
├── components/              # Reactコンポーネント
│   ├── chat/               # チャット関連
│   │   ├── ChatContainer.tsx
│   │   ├── ChatInput.tsx
│   │   └── MessageBubble.tsx
│   └── settings/           # 設定関連
│       └── SettingsModal.tsx
├── hooks/                   # カスタムフック
│   ├── useChat.ts          # チャット機能
│   ├── useVoice.ts         # 音声合成
│   └── useSpeechRecognition.ts  # 音声認識
├── lib/                     # ライブラリ
│   └── store.ts            # Zustand状態管理
├── types/                   # TypeScript型定義
│   └── index.ts
├── public/                  # 静的ファイル
├── .env.example            # 環境変数サンプル
├── next.config.js          # Next.js設定
├── tailwind.config.ts      # Tailwind CSS設定
├── tsconfig.json           # TypeScript設定
└── package.json            # 依存関係
```

## 技術スタック

- **フレームワーク**: Next.js 14 (App Router)
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS
- **状態管理**: Zustand
- **API連携**: 
  - OpenAI API（互換エンドポイント対応）
  - VOICEVOX API（ローカルサーバー）
  - Web Speech API（音声認識）

## セキュリティとプライバシー

- **APIキーの保存**: ブラウザのlocalStorageに保存されます
- **データの送信**: OpenAI APIとVOICEVOX APIにのみデータを送信
- **会話履歴**: ブラウザ内にのみ保存され、外部には送信されません
- **推奨事項**: 
  - 共有PCでは使用後にブラウザのデータをクリア
  - APIキーは定期的に更新
  - 機密情報を会話に含めない

## 既知の制限事項

- Web Speech APIはChrome以外のブラウザでサポートが限定的
- 音声認識は日本語のみ対応（設定で変更可能）
- VOICEVOXは別途起動が必要
- 長時間の会話ではトークン数が増加（コスト増）

## ライセンス

MIT License
