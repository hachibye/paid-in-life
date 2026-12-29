# paid-in-life｜人生時間收據

> 如果時間是一種貨幣，你今年都花在哪裡？

填幾個數字，印出一張人生的收據。

**直接玩：<https://paid-in-life.pages.dev/>**

![三種樣式的時間收據](public/og.png)

免費、免登入、沒有廣告。支援繁體中文、日本語、English、한국어。

## 可以做什麼

- **四種主題**：人生、打工人、戀愛、快樂，各有一組預設項目，也可以自己寫，最多 10 筆
- **九種收據樣式**：便利商店、打字機、電影票、登機證、年度結算、精品帳單、藥袋、唱片、借書卡
- **拖曳排序**：滑鼠、觸控、鍵盤上下鍵都可以
- **兩種圖片尺寸**：貼文 1080 × 1350、限時動態 1080 × 1920
- **超支會被吐槽**：一天只有 24 小時，花了 32 小時，收據照印，但會用紅字告訴你

## 你的資料

填的內容只暫存在目前的瀏覽器分頁，關掉就沒了。圖片也是在你的裝置上畫的，不會上傳。

網站沒有後端、資料庫、AI、Cookie 或追蹤，頁面的安全政策（CSP）也禁止程式對外連線。

## 怎麼算的

| 項目 | 算法 |
|---|---|
| 工作日 | 週一到週五，不扣國定假日 |
| 合計 | 每行先四捨五入到 0.1 小時，再相加 |
| 找零 | 這段期間的總時數 − 合計，負數就是超支 |
| 紅字超支 | 平日或假日任一種，一天加起來超過 24 小時 |
| 一輩子 | 以 80 年計算 |

同時做兩件事會各算一次，所以合計有可能超過一整年。

## 在自己的電腦上執行

純 HTML、CSS、JavaScript，不用安裝套件，也沒有建置步驟。

```bash
git clone https://github.com/hachibye/paid-in-life.git
cd paid-in-life
python3 -m http.server 8080 -d public   # 開啟 http://localhost:8080
node --test                             # 執行測試，需要 Node.js
```

| 檔案 | 內容 |
|---|---|
| `public/calc.js` | 期間、時數與超支計算 |
| `public/i18n.js` | 四種語言的文案與預設項目 |
| `public/draw.js` | 九種收據樣式，預覽和下載是同一張圖 |
| `public/app.js` | 表單、排序、分享與下載 |
| `public/retry.js` | 網站更新途中載入失敗時，自動重新載入 |
| `tests/` | 計算、文案與「不外連」檢查 |

## 部署

放在 Cloudflare Pages 免費方案，推送到 `main` 就會自動更新，沒有使用 GitHub Actions。Build command 留空，輸出資料夾由 `wrangler.toml` 指定為 `public`。

若要架在自己的網址，請修改 `wrangler.toml` 的 `name`，以及 `public/index.html` 裡的 `canonical`、`og:url` 和 `og:image`。

## English

If time were money, where did yours go this year? Enter a few numbers and print a receipt for your life.

**Try it: <https://paid-in-life.pages.dev/?lang=en>**

Free, no login, no ads, no tracking. Everything stays in your browser tab, and the image is drawn on your own device. Plain HTML, CSS and JavaScript with no dependencies and no build step.
