# 後端 API 接口文檔

本專案後端基於 Node.js 與 Express 構建，提供題目獲取及 AI 輔助分析解答功能。以下為提供給前端與維運人員的詳細 API 接口與配置說明。

## 基礎資訊與環境配置

- **基礎 URL (Base URL)**: `http://localhost:3000` (或根據實際部署的環境變數 `PORT` 決定)
- **資料格式 (Content-Type)**: `application/json`
- **跨域支援**: 已啟用 CORS
- **AI 模型配置 (定義於 `.env` 檔案)**:
  後端已支援標準的 OpenAI 格式 API，你可以自由替換成任何相容的 LLM 服務（如 OpenAI, Grok, DeepSeek 等）。
  ```env
  PORT=3000
  OPENAI_API_KEY=your_api_key_here
  OPENAI_BASE_URL=https://api.openai.com/v1
  OPENAI_MODEL=gpt-4o-mini
  ```

---

## 1. 取得綜合練習題目 (Comprehensive Training)

獲取所有單元的題目，每個單元會隨機抽選特定數量的題目（由後端 `COMPREHENSIVE_UNIT_COUNT` 控制）。

- **路徑**: `/api/questions`
- **方法**: `GET`
- **請求參數**: 無
- **請求標頭 (Headers)**: 無特別要求
- **成功回應 (200 OK)**:
  ```json
  {
    "units": {
      "unit1": [
        { /* 題目物件 */ },
        { /* 題目物件 */ }
      ],
      "unit2": [ ... ]
    }
  }
  ```
- **錯誤回應 (500 Internal Server Error)**:
  ```json
  {
    "error": "Internal Server Error"
  }
  ```

---

## 2. 取得指定單元練習題目

獲取特定單元的題目，會隨機抽選特定數量的題目（由後端 `UNIT_QUESTION_COUNT` 控制）。

- **路徑**: `/api/questions/units/:unitId`
- **方法**: `GET`
- **路徑參數 (Path Parameters)**:
  - `unitId` (字串, 必填): 單元的唯一識別碼 (例如: `unit1`, `unit2` 等，對應 `questions.json` 中的鍵值)
- **請求參數**: 無
- **成功回應 (200 OK)**:
  ```json
  [
    { /* 題目物件 1 */ },
    { /* 題目物件 2 */ }
  ]
  ```
- **錯誤回應 (404 Not Found)** - 找不到該單元時:
  ```json
  {
    "error": "Unit not found"
  }
  ```
- **錯誤回應 (500 Internal Server Error)**:
  ```json
  {
    "error": "Internal Server Error"
  }
  ```

---

## 3. 取得 AI 模式題目

獲取專門用於 AI 模式的預設題目列表（供前端隨機抽選讓學生練習）。

- **路徑**: `/api/questions/ai`
- **方法**: `GET`
- **請求參數**: 無
- **成功回應 (200 OK)**:
  ```json
  [
    { /* 題目物件 1 */ },
    { /* 題目物件 2 */ }
  ]
  ```
  *(若無資料則回傳空陣列 `[]`)*
- **錯誤回應 (500 Internal Server Error)**:
  ```json
  {
    "error": "Internal Server Error"
  }
  ```

---

## 4. AI 表現分析與學習建議

傳送學生的答題表現數據（包含詳細的錯誤題目資訊），後端將呼叫 AI 模型生成深入的弱點剖析與具體的學習建議。

- **路徑**: `/api/ai/analyze-performance`
- **方法**: `POST`
- **請求標頭 (Headers)**:
  - `Content-Type: application/json`
- **請求主體 (Request Body)**:
  ```json
  {
    "weaknesses": ["分數加減", "幾何圖形"], // 字串陣列，學生正確率低於 80% 的單元
    "strengths": ["整數乘除"],             // 字串陣列，學生正確率達到 80% 以上 的單元
    "totalAccuracy": 75.5,                // 數字，總正確率百分比
    "wrongDetails": [                     // 陣列，詳細的錯誤題目資訊，讓 AI 能精準分析盲點
      {
        "question": "1/2 + 1/3 = ?",
        "userAnswer": "2/5",
        "correct": "5/6",
        "category": "分數加減"
      }
    ]
  }
  ```
- **成功回應 (200 OK)**:
  ```json
  {
    "suggestions": "### 分析報告\n1. **分數加減盲點**：你將分子與分母直接相加了，記得要先通分喔！..." // AI 生成的 Markdown 格式建議
  }
  ```
- **錯誤回應 (500 Internal Server Error)**:
  ```json
  {
    "error": "AI 服务暂时不可用"
  }
  ```

---

## 5. AI 題目解答與步驟說明 (支援多輪對話上下文)

傳送具體的數學題目內容與學生的疑問，並附帶對話歷史，後端將呼叫 AI 模型進行引導式教學與詳細解答。

- **路徑**: `/api/ai/solve-question`
- **方法**: `POST`
- **請求標頭 (Headers)**:
  - `Content-Type: application/json`
- **請求主體 (Request Body)**:
  ```json
  {
    "question": "小明有 5 顆蘋果，給了小華 2 顆，請問小明還剩幾顆？", // 字串，題目完整內容 (必填)
    "userThoughts": "為什麼不能用加法？",                             // 字串，學生的想法或追問 (選填)
    "history": [                                                      // 陣列，多輪對話的歷史紀錄 (選填)
      { "role": "user", "content": "我覺得是 7 顆" },
      { "role": "assistant", "content": "要注意題目說的是『給了』，代表蘋果變少了喔..." }
    ]
  }
  ```
- **成功回應 (200 OK)**:
  ```json
  {
    "explanation": "因為『給了』代表失去，所以要用減法：5 - 2 = 3。最終答案是 3 顆蘋果。" // AI 生成的解析過程 (Markdown 格式)
  }
  ```
- **錯誤回應 (500 Internal Server Error)**:
  ```json
  {
    "error": "AI 解答暂时不可用"
  }
  ```

---

## 6. AI 格式化自訂單元題庫

將使用者自行輸入的題目內容整理成前端可直接使用的 JSON 題庫格式，方便建立自訂單元。

- **路徑**: `/api/ai/format-custom-unit`
- **方法**: `POST`
- **請求標頭 (Headers)**:
  - `Content-Type: application/json`
- **請求主體 (Request Body)**:
  ```json
  {
    "titleHint": "分數加減練習",
    "rawInput": "題目1：1/2 + 1/3 = ?\nA. 2/5\nB. 5/6\nC. 1/6\nD. 1\n答案：B\n解析：先通分..."
  }
  ```
- **成功回應 (200 OK)**:
  ```json
  {
    "unit": {
      "title": "分數加減練習",
      "questions": [
        {
          "question": "1/2 + 1/3 = ?",
          "options": ["2/5", "5/6", "1/6", "1"],
          "correct": "B",
          "explanation": "先通分後再相加。",
          "category": "分數"
        }
      ]
    }
  }
  ```
- **錯誤回應 (400 Bad Request)** - 缺少原始內容時:
  ```json
  {
    "error": "請提供要整理的題目內容"
  }
  ```
- **錯誤回應 (500 Internal Server Error)**:
  ```json
  {
    "error": "AI 格式化暫時不可用"
  }
  ```


---

## 7. AI 連線測試

`GET /api/ai/config` 會實際呼叫模型，可能產生費用。回傳內容包括 `baseURL`、`model`、`timeout`、`maxRetries` 與 `apiKeyConfigured`。請檢查 `status`，連線成功為 `connected`，供應商回報錯誤時為 `error`。

若未設定金鑰，所有 `/api/ai/*` 請求都會收到 HTTP 503，題庫 API 仍可使用。詳細環境設定及目錄分工見 [README](../README.md)。
