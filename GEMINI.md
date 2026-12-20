本文件為 Gemini CLI 提供專案背景與開發規範，確保後續協作的一致性。

## 專案概覽
- **目的**：專為小學五年級學生設計的智能數學學習平台。
- **架構**：全端架構。
  - **前端**：原生 HTML5, CSS3, JavaScript (ES6+), Tailwind CSS (CDN), Font Awesome。
  - **後端**：Node.js + Express.js。
  - **AI 整合**：透過 OpenAI SDK 呼叫相容的 AI 服務。
- **數據存儲**：JSON 檔案系統 (`data/questions.json`)。

## 核心功能
1. **選擇題模式 (Choice Mode)**：
   - 分單元練習（單元 1-7），每單元隨機抽取 10 題。
   - 綜合訓練：從每個單元隨機抽取 7 題進行全方位診斷。
2. **AI 解答模式 (AI Mode)**：
   - 學生輸入思考過程，AI (Grok) 提供詳細步驟與解答。
3. **性能分析報告**：
   - 根據答題數據（正確率、強項、弱項），由 AI 生成專屬學習建議。

## 專案結構

- [README.md](README.md) 說明各目錄、啟動方式及原型網址。[API 文件](docs/API_DOCUMENTATION.md) 列出請求與回應。
- `server.js` 負責啟動，`src/app.js` 組合 Express，`src/config.js` 讀取根目錄的 `.env`。
- `src/routes/questions.js` 讀取題庫，`src/routes/ai.js` 呼叫 AI，`src/custom-unit.js` 驗證模型回傳的自訂單元。
- 正式頁面使用 `public/final.html`、`public/js/` 與 `public/css/`。保留 `main.js` 在最後載入。
- `public/examples/` 只放獨立原型，`archive/` 保存舊腳本。伺服器只提供 `public/` 中的靜態檔案。
- `npm test` 使用本機模擬 AI 服務，無須金鑰。

## 開發指令
```bash
# 安裝依賴
npm install

# 開發模式 (使用 nodemon 自動重啟)
npm run dev

# 啟動生產伺服器
npm start
```
- **訪問地址**：`http://localhost:3000/final.html`

## API 端點摘要
- `GET /api/questions`：獲取綜合訓練題目。
- `GET /api/questions/units/:unitId`：獲取特定單元題目。
- `GET /api/questions/ai`：獲取 AI 模式題目清單。
- `POST /api/ai/analyze-performance`：生成學習建議。
- `POST /api/ai/solve-question`：AI 解題。

- `POST /api/ai/format-custom-unit` 整理自訂單元。
- `GET /api/ai/config` 實際測試模型連線。

- **AI 模型**：透過 `.env` 的 `OPENAI_BASE_URL` 和 `OPENAI_MODEL` 設定。
- **數據修改**：若要增加題目，請編輯 `data/questions.json`，新增單元時也要同步 `public/js/core.js` 的單元名稱。

## 未來擴展
- [ ] 完整驗證全端功能連結。
- [ ] 考慮將 JSON 數據庫遷移至 MongoDB 等正式資料庫（視需求而定）。
- [ ] 增加更多單元或不同年級的題目。
