# MathFold 互動體驗版

直接用瀏覽器開啟 [index.html](index.html) 即可體驗。不需要安裝 npm 套件、啟動 Express 或設定 API 金鑰。若瀏覽器限制本地檔案儲存，可在此目錄執行 `python -m http.server 8080 --bind 127.0.0.1`，開啟 [localhost:8080](http://localhost:8080/)。

- **綜合測驗** 從七個單元隨機選五個，各抽一題。單元練習每組兩題。可用 A–D 作答，Enter 繼續，交卷後能查看解析和成績。
- **學習報告** 在首次完成前顯示標明「範例報告」的樣本。之後從最近 20 次作答計算正確率，依錯題顯示複習建議。
- **導師示範** 提供三道例題、預設追問、分步提示與數值判斷。無模型連線，不支援自由對話。
- **自訂單元** 點「帶入範例」或貼上 1–10 道四選一題的 JSON，儲存後立即練習。可在首頁刪除。
- 這些資料只使用瀏覽器的 `mathfold.pages.v1` 儲存鍵，不會讀寫正式版的紀錄。換裝置、切換網站來源或清除網站資料後，紀錄不會隨之轉移。

## 發布到 GitHub Pages

1. 將包含 `demo/` 及 `.github/workflows/demo-pages.yml` 的原始碼放在新倉庫的預設分支。兩個目錄都要位於倉庫根目錄。
2. 在倉庫 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。
3. 在 **Actions → MathFold Demo → Run workflow** 選擇預設分支並執行。成功後在工作流程的 `github-pages` 環境查看網址。
4. 一般專案網址為 `https://<帳號>.github.io/<倉庫名稱>/`。更新 Demo 後再次手動執行即可。

同一倉庫只使用一個 Pages 站點。這個工作流程會更新該站點，請用於要展示 Demo 的倉庫。一般 push 不會觸發部署。

## 獨立維護

`index.html` 負責入口與導覽，`demo.css` 處理版面，`notebook.svg` 是首頁示意圖，`lessons.js` 存放獨立題目和提示，`demo.js` 負責互動。工作流程只複製這五個檔案。新增公開資產時也要更新工作流程的檔案清單。

正式版的 `public/`、`src/`、`data/` 與 npm scripts 不依賴這個目錄。Demo 不會自動同步正式版的教材或功能。

[GitHub Pages 自訂工作流程文件](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
