# CC豬仔園區・工程師的一天（road show 簡報）

用「工程師的一天」故事線說明**看板自動化工作流**：任務進看板、自動派給 AI agent（園區裡的豬仔）、人只顧頭尾的確認與驗收。herdr 只是底層執行工具，不是簡報主題，頁面上不主打。

## 開啟
雙擊 `index.html`（會跳到第 1 頁），或直接開任一 `slides/*.html` 單頁預覽。
元件長相看 `docs/components.html`。

## 故事線
| # | 時間 | 頁面 | 橋段 | 實際畫面 |
|---|---|---|---|---|
| 1 | — | `01-cover` | CC豬仔園區開場：用看板自動化，把一團亂的訊息變成可管理的待辦；18 位成員頭像（`<cc-face>`，依合照畫）圍住豬圈 | 概念圖 |
| 2 | — | `02-pain-messages` | 痛點：我正在開發，訊息卻一直跳進來 → 通知塞滿畫面「專注？已經不見了」（取自 herdr 三分鐘推廣簡報第 2 頁）；工程師旁邊的思考泡泡顯示當前心情，一步一句；每則訊息跳出都有叮咚聲（洗版時小聲） | 漫畫＋通知動畫 |
| 3 | — | `03-daily-asks` | 現況＋檢傷分類（7 步）：九件不重複的雜事一起進來 → 工程師逐張判斷三種型態「要動腦／有 SOP 可照做／要把關」→ 卡片分流給聰明豬（沒標準答案，慢慢想）、笨笨豬（步驟都寫好，照跑就快）、驗收豬（東西有了，專挑毛病），各配一個技能 → 笨笨豬先做完 → 聰明豬、驗收豬也做完，各司其職＝交付 → 把任務製成一張檢索表（內容同 P5 的任務分派劃分表）→ 「分工還要人類來做？我不同意」，連分工也外包給工頭豬，接到下一頁的自動化工作流 | 概念圖 |
| 4 | 11:35 | `04-workflow` | 豬仔在門口排隊，開園後走進崗位上工 → 工程師只專注「待處理」「待驗收」兩區（兩欄放大、其他淡出）→ 中間「待派工」「執行中」由 AI Agent 負責（換這兩欄放大）；「已完成」只是存放區，沒有負責人 → 把「模擬測資」任務卡指派給工程師，看看會怎麼執行，接到任務交接站示範 | 概念圖 |
| 5 | 14:05 | `05-breeds` | （目前隱藏）豬仔品種圖鑑：看題目挑豬 → 狀態一眼看，在混的電它 | 概念圖 |
| 6 | 15:00 | `06-board` | 任務交接站（20 步）：以「模擬測試資料」走完需求 → 留言派工 → 工頭豬看分派表幫忙選分類 → 聰明豬自己把卡片拉到執行中（拉完就快速跑出畫面）→ 聰明豬背景建測資 → 打開卡片看留言回報、同時留言下一步 → 拉到待派工 → 笨笨豬自己拉到執行中 → AI Agent 背景寫草稿 → 確認草稿後留言，改用面板快捷鍵「派工」→ 笨笨豬送出 Slack → 結案（示範拖曳與點擊兩種操作；面板固定有「派工」「完成」快捷鍵），最後其他十二件亂序過場、部分驗收退回重跑（只播一次、越後面越快，全部完成後跳出「打完收工」並停下配樂《大黃蜂的飛行》，M 靜音） | POC 動畫（情境示意，沿用 v1 結果截圖） |
| 7 | 18:00 | `07-wrapup` | 片尾卡：黃色星星一圈圈往外擴散，笨笨豬、工頭豬、驗收豬飛進來，打上「一天又平安的過去了，感謝 CC豬仔的努力！」 → 時鐘跳到 18:00，工程師提著公事包跑出公司、一路跑出畫面「準時下班！」，跑過的路徑上留下煙塵與小字「造甘那飛」 | 概念圖 |

未用到的 v1 截圖在 `archive/v1-herdr-intro/assets/img/`（herdr 官網、水平分割、狀態側欄、技能選單、mod、客製 UI），補畫面時可直接引用。

## 結構
```
index.html                 入口
slides/NN-slug.html        每頁一檔
assets/css/deck.css        v1 共用樣式（標題、標籤、卡片、截圖框…）
assets/css/story.css       故事線元件與動畫
assets/js/deck.js          簡報 runtime：HUD、頁碼、分步、跨頁導航
assets/js/story.js         <cc-pig>、<cc-engineer>、時鐘進度條
assets/js/deck-manifest.js 頁序清單
assets/js/bumblebee.js     《大黃蜂的飛行》主旋律（公版曲），Web Audio 即時合成、不需音檔；06-board 最後一步播放，M 靜音
assets/js/chime.js         訊息「叮咚」提示音（Web Audio 合成）：元素加 data-chime，往後按到它出現時響；data-chime="soft" 小聲，M 靜音
archive/v1-herdr-intro/    舊版備份（git tag v1-herdr-intro），只供取用
archive/v2-story-opening/  第 1～4 頁故事線開場備份（封面、咖啡、訊息、爆炸；換成 herdr 版開場前），只供取用
docs/components.html       元件圖鑑
assets/demo/automation-board.html  工作流看板動畫：直接開可獨立播放；06-board 以 ?embed 內嵌，一步一幕；步驟、標題與說明都在檔內 `ACTS`，增減時同步改 06-board 的 `data-steps`
```

## 共用元件
**豬仔** `<cc-pig breed="luna" state="run" size="120">`
- `breed`：`luna` 笨笨豬・GPT 6 Luna／`sol` 學霸豬・GPT-6.1-Sol／`codex` 工頭豬・Codex／`copilot` 驗收豬・Copilot
- `state`：`idle` `run`（打筆電）`done`（打勾跳）`slack`（睡覺 Zzz）`zap`（被電）`need`（需要我）
- `data-states='["slack","zap","run"]'`：依頁內步數切換；`tag="自訂名牌"`、`notag` 隱藏名牌

**工程師** `<cc-engineer mood="happy" prop="mug" size="160">`
- `mood`：`happy` `focus` `panic` `smug`；`data-moods` 依步數切換
- `prop`（可多個，空白分隔）：`mug` 咖啡、`crook` 牧羊杖、`zapper` 電擊棒、`bag` 公事包
- `look="chibi"`：Q 版上班族（大頭圓身、襯衫領帶識別證），畫布比例跟豬一樣，同 `size` 就跟豬同高
- `look="dev"`：第二頁「專心開發中」那位工程師的扁平半身像（只有開心臉），`prop="laptop"` 加筆電；同 `size` 就跟豬同高、腳底對齊

`<cc-face>`：成員頭像（只有頭），畫風跟 `look="dev"` 一樣。`hair` 選髮型（short／spiky／crew／messy／sweep／quiff／tall／high／part／bowl／fringe／curly／slick／long／middle）、`color` 髮色、`glasses="round|rect"`、`mask` 口罩、`beard="goatee|full"`、`mouth="smile|grin|calm"`、`chubby` 圓臉、`size` 寬度

**時鐘**：section 加 `data-time="10:00" data-day="0.2"`，右上角自動出現時間與一天進度條。

**積木 class**：`.gate`（開園動畫，`.crew` 是走進崗位的豬仔）、`.breed`（品種卡）。

## 編輯單頁
- 分步：`data-steps="N"`；元素加 `class="f" data-s="k"` 第 k 步出現，`data-fx` 選效果（up／pop／drop／left）；`data-cur="k"` 在第 k 步加 `.cur`，加 `data-hold` 之後保持。
- 深色頁：section 加 `data-dark`。
- 新增一頁：複製相近頁面，再到 `deck-manifest.js` 加一行。
- 暫時隱藏一頁：在 `deck-manifest.js` 那一頁加 `"hidden": true`，播放與頁碼都會跳過它（檔案保留，拿掉這行就恢復）。

## 導航
→／空白／Enter 下一步（最後一步換頁），←／Backspace 上一步，H／Home 回首頁（右上角按鈕也可），End 末頁，F 全螢幕。
