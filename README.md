# CC豬仔園區・工程師的一天（road show 簡報）

用「工程師的一天」故事線包裝 herdr：把 AI agent 比喻成園區裡的豬仔，集中管理、看誰在混、在混的就電它。

## 開啟
雙擊 `index.html`（會跳到第 1 頁），或直接開任一 `slides/*.html` 單頁預覽。
第 2～5 頁有配樂與音效（瀏覽器即時合成，不需音檔）：一般開啟時每換一頁要先按一次鍵才會出聲；正式簡報建議雙擊 `簡報模式（含音效）.cmd`，會用獨立的 Edge 視窗全螢幕開啟，一進頁面就有聲音。按 M 或右上角「音效」按鈕可靜音。
元件長相看 `docs/components.html`。

## 故事線
| # | 時間 | 頁面 | 橋段 | 實際畫面 |
|---|---|---|---|---|
| 1 | — | `01-cover` | CC豬仔園區開場、「請勿通報」梗 | 概念圖 |
| 2 | 08:30 | `02-coffee` | 第一幕・平靜：聚光燈亮、輕音樂、打 code 專注力滿格 →「今天準時下班」→ 音樂停，螢幕跳出 Slack @你 | 動畫＋配樂（聚光燈、打字機、Slack 通知） |
| 3 | 10:00 | `03-messages` | 第二幕・入侵：筆電跳出通知卡（圖示為主）→ 三則同時 @ → 通知從筆電狂噴 99+，聚光燈縮小變紅，緊張配樂越來越快 | 動畫＋配樂 |
| 4 | 11:30 | `04-boom` | 第三幕・噴發：待辦圖示繞頭轉、低頻轟隆 → 腦袋火山爆發變爆炸頭 → 門縫透光「還好我有 herdr」 | 動畫＋音效（岩漿、火山彈、火山灰） |
| 5 | 11:35 | `05-herdr` | 園區大門打開，herdr 登場 | 沿用 herdr 官網截圖 |
| 6 | 13:30 | `06-sort` | 分類：mod 依專案分圈、篩選 | 沿用 mod 截圖 |
| 7 | 14:00 | `07-dispatch` | 派工：一問一豬一技（技能＝裝備） | 待補技能選單截圖 |
| 8 | 14:05 | `08-breeds` | 豬仔品種圖鑑：看題目挑豬 | 概念圖 |
| 9 | 16:00 | `09-patrol` | 巡園：誰完成、誰在混 → 電它 | 待補 herdr 狀態截圖 |
| 10 | 17:00 | `10-delivery` | 豬仔交貨：測資、APP、回覆 | 沿用 v1 結果截圖 |
| 11 | 18:00 | `11-wrapup` | 一天又平安的過去了，感謝 CC豬仔 | 概念圖 |

未用到的 v1 截圖仍在 `assets/img/`（水平分割、狀態側欄、技能選單、客製 UI），補畫面時可直接引用。

## 結構
```
index.html                 入口
slides/NN-slug.html        每頁一檔
assets/css/deck.css        v1 共用樣式（標題、標籤、卡片、截圖框…）
assets/css/story.css       故事線元件與動畫
assets/css/attack.css      第 2～4 頁黑底故事版（聚光燈、旁白字幕、訊息來襲、火山爆發）
assets/js/deck.js          簡報 runtime：HUD、頁碼、備忘稿、分步、跨頁導航
assets/js/story.js         <cc-pig>、<cc-engineer>、時鐘進度條
assets/js/sound.js         配樂與音效（Web Audio 合成）：section 的 data-music／data-sfx 依步數觸發
簡報模式（含音效）.cmd      允許自動播放聲音的簡報啟動器
assets/js/deck-manifest.js 頁序清單
archive/v1-herdr-intro/    舊版備份（git tag v1-herdr-intro），只供取用
archive/v3-light-attack/   第 2～4 頁淺色動態版備份（改黑底故事版前），可直接播放比較
docs/components.html       元件圖鑑
```

## 共用元件
**豬仔** `<cc-pig breed="luna" state="run" size="120">`
- `breed`：`luna` 笨笨豬・GPT 6 Luna／`sol` 學霸豬・GPT-6.1-Sol／`codex` 工頭豬・Codex／`copilot` 驗收豬・Copilot
- `state`：`idle` `run`（打筆電）`done`（打勾跳）`slack`（睡覺 Zzz）`zap`（被電）`need`（需要我）
- `data-states='["slack","zap","run"]'`：依頁內步數切換；`tag="自訂名牌"`、`notag` 隱藏名牌

**工程師** `<cc-engineer mood="happy" prop="mug" size="160">`
- `mood`：`happy` `focus` `annoyed`（煩躁💢）`panic` `overload`（過載漲紅）`afro`（爆炸頭）`smug`；`data-moods` 依步數切換
- class `groove`：happy／smug 時左右搖擺；`typing`：focus 時打字晃動
- `prop`（可多個，空白分隔）：`mug` 咖啡、`crook` 牧羊杖、`zapper` 電擊棒、`bag` 公事包

**量表** `.meter[data-vals='[55,100]']`：依步數設 `--v`（0~100），<30 自動變紅閃爍。
**跳動數字** `[data-counts='[0,4,99]']`：依步數滾動到目標值；`data-cap="99"` 封頂顯示 99+，`data-suffix="%"` 加單位。

**時鐘**：section 加 `data-time="10:00" data-day="0.2"`，右上角自動出現時間與一天進度條。

**積木 class**：`.fence`（豬圈，`.sign` 招牌）、`.say`（對白，`.y` 黃／`.d` 深）、`.toast2`（訊息通知）、`.todo-shot`（待補畫面框）、`.gate`（開門動畫）、`.breed`（品種卡）。

## 編輯單頁
- 分步：`data-steps="N"`；元素加 `class="f" data-s="k"` 第 k 步出現，`data-fx` 選效果（up／pop／drop／left）；`data-cur="k"` 在第 k 步加 `.cur`，加 `data-hold` 之後保持。
- 深色頁：section 加 `data-dark`。
- 備忘稿：頁尾 `<script type="text/plain" id="speaker-notes">`，含講稿與時間配速。
- 新增一頁：複製相近頁面，再到 `deck-manifest.js` 加一行。

## 導航
→／空白／Enter 下一步（最後一步換頁），←／Backspace 上一步，Home／End 首末頁，N 備忘稿，F 全螢幕。
