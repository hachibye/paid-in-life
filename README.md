# paid-in-life

**Time Receipt｜人生時間收據** — <https://paid-in-life.pages.dev/>

如果時間是一種貨幣，你今年都花在哪裡？填幾個數字，印一張收據圖片。

純靜態網頁：沒有後端、資料庫、AI、外部字型、廣告或追蹤，也沒有安裝套件與建置步驟。輸入內容只暫存在目前的瀏覽器分頁，頁面的安全政策（CSP）禁止對外連線。

## 本機預覽與測試

```bash
python3 -m http.server 8080 -d public   # 開啟 http://localhost:8080
node --test                             # 計算、四語文案與「不外連」檢查
```

## 部署到 Cloudflare Pages（免費，不用 GitHub Actions）

Cloudflare Dashboard → Workers & Pages → 建立 Pages 專案，連接 Git 儲存庫或直接上傳 `public` 資料夾。

- Framework preset：None
- Build command：留空
- Build output directory：`public`（`wrangler.toml` 已指定，以檔案為準）

專案名稱要填 `paid-in-life`，網址才會是 `paid-in-life.pages.dev`。若改用其他網址，請同步修改 `public/index.html` 裡的 `canonical`、`og:url` 與 `og:image`。

## 檔案

| 檔案 | 內容 |
|---|---|
| `public/calc.js` | 期間與時數計算 |
| `public/i18n.js` | 繁中、日、英、韓文案與預設項目 |
| `public/draw.js` | 九種收據樣式，預覽與下載是同一張圖 |
| `public/app.js` | 表單、分享與下載 |

計算方式：工作日為週一到週五，不扣國定假日；每行四捨五入到 0.1 小時，合計為各行相加；人生占比以 80 年計。
