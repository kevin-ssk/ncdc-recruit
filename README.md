# 要件

1. サイドバーに全ページを表示することができる。
2. サイドバーで新たにページを作成することができる。
   - メニューの下の「+」ボタンをクリックしてページを追加できる。
3. 「-」ボタンをクリックすることで、ページを削除することができる。
4. メインエリアのページはタイトルと本文で構成されており、それぞれ編集・保存できる。

## 制約
- バリデーションについて
   - **タイトル**: 1文字以上、50文字以下
   - **詳細**: 10文字以上、2000文字以下
- テストについて
   - 有効だと思うテストコードを実装してください
   - テストコードは1つ以上必須です

# 起動方法

## 環境構築

Windowsで開発する場合は、次のツールをインストールしてください。

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
  - Docker Desktopの起動後、Linuxコンテナモードを使用してください。
- Windows Subsystem for Linux 2（WSL2）
- Git for Windows
- PowerShell 5.1以降

Dockerを使用しないローカル実行の場合は、Node.js 20とnpmも必要です。

リポジトリのルートで次のコマンドを実行し、Docker Composeが利用できることを確認できます。

```powershell
docker compose version
```

APIの接続先は`frontend/.env`の`VITE_API_BASE_URL`で設定します。既定値は`http://localhost:3000`です。

## 起動方法

### Windows: Power Shell

リポジトリのルートで次のコマンドを実行します。

```powershell
docker compose up --build
```

起動後はブラウザーで<http://localhost:5173>を開いてください。

コンテナを停止する場合は、起動中のターミナルで`Ctrl+C`を押してください。コンテナを削除する場合は次を実行します。

```powershell
docker compose down
```

Dockerを使用せずに起動する場合は、次のコマンドを実行します。

```powershell
Set-Location .\frontend
npm install
npm run dev
```

### Mac: zsh

**環境がないため割愛**

### Linux: bash

**環境がないため割愛**

## ユニットテストテスト実行方法

### Windows: Power Shell

Docker Composeを使用する場合、リポジトリのルートから次を実行します。

```powershell
docker compose run --rm frontend npm run test:run
```

Dockerを使用せずにローカルで実行する場合は、次を実行します。

```powershell
Set-Location .\frontend
npm install
npm run test:run
```

### Mac: zsh

**環境がないため割愛**

### Linux: bash

**環境がないため割愛**

# 改善点

## GET:/content から空の配列が返った場合

「表示するものはありません」を表示する

## lodash による描画高速化

文字を入力する際、連続して画面の描画が走ってしまうため throttle を作成し、画面の再描画を減らす

## UI の改善

タイトルと本文のEditボタンが区別が付きづらく、課題で細かい指定がなかったためすべてActiveになってしまう
編集中はそれ以外の要素のEditボタンをdisable表示にする
