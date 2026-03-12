# Snake Game

A classic snake game served via a simple Node.js HTTP server.

## Requirements

- [Node.js](https://nodejs.org/) (any recent version — no npm packages needed)

## How to Start

1. Open a terminal in this directory.
2. Run the server:

```bash
node server.js
```

3. Open your browser and go to:

```
http://localhost:3000
```

## How to Play

| Key | Action |
|-----|--------|
| `Enter` / `Space` | Start / Restart |
| `Arrow Keys` or `W A S D` | Move the snake |

- Eat the red food to grow and earn points.
- Avoid hitting the walls or your own tail.
- Your best score is tracked for the session.

## Files

| File | Description |
|------|-------------|
| `server.js` | Node.js HTTP server (no dependencies) |
| `index.html` | Self-contained snake game (HTML + CSS + JS) |
| `README.md` | This file |

## Stop the Server

Press `Ctrl+C` in the terminal.
