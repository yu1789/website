# miiillmillmill.com（プロフィール・アプリのプライバシーポリシー・app-ads.txt）

ビルド不要の静的サイトです。フォルダごと公開すれば動きます。

| URL（公開後） | ファイル |
|---|---|
| `/` | `index.html`（プロフィール。アプリの情報は載せない） |
| `/apps/` | `apps/index.html`（アプリ一覧） |
| `/app-ads.txt` | `app-ads.txt`（両アプリ共通。AdMob のパブリッシャー ID が同じため 1 行で足りる） |
| `/timeline-replay/privacy.html`（日本語）・`privacy-en.html` | Timeline Replay のポリシー |
| `/airline-manager/privacy.html`（日本語）・`privacy-en.html`・`privacy-zh.html` | エアライン経営のポリシー |

アプリを追加するときは、`<アプリ名>/privacy.html` を作り、`apps/index.html` にカードを 1 つ足します。
トップページの「旅行記」は、毎週月曜の早朝に GitHub Actions（`.github/workflows/update-notes.yml`）が note の記事一覧から自動で書き換えます。すぐ反映したいときは Actions の画面から手動で実行します。
別の広告ネットワークを追加したら、その指示に従って `app-ads.txt` に行を追加します。

ローカル確認: `python -m http.server 8000` → http://localhost:8000/

---

## ドメインを取得して公開する手順（GitHub Pages の場合）

### 1. ドメインを買う
- レジストラ例: Cloudflare Registrar（原価・更新料が上がらない）、Porkbun、お名前.com など。`.com` で年 1,500〜2,000 円程度。
- 個人なら **WHOIS 情報公開代行（プライバシー保護）** を有効にする（多くは無料・自動）。
- 自動更新をオンにする。期限切れになると Play の掲載ページと app-ads.txt が止まり、広告収益に影響する。

### 2. GitHub にリポジトリを作って公開
1. GitHub で新しい**公開**リポジトリ（例: `website`）を作り、このフォルダの中身を push する。
2. リポジトリの Settings → Pages → Source: 「Deploy from a branch」、Branch: `main` / `/ (root)`。
3. この時点で `https://yu1789.github.io/website/` で見られる（独自ドメイン設定後はドメインに切り替わる）。

### 3. DNS を設定（レジストラ / Cloudflare の DNS 画面）
| 種類 | 名前 | 値 |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153`（〜`8001`・`8002`・`8003` の 4 つ） |
| CNAME | `www` | `yu1789.github.io` |

Cloudflare の DNS を使う場合、最初は「プロキシ」をオフ（灰色の雲）にしておくと、GitHub の HTTPS 証明書発行が通りやすい。

### 4. GitHub 側で独自ドメインを登録
1. アカウントの Settings → Pages → 「Add a domain」でドメインを**検証**（TXT レコードを追加）。乗っ取り防止のため必ず行う。
2. リポジトリの Settings → Pages → Custom domain にドメイン（例: `miiillmillmill.com`）を入力 → 保存すると `CNAME` ファイルがリポジトリに作られる。
3. DNS が反映されたら（数分〜24 時間）「Enforce HTTPS」にチェック。
4. `https://miiillmillmill.com/app-ads.txt` がブラウザで表示されることを確認。

### 5. 連絡先メールを用意（任意だが推奨）
- Cloudflare Email Routing（無料）などで `support@miiillmillmill.com` → 普段の Gmail に転送。
- Play Console の「デベロッパーの連絡先メール」とポリシー内の「お問い合わせ」をこのアドレスに揃える（現在は GitHub Issues へのリンク）。

### 6. Google Play Console / AdMob に登録
1. **両アプリ**のストアの設定 → ストアの連絡先情報 → **ウェブサイト** に `https://miiillmillmill.com` を登録（app-ads.txt はこのドメインのルートから読まれる。ドメインは両アプリで同じにする）。
2. アプリのコンテンツ → プライバシー ポリシー に各アプリの URL を登録:
   - `https://miiillmillmill.com/timeline-replay/privacy.html`
   - `https://miiillmillmill.com/airline-manager/privacy.html`
3. AdMob 管理画面 → アプリ → app-ads.txt で各アプリの状態を確認。クロールに 24 時間〜数日かかる。「承認済み」になれば完了。

### 7. 旧サイトの扱い
`yu1789.github.io` にエアライン経営のポリシーと app-ads.txt が置かれている。Play Console の URL を新ドメインに切り替えて AdMob の確認が済むまでは**消さない**。
