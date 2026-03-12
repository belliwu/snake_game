# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Claude Code 偏好設定

- 請始終使用「繁體中文（台灣）」與我對話。
- 在解釋程式碼或回答問題時，除非是程式碼本身的變數或關鍵字，否則請使用繁體中文。
  
## Running the Game

```bash
node server.js
# then open http://localhost:3000
```

No npm install needed — zero dependencies.

## Architecture

All game logic lives entirely in `index.html` as an inline `<script>` block. `server.js` is a minimal static file server that only serves `index.html`.

**Key game state variables** (all module-level in the script):
- `snake` — array of `{x, y}` segments, index 0 is the head
- `foods` — array of regular food positions (always 2 on the board); red circles, +1 score, +1 tail
- `superFood` — single gold circle position; +3 score, +2 tails
- `growPending` — counter controlling tail growth; decremented each tick instead of calling `snake.pop()`
- `dir` / `nextDir` — current and queued direction vectors from `DIR` map

**Game loop** (`tick()` at 120ms interval):
1. Move head via `snake.unshift(newHead)`
2. Check wall/self collision → `gameOver()`
3. Check food/superFood collision → update score, replace food, increment `growPending`
4. If `growPending > 0`: decrement (tail stays, snake grows at end); else `snake.pop()`
5. `draw()`

**Food placement** (`placeFood` / `placeSuperFood`): random position avoiding snake body, all existing foods, and superFood.

**Drawing order** in `draw()`: background → grid → regular foods → super food → snake segments → eyes → pause overlay.
