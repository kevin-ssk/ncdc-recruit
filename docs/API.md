# API リファレンス

Swagger UI: [http://localhost:3000/api](http://localhost:3000/api)

| Method | URL | 詳細 |
| --- | --- | --- |
| GET | `/content` | [コンテンツ一覧の取得](#get-content) |
| POST | `/content` | [コンテンツの作成](#post-content) |
| GET | `/content/{id}` | [コンテンツの取得](#get-contentid) |
| PUT | `/content/{id}` | [コンテンツの更新](#put-contentid) |
| DELETE | `/content/{id}` | [コンテンツの削除](#delete-contentid) |

## [GET] /content

### 内容

登録されているコンテンツの一覧を取得します。

### Request

リクエストボディはありません。

### Response

**200 OK** — `Content` オブジェクトの配列を返します。

```json
[
  {
    "id": 1,
    "title": "Hello Title",
    "body": "Hello Body",
    "createdAt": "2025-04-04T00:00:00.000Z",
    "updatedAt": "2025-04-04T00:00:00.000Z"
  }
]
```

## [POST] /content

### 内容

新しいコンテンツを作成します。

### Request

JSON ボディ（`title` と `body` は必須）:

```json
{
  "title": "Hello Title",
  "body": "Hello Body"
}
```

### Response

**201 Created** — 作成された `Content` オブジェクトを返します。

```json
{
  "id": 1,
  "title": "Hello Title",
  "body": "Hello Body",
  "createdAt": "2025-04-04T00:00:00.000Z",
  "updatedAt": "2025-04-04T00:00:00.000Z"
}
```

## [GET] /content/{id}

### 内容

指定した ID のコンテンツを取得します。

### Request

| 項目 | 場所 | 型 | 必須 | 説明 |
| --- | --- | --- | --- | --- |
| `id` | パス | number | はい | 取得するコンテンツの ID |

リクエストボディはありません。

### Response

**200 OK** — 指定した ID の `Content` オブジェクトを返します。

```json
{
  "id": 1,
  "title": "Hello Title",
  "body": "Hello Body",
  "createdAt": "2025-04-04T00:00:00.000Z",
  "updatedAt": "2025-04-04T00:00:00.000Z"
}
```

## [PUT] /content/{id}

### 内容

指定した ID のコンテンツを更新します。

### Request

| 項目 | 場所 | 型 | 必須 | 説明 |
| --- | --- | --- | --- | --- |
| `id` | パス | number | はい | 更新するコンテンツの ID |

JSON ボディ（`title` と `body` は必須）:

```json
{
  "title": "Update Title",
  "body": "Update Body"
}
```

### Response

**200 OK** — 更新された `Content` オブジェクトを返します。

```json
{
  "id": 1,
  "title": "Update Title",
  "body": "Update Body",
  "createdAt": "2025-04-04T00:00:00.000Z",
  "updatedAt": "2025-04-04T00:00:00.000Z"
}
```

## [DELETE] /content/{id}

### 内容

指定した ID のコンテンツを削除します。

### Request

| 項目 | 場所 | 型 | 必須 | 説明 |
| --- | --- | --- | --- | --- |
| `id` | パス | number | はい | 削除するコンテンツの ID |

リクエストボディはありません。

### Response

**204 No Content** — 削除に成功しました。レスポンスボディはありません。
