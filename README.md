# 中山農場 勤務・配置管理

Next.js + TypeScript + Tailwind CSS + Supabaseで構築した、スマホ優先の勤務・配置管理アプリです。

## 画面URL

- 従業員用：`/staff`（ログイン不要・全従業員の予定を閲覧）
- 管理者用：`/admin`（勤務・休みの登録、編集、削除）
- `/` は自動的に `/staff` へ移動します

従業員画面はカレンダー選択、前日・翌日ボタン、左右スワイプに対応しています。管理画面では本日から2か月先まで登録できます。

## ローカル確認

```bash
npm install
npm run dev
```

環境変数がない場合はデモモードで起動します。変更内容はリロードすると元に戻ります。

## Supabase設定

1. Supabaseでプロジェクトを作成
2. SQL Editorで `supabase/schema.sql` を実行（旧版導入済みの場合も同じSQLを再実行）
3. `.env.example` を `.env.local` にコピーし、Project URLとanon keyを設定

ユーザー作成やSupabase Authの設定は不要です。

## Netlifyへデプロイ

1. リポジトリをNetlifyへ接続
2. Build command：`npm run build`、Publish directory：`.next`
3. Environment variablesへ以下を登録
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Deployを実行

設定は `netlify.toml` に含まれています。

## 管理画面の公開範囲について

ログインを使わない仕様のため、`/admin` のURLを知っている人は予定を変更できます。また、ブラウザから使うanon key自体は公開情報なので、URLを秘密にするだけでは厳密なセキュリティにはなりません。関係者以外からの変更を確実に防ぐ必要が出た場合は、管理画面だけに簡易パスコードまたはSupabase Authを追加してください。
