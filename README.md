<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="MathFold V2 數學摺頁，五年級數學練習與逐題解析。圖中每個三角形的底為 5 公分，高為 4 公分。">
</p>

<p align="center">
  <a href="https://kaeshu.github.io/MathFold/"><img src="./assets/readme/live-demo.svg" width="182" height="46" alt="Live Demo · 線上體驗 MathFold"></a>
  <br>
  <sub>免安裝、免金鑰，直接試做 5 題。AI 導師使用預設提示。</sub>
</p>

**MathFold V2 · 數學摺頁** 是一個可自行架設的五年級數學練習網站。學生可以分單元作答、交卷看解析，也能把自己的題目做成練習。遇到看不懂的步驟，可選擇向 AI 導師追問。

*Self-hosted Grade 5 math practice with custom quizzes, worked solutions, and optional AI tutoring. V2 rebuilds the frontend in vanilla JavaScript.*

[快速啟動](#快速啟動) · [試做一題](#試做一題) · [AI 設定](#ai-設定) · [開發](#開發與維護) · [API](docs/API_DOCUMENTATION.md)

<img src="./assets/readme/home.png" width="100%" alt="新版首頁。左側可選綜合訓練、AI 導師和學習報告，右側可切換年級與自訂單元。">

## 快速啟動

準備 **Node.js 20 以上版本**與 npm。下載原始碼後，在含有 `package.json` 的目錄執行以下指令。

```sh
npm ci
npm start
```

開啟 [localhost:3000](http://localhost:3000/)，從「分單元練習」選一張卡片就能開始。按 **A、B、C、D** 作答，按 **Enter** 前往下一題。交卷後可逐題對照自己的答案與解析。

- **不需要 API 金鑰**就能練習、手動匯入題目、檢討答案和查看歷史紀錄。
- 網頁會透過 CDN 載入 Tailwind CSS、字型和 Markdown 解析器 marked。首次使用請保持網路連線。
- 舊入口 [/final.html](http://localhost:3000/final.html) 仍可用。若有設定 `PORT`，請開啟終端顯示的網址。

## 試做一題

**底 5 公分、高 4 公分的三角形，面積為什麼不是 20 平方公分？** 首圖中的兩個三角形可以拼成一個長方形。這道題改編自[內建導師題庫](data/questions.json)的第一題，可以直接匯入。

1. 在首頁的年級選單切到「自訂單元」，按「新增自訂單元」。
2. 複製 [triangle.json](assets/readme/triangle.json) 的全部內容，貼入題目欄後按「儲存單元」。
3. 開啟「三角形的面積」，選 **D** 並按「交卷並看解析」，看看哪一步漏算了。

<details>
<summary><strong>展開答案與實際檢討畫面</strong></summary>

5 × 4 算出的是整個長方形的面積。兩個三角形一樣大，各占一半，所以答案是 **B，10 平方公分**。畫面中紅色是這次的選擇，綠色是正解。

<p align="center">
  <img src="./assets/readme/review.png" width="420" alt="這次選了 D，20 平方公分。系統標出正解 B，10 平方公分，並在下方解釋為什麼要除以二。">
</p>

</details>

<details>
<summary><strong>複製範例，改成自己的題目</strong></summary>

```json
{
  "title": "三角形的面積",
  "questions": [
    {
      "question": "一個三角形的底是 5 公分，高是 4 公分。它的面積是多少？",
      "options": ["9 平方公分", "10 平方公分", "18 平方公分", "20 平方公分"],
      "correct": "B",
      "explanation": "兩個一樣的三角形可以拼成一個平行四邊形。它的面積是 5 × 4 = 20 平方公分，所以一個三角形的面積是 20 ÷ 2 = 10 平方公分。",
      "category": "三角形面積"
    }
  ]
}
```

每題需要題幹、四個非空選項和一個 `A` 至 `D` 的答案代號。`explanation` 是交卷後的解析，`category` 用於分類統計。也可以只貼題目陣列，再在畫面上填寫單元名稱。右鍵點擊自訂單元卡片即可刪除。

</details>

## 練習與回顧

| 模式 | 可以做什麼 |
| --- | --- |
| 分單元練習 | 內建五年級 7 個單元、70 道選擇題。每個單元隨機抽取最多 10 題。 |
| 綜合能力訓練 | 每個單元最多抽 7 題，目前合計 49 題。交卷後可查看分類表現，啟用 AI 後可取得學習建議。 |
| 自訂單元 | 貼上 JSON 建立練習，或請 AI 將原始題目整理成四選一格式。 |
| AI 專屬導師 | 從 5 道內建開放題抽題，輸入解題思路後可連續追問。也能在選擇題解析下提問。 |
| 學習報告 | 從首頁選取歷次測驗，查看正確率並回顧當次作答。 |

**資料保存在目前的瀏覽器。** 自訂單元與測驗紀錄分別使用 localStorage 的 `mathCustomUnitsV1` 和 `mathHistory`。沿用相同瀏覽器設定檔、協定、主機名與連接埠即可讀取。清除網站資料會一併刪除紀錄。導師對話只保留在當次頁面狀態中。

## AI 設定

需要解題、追問、整理題目或綜合分析時，在專案根目錄建立 `.env`，填入自己的金鑰並重新啟動伺服器。請勿提交含金鑰的檔案。

```dotenv
PORT=3000
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
OPENAI_TIMEOUT_MS=60000
OPENAI_MAX_RETRIES=2
```

金鑰讀取順序為 `OPENAI_API_KEY` → `GROK_API_KEY` → `DEEPSEEK_API_KEY`。使用其他 OpenAI 相容服務時，請同時調整 `OPENAI_BASE_URL` 和 `OPENAI_MODEL`。只換金鑰不會切換服務位址。

未設定金鑰時，`/api/ai/*` 回傳 HTTP 503，題目清單 `/api/questions/ai` 仍可讀取。啟用 AI 後，相關題目、對話或作答資料會送到指定服務。`GET /api/ai/config` 會實際呼叫模型，可能產生費用。

## 開發與維護

**V2 是一次前端重構。** 首頁、測驗、檢討、導師與報告共用同一個 HTML 入口。原生 JavaScript 按功能分檔，修改前端無需建置。Express 透過同源的 `/api` 提供題庫與 AI 服務，僅從 `public/` 提供靜態檔案。

```sh
npm test
npm run dev
```

`npm test` 以 Node.js 內建測試工具檢查主頁、靜態檔案範圍、新舊網址、抽題與 AI 路由。測試使用本機模擬服務，不讀取 `.env` 或呼叫外部模型。`npm run dev` 使用 nodemon 自動重啟伺服器。

<details>
<summary><strong>前端檔案與載入順序</strong></summary>

[public/final.html](public/final.html) 定義畫面、按鈕與腳本順序，[public/css/app.css](public/css/app.css) 管理背景、捲軸與轉場。HTML 事件處理器使用共用函式，請保留腳本載入順序。

| 檔案 | 職責 |
| --- | --- |
| [theme.js](public/js/theme.js) | Tailwind 色票、字型、圓角、陰影 |
| [core.js](public/js/core.js) | API 位址、官方單元名稱、共用狀態、切頁、提示及工具函式 |
| [custom-units.js](public/js/custom-units.js) | 匯入與驗證 JSON、AI 整理、儲存及刪除自訂單元 |
| [home.js](public/js/home.js) | 選年級、抓取單元、建立官方和自訂卡片 |
| [quiz.js](public/js/quiz.js) | 單元與綜合練習、作答、跳題、交卷和逐題解析 |
| [tutor.js](public/js/tutor.js) | AI 導師出題、對話、追問及檢討時提問 |
| [report.js](public/js/report.js) | 計算分數、分類統計、AI 建議、歷史紀錄與回顧 |
| [main.js](public/js/main.js) | 綁定鍵盤、彈窗和選單事件，初始化首頁 |

先載入 Tailwind 和 `theme.js`，其餘腳本使用 `defer`。`core.js` 先於各功能檔，`main.js` 最後執行。

</details>

<details>
<summary><strong>後端、題庫與專案檔案</strong></summary>

| 路徑 | 職責 |
| --- | --- |
| [server.js](server.js) | 啟動 HTTP 服務，列出連接埠與 AI 設定狀態 |
| [src/config.js](src/config.js) | 讀取根目錄的 `.env`，集中設定模型、逾時、重試次數 |
| [src/app.js](src/app.js) | 組合 Express 中介層、路由、靜態目錄與舊網址對照 |
| [src/routes/questions.js](src/routes/questions.js) | 讀取題庫、按單元抽題、提供 AI 練習題 |
| [src/routes/ai.js](src/routes/ai.js) | 呼叫 OpenAI 相容服務，處理解題、分析、題目整理和連線測試 |
| [src/custom-unit.js](src/custom-unit.js) | 從模型回覆抽出 JSON，驗證題目、四個選項與正解 |
| [data/questions.json](data/questions.json) | 官方題庫。`units` 放選擇題，`aiMode` 放導師題目 |
| [archive/extracted_js.js](archive/extracted_js.js) | 保留舊版抽出的腳本，正式頁面未載入 |
| [docs/](docs/) | [API 規格](docs/API_DOCUMENTATION.md) 與[早期變更紀錄](docs/changes.md) |
| [tests/app.test.js](tests/app.test.js) | 檢查頁面、靜態資源、題庫與模擬 AI 服務 |
| `package.json`、`package-lock.json` | npm 指令、相依套件及鎖定版本 |
| `CLAUDE.md`、`GEMINI.md` | 留在根目錄供開發工具自動讀取 |

調整抽題量時，修改 `src/routes/questions.js` 的 `CONFIG`，並同步 `core.js` 的 `OFFICIAL_UNIT_QUESTION_COUNT`。新增單元後，依題庫鍵值順序更新 `OFFICIAL_UNIT_TITLES`。題庫原檔、後端、文件、測試與封存程式都在靜態目錄之外。

</details>

<details>
<summary><strong>六個設計原型與舊網址</strong></summary>

[public/examples/](public/examples/) 保留獨立頁面供對照。下列網址使用預設連接埠，兩種網址會讀取同一份原型。修改原型不影響正式介面。

| 原型 | 舊網址 | 新網址 |
| --- | --- | --- |
| 選擇題第一版 | `/example1.html` | [/examples/choice-v1.html](http://localhost:3000/examples/choice-v1.html) |
| AI 導師第一版 | `/example2.html` | [/examples/tutor-v1.html](http://localhost:3000/examples/tutor-v1.html) |
| 選擇題第二版 | `/example3.html` | [/examples/choice-v2.html](http://localhost:3000/examples/choice-v2.html) |
| AI 導師第二版 | `/example4.html` | [/examples/tutor-v2.html](http://localhost:3000/examples/tutor-v2.html) |
| 學習首頁 | `/home.html` | [/examples/home.html](http://localhost:3000/examples/home.html) |
| 學習報告 | `/report.html` | [/examples/report.html](http://localhost:3000/examples/report.html) |

</details>

## 目前限制

- 內建教材目前只開放五年級。部分單元名稱與內容不符，部分題目缺圖、選項重複，另有兩題的正解未使用 A–D 代號。正式評量前請先核對題庫。
- 在最後一題的解析畫面點「查看最終報告」可能重複寫入紀錄。按 Enter 則可能略過綜合測驗的 AI 分析。歷史筆數不宜直接當成練習次數。
- 目前以本機使用為主。AI 路由沒有使用者驗證或配額控制，公開部署前請先限制存取。

[查看完整 API 規格](docs/API_DOCUMENTATION.md) · [閱讀早期變更紀錄](docs/changes.md) · [查看整合測試](tests/app.test.js)
