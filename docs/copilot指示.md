# プロジェクト構築指示書：React (SPA) + Redux Toolkit + Vitest 開発環境

以下の要件・技術スタック・ディレクトリ構成に従って、フロントエンド（SPA）プロジェクトの初期ファイル一式を生成してください。

## 1. 開発環境の要件
- **動作環境:** Windows 上の Docker Desktop (WSL2) で開発サーバーおよびユニットテストが快適に動作すること。
- **起動方法:** ルートディレクトリで `docker compose up --build` を実行するだけで開発サーバー（ポート `5173`）が起動すること。
- **ホットリロード:** Windows環境でのファイル変更を確実に検知できるよう、ポーリング監視を有効にすること。
- **バックエンド連携:** 
  - バックエンドAPIはホスト側（Windows PowerShell）の `http://localhost:3000` で直接稼働している前提で通信すること。
  - 将来的にバックエンドを外部サーバーへ移行する際、コードを書き換えずに `.env` ファイルのみで接続先URLを切り替えられるようにすること。

## 2. 技術スタック
- **フレームワーク / ビルド:** React 18+, TypeScript, Vite
- **ステート管理 / API通信:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`), RTK Query
- **ルーティング:** React Router (`react-router-dom`)
- **ユニットテスト:** Vitest, React Testing Library (`@testing-library/react`, `@testing-library/jest-dom`, `jsdom`)
- **インフラ:** Docker, Docker Compose

## 3. ディレクトリ構成
以下の構成で各ファイルを作成してください。

```text
.
├── .gitattributes
├── .gitignore
├── docker-compose.yml
└── frontend/
    ├── Dockerfile
    ├── .env
    ├── .env.example
    ├── .env.production
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── App.test.tsx
        ├── config/
        │   └── env.ts
        ├── store/
        │   ├── index.ts
        │   ├── hooks.ts
        │   ├── counterSlice.ts
        │   ├── counterSlice.test.ts
        │   └── api/
        │       └── baseApi.ts
        └── test/
            └── setup.ts
```

## 4. 各ファイルの詳細仕様

### ルート直下
- **`.gitattributes`**: Windows環境での改行コード自動変換によるLinuxコンテナ内のエラーを防ぐため、`* text=auto eol=lf` を記述すること。
- **`.gitignore`**: `node_modules/`, `dist/`, `.env`, `.env.local`, `coverage/` などの除外設定を含めること。
- **`docker-compose.yml`**:
  - `frontend` サービスを定義し、ポート `5173:5173` を公開すること。
  - `./frontend:/app` をボリュームマウントし、OS間のバイナリ衝突やI/O遅延を防ぐため `/app/node_modules` は匿名ボリュームで分離すること。
  - `env_file` で `./frontend/.env` を読み込むこと。
  - 環境変数 `CHOKIDAR_USEPOLLING=true` を設定すること。
  - 起動コマンドは `npm run dev -- --host` とすること。

### フロントエンド設定ファイル (`frontend/`)
- **`Dockerfile`**: `node:20-alpine` をベースに、作業ディレクトリを `/app` とし、`package.json` をコピーして `npm install` を実行する構成にすること。
- **環境変数ファイル**:
  - `.env` および `.env.example`: `VITE_API_BASE_URL=http://localhost:3000` を定義すること。
  - `.env.production`: 将来の外部サーバー移行用サンプルとして `VITE_API_BASE_URL=https://example.com` を定義すること。
- **`package.json`**:
  - `scripts` に `"dev": "vite"`, `"build": "tsc && vite build"`, `"test": "vitest"`, `"test:run": "vitest run"` を定義すること。
- **`vite.config.ts`**:
  - `server.host: true`、`server.port: 5173`、`server.watch.usePolling: true` を設定すること。
  - `test` ブロックで Vitest の設定（`globals: true`, `environment: 'jsdom'`, `setupFiles: './src/test/setup.ts'`）を統合すること。

### アプリケーション・Redux・テストコード (`frontend/src/`)
- **`config/env.ts`**: `import.meta.env.VITE_API_BASE_URL` を読み込み、未設定時のフォールバック（`'http://localhost:3000'`）を持つ `config` オブジェクトをエクスポートすること。
- **`store/api/baseApi.ts`**: RTK Query の `createApi` と `fetchBaseQuery` を使用し、`baseUrl` に `config.apiBaseUrl` を設定したベースAPIを定義すること（サンプルとして `/health` へのGETリクエストエンドポイントも含めること）。
- **`store/counterSlice.ts` & `counterSlice.test.ts`**: Redux Toolkit の `createSlice` を使ったシンプルなカウンターのステート管理と、その Reducer のユニットテストを実装すること。
- **`store/index.ts` & `store/hooks.ts`**: `counterSlice` と `baseApi` を統合した `configureStore` と、型付きの `useAppDispatch` / `useAppSelector` フックを定義すること。
- **`App.tsx` & `App.test.tsx`**:
  - 現在の接続先APIのベースURL（`config.apiBaseUrl`）の画面表示
  - カウンター（Reduxステート）の操作UI
  - `baseApi` を使ったバックエンド（`http://localhost:3000/health`）への通信テストボタンと結果表示
  - 上記コンポーネントがエラーなくレンダリングされ、カウンターが動作することを確認する `App.test.tsx` を実装すること。

## 5. 出力形式の希望
- 各ファイルのパスを明記した上で、そのままコピー＆ペースト、またはエディタ上で直接ファイル生成できる完全なコードブロックを出力してください（コードの省略や `// 省略` などの記述は一切しないでください）。
- 最後に、Windows PowerShell 上での起動コマンドと、コンテナ内でのユニットテスト実行コマンド（`docker compose exec frontend npm run test`）を簡潔に案内してください。
