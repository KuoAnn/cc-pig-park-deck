# AGENTS.md

本專案是 road show 用的 HTML 簡報（CC豬仔園區・工程師的一天），故事線與元件說明見 `README.md`。

## 規則
- **每個原子任務提交一版**：一個 commit 只做一件事（一頁、一個元件、一次修正），做完就 commit，不累積。
- **提交訊息用 Conventional Commits**：`<type>(<scope>): <subject>`，type 用 `feat` / `fix` / `refactor` / `style` / `docs` / `chore`；scope 用頁面 slug 或元件名，例如 `feat(slide-dispatch): add pig breed cards`。
- **每個頁面獨立一個 HTML**：一頁一檔放在 `slides/NN-slug.html`，不要把多頁合回同一檔；新增或調整順序時同步改 `assets/js/deck-manifest.js`。

## 結構
- `slides/`：頁面；`assets/css/deck.css`：共用樣式；`assets/js/deck.js`：簡報 runtime（HUD、頁碼、備忘稿、分步、跨頁導航）；`assets/css/story.css` + `assets/js/story.js`：`<cc-pig>`、`<cc-engineer>`、時鐘等故事線元件（頁面載入順序：deck-manifest → story →（sound）→ deck）；`assets/js/sound.js`：第 2～5 頁的配樂與音效，用 section 的 `data-music`、`data-sfx` 設定；`docs/components.html`：元件圖鑑。`assets/css/attack.css`：第 2～4 頁專用動態（只有這三頁載入）。
- `archive/`：舊版備份，只供參考取用，不要修改。
- 分步動畫：元素加 `class="f" data-s="k"` 於第 k 步出現；頁面 `data-steps` 為最大步數。
- 動畫須尊重 `prefers-reduced-motion`。

## 驗證
改完頁面後，用瀏覽器開該頁逐步按 → 確認每一步畫面與 console 無錯誤。
