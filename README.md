# Keira's Stars Studio｜星辰工作室

以中秋像素月夜為背景的滿版互動網站，支援電腦、手機與觸控操作。

## 功能

- 滑鼠或手指拖曳，探索滿版場景。
- 花枝搖曳、湖面波動、貓咪擺尾；輕點場景會產生回應。
- 可收合的遊戲風格選單，支援鍵盤選取。
- 貼紙貓貓、婚禮拍貼機與 LINE@ 連結。
- 動畫暫停、回到窗邊，以及減少動態效果偏好支援。

## 網站檔案

網站為 HTML、CSS、JavaScript 靜態檔案，不需要安裝套件或執行建置。

```text
dist/
├── index.html             網站首頁、標題與選單
├── style.css              滿版場景樣式
├── scene.js               場景動畫與滑鼠／觸控互動
├── menu.css               遊戲選單樣式
├── menu.js                選單互動與連結設定
└── assets/
    └── moon-room.png      原始像素背景圖
```

## 本機預覽

若電腦已安裝 Python 3，在專案資料夾執行：

```sh
python3 -m http.server 4178 --directory dist
```

然後在瀏覽器開啟 http://localhost:4178 。

## 修改內容

- 名稱、描述與選單文字位於 `dist/index.html`。
- 連結同時定義在 `dist/index.html` 與 `dist/menu.js`，更換目的地時請同步更新。
- 修改選單外觀請編輯 `dist/menu.css`；修改場景互動請編輯 `dist/scene.js`。
- 發布到靜態網站服務時，網站目錄使用 `dist`。

## 目前連結

- 貼紙貓貓：https://4tobooth.web.app/sticker/
- 婚禮拍貼機：https://4tobooth.web.app/?event=OQfzo9EavRdW5oqZvghQ
- LINE@：https://line.me/R/ti/p/@083wgoaz

GitHub 儲存庫用來保存網站原始檔；只上傳檔案不會自動變成公開網站。

## 本機位置與首頁

本專案已整合至既有的 `Chi7777.github.io` 儲存庫。

- 根目錄的 `index.html` 是 GitHub Pages 首頁，透過 `<base href="./dist/">` 使用 `dist` 中的樣式、程式與圖片。
- `dist` 保留完整的獨立網站檔案，也是 Sites 的發布目錄。
- 修改 `dist/index.html` 後，請同步更新根目錄的 `index.html`，並保留根目錄中的 `base` 標籤。
- `.openai/hosting.json` 保留既有 Sites 專案設定；原本的 GitHub remote 保持不變。
- 舊網站的其他圖片與樣式檔保留，這次僅取代原首頁。
