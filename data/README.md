# 深入了解 資料

改完 JSON 後重新 `npm run build`（或 push 讓 Cloudflare 自動建置）就會更新 /discover。

## goals.json — 目前的目標
```json
{ "name": "目標", "detail": "想做到的原因或心情" }
```
- 只有 `name` 必填。

## singers.json — 喜歡的歌手
```json
{ "name": "周興哲", "en": "Eric Chou", "image": "eric.webp", "note": "最愛《怎麼了》", "link": "https://..." }
```
- 只有 `name` 必填；沒放 `image` 會顯示名字首字。
- 圖片放在 `public/images/singers/`，JSON 只填檔名（建議正方形 webp，約 400×400）。
- 有 `link`（例如 KKBOX / Spotify / YouTube）整張卡片就會變成可點擊。

## wishlist.json — 願望清單
```json
{ "name": "商品名稱", "image": "item.webp", "url": "https://...", "price": "NT$ 1,000", "reason": "想要的原因", "note": "其他備註", "status": "wish" }
```
- 只有 `name` 必填。`status` 填 `bought` 會顯示「已入手」並把圖片變淡，其餘視為想要。
- 圖片放在 `public/images/wishlist/`，建議 4:3 的 webp。
- `reason` 會在卡片上以「原因」標籤的醒目方塊顯示，適合寫為什麼想要；`note` 是比較不顯眼的一般備註。
- `url` 只接受 http(s) 開頭的連結。
