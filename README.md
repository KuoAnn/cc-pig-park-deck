# herdr 三分鐘推廣簡報（拆頁版）

由 `../herdr 三分鐘推廣簡報_20261208.html` 拆出，畫面逐頁逐步與原檔一致。

## 開啟
雙擊 `index.html`（會跳到第 1 頁），或直接開任一 `slides/*.html` 單頁預覽。

## 結構
```
index.html                 入口，跳轉第 1 頁
slides/NN-slug.html        每頁一檔：<section class="slide"> + 備忘稿
assets/css/deck.css        全部樣式（共用元件 class 都在這）
assets/js/deck.js          共用 runtime：HUD、頁碼、備忘稿、分步、跨頁導航、計時
assets/js/deck-manifest.js 頁序清單（增刪、調換頁面只改這裡）
assets/img/                原本內嵌的 base64 圖片
```

## 編輯單頁
- 內容：改 `slides/NN-*.html` 裡的 `<section class="slide">`。
- 分步：`data-steps="N"` 是本頁步數；元素加 `class="f" data-s="k"` 表示第 k 步出現，`data-fx` 選進場效果（up / pop / drop / left / drawy…），`data-d` 為延遲（×0.15s）。
- 深色頁：section 加 `data-dark`。互動 demo 頁：加 `data-demo`。
- 備忘稿：頁尾 `<script type="text/plain" id="speaker-notes">` 內的純文字，換行照原樣顯示。

## 共用元件
| 元件 | 來源 | 用法 |
|---|---|---|
| HUD／頁碼／備忘稿面板 | `deck.js` 自動注入 | 頁面不用寫，N 開關備忘稿、F 全螢幕 |
| 標籤列 | `deck.css` `.pills` `.pl` | `.pl.y` 黃、`.pl.d` 深、`.pl.w` 白、`.pl.cr` 米 |
| 標題 | `.ttl`、重點字 `<em>` | |
| 卡片／截圖框 | `.card`、`.shot`、`.browser` | |
| 定位 | `.abs` + inline `left/top/width` | 舞台固定 1280×720 |

## 新增一頁
1. 複製一個相近的 `slides/*.html` 改名。
2. 在 `deck-manifest.js` 對應位置加 `{ "file": "...", "title": "..." }`。

## 導航
→／空白／Enter 下一步（最後一步換下一頁），←／Backspace 上一步，Home／End 首末頁。
網址 `#2` 表示本頁第 2 步，`#end` 表示本頁最後一步。計時器與備忘稿開關會跨頁保留（sessionStorage）。
