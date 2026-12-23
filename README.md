# AI of tanj life｜我的 AI 共創紀年 V1.6

靜態網站，無需安裝套件或設定金鑰。解壓縮後直接開啟 index.html 即可在電腦預覽，手機版亦會自動調整。

## GitHub Pages 部署
1. 在 GitHub 建立 repository，例如 `AI-of-tanj-life`。
2. 解壓縮 ZIP，把 index.html、style.css、app.js、reports.js、README.md 一起上傳至 repository 根目錄（不是額外的子資料夾）。
3. 進入 repository 的 Settings → Pages → Build and deployment。
4. Source 選 Deploy from a branch；Branch 選 main、/(root)，Save。
5. 等候 GitHub Pages 建置完成，開啟 Pages 顯示的網站網址。
6. 將 repository 的完整網址告知 AI，以便確認每週更新的目標及寫入權限。

## 每週更新方式
每週只需更新 reports.js。此檔是 JavaScript 陣列，包含所有歷年週報；新增一個物件，保留舊的物件。頁面自動依 end 日期排列、新增年份、檢索全文、顯示最新一期。不要將舊週報覆蓋掉。

每期物件範例（日期、標題與內容請依實際紀錄替換；勿發布示範資料）：

```js
{
  "id":"2026-12-27",
  "kind":"每週回顧",
  "start":"2026-12-24",
  "end":"2026-12-27",
  "title":"本週回顧標題",
  "summary":"本週主軸",
  "coverage":"資料涵蓋範圍與限制",
  "highlights":[{"value":"1","unit":"項","label":"可核實的成果","detail":"說明"}],
  "timeline":[{"date":"12/24","category":"archive","title":"事件","items":["內容"]}],
  "projects":[{"category":"archive","name":"名稱","status":"進行中","detail":"進度"}],
  "insights":[{"title":"觀察","text":"說明"}],
  "next":["下一步"]
}
```

category 可用：archive（人生數位化）、game（原創教育遊戲）、tech（科技實作）、service（教育服務）、sport（運動生活）、leisure（休閒探索）。
id 必須唯一，建議使用日期 YYYY-MM-DD。首次為 2026/12/01—12/23 創刊特輯，下一期建議從 12/24 開始，避免時間重疊。其後每期接續上期截止日的次日。

## 更新注意事項
- GitHub Pages 可能公開。請勿將私人健康數值、家庭細節、個人識別資料、學生名單、密碼、API 金鑰或裝置識別碼放進公開週報。
- 依據取得的歷史對話整理；不確定的日期、進度與成果應清楚標記，不要捏造。
- 未能取得 GitHub 寫入權限時，可提供更新後 reports.js 供站長手動覆蓋上傳。

## 專案圖片（V1.2）
在 timeline 項目可選填 `"images":[{"src":"media/2026-12-23/example.webp","caption":"圖片說明"}]`。先上傳已查驗且可公開的圖片至相對應的 media 目錄，再加入相對路徑；缺圖時省略 images。避免使用私人資料及敏感資訊，並維持圖片與週報內容的對應。圖片支援點擊放大、手機自適應與延遲載入。

## 專案進度卡片封面（V1.3）
每個 projects 項目新增 `"image":{"src":"media/YYYY-MM-DD/filename.webp","caption":"圖片說明"}`。同一期或歷史期別已存在的相關圖像可重複引用；優先選擇既有作品圖、實作照片或成果畫面。如只能使用文件摘錄、相關作品或概念圖，須如實標示其性質，不將它當作實際開發成果。封面為統一 16:9 容器，可點擊放大並保留完整圖片。未提供封面的舊週報仍可正常顯示。

## 專案網站連結（V1.4）
projects 可選填 `"links":[{"label":"專案網站","url":"https://example.com/"}]`，首項為主入口、其餘為次入口，按鈕在新分頁開啟。僅在已實際確認公開的專案網站與對應內容後才新增。未發布或無法查證的網址不填；不公開密碼、金鑰、裝置資訊或私人管理頁。需登入的既有入口應清楚標示，不含憑證或內部資料。

## 快速導覽（V1.5）
頂部固定導覽可直接跳至週報檔案、共創時間軸、專案進度、這段時間的發現及下一階段。網址使用 section-* 錨點，歷史期別以 report 查詢參數保留；舊的 #YYYY-MM-DD 週報連結仍可讀取。導覽位置自動避開固定標頭，手機版會換行。

## 專案完整歷程（V1.6）
每個 projects 項目加入穩定且唯一的 `"projectId":"video-game-history"`，同一專案跨週報永遠重用相同 ID，即使名稱或版本更新也不改 ID。每個 timeline 事件可加入 `"projectUpdates":[{"projectId":"video-game-history","items":["與此專案直接相關的進度"],"images":[{"src":"media/YYYY-MM-DD/filename.webp","caption":"圖片說明"}]}]`。每個更新都只包含對應專案的內容；images 選填，使用已確認存在的適合公開之素材。不要將混合事件的全部文字或圖片硬套給每個專案。每張卡片可跨所有週報依時間查看該專案的時間節點、每期成果及原週報連結；「全部歷年專案」可找到沒有出現在本期的舊專案。只有實際收錄的資料才顯示，不推測未記錄的開始或完成日期。舊資料沒有 projectId 時，以已知同名 ID 或原名稱呈現期別摘要。
