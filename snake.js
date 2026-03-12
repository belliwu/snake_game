const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const messageEl = document.getElementById("message");
const speedEl = document.getElementById("speed");
const speedLabelEl = document.getElementById("speed-label");

// Speed level 0~5 → interval in ms (slower → higher ms)
const SPEED_MS = [400, 280, 180, 120, 75, 45];

const CELL = 20;
const COLS = canvas.width / CELL;
const ROWS = canvas.height / CELL;

const DIR = { UP: [0, -1], DOWN: [0, 1], LEFT: [-1, 0], RIGHT: [1, 0] };

let snake, dir, nextDir, foods, superFood, score, best, running, paused, loopId, growPending;

best = 0;

function init() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  dir = DIR.RIGHT;
  nextDir = DIR.RIGHT;
  score = 0;
  scoreEl.textContent = 0;
  foods = [];
  superFood = null;
  growPending = 0;
  placeFood();
  placeFood();
  placeSuperFood();
  running = true;
  paused = false;
  messageEl.innerHTML = "";
  clearInterval(loopId);
  loopId = setInterval(tick, SPEED_MS[+speedEl.value]);
}

function placeFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
  } while (
    snake.some((s) => s.x === pos.x && s.y === pos.y) ||
    foods.some((f) => f.x === pos.x && f.y === pos.y) ||
    (superFood && superFood.x === pos.x && superFood.y === pos.y)
  );
  foods.push(pos);
}

function placeSuperFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
  } while (
    snake.some((s) => s.x === pos.x && s.y === pos.y) ||
    foods.some((f) => f.x === pos.x && f.y === pos.y) ||
    (superFood && superFood.x === pos.x && superFood.y === pos.y)
  );
  superFood = pos;
}

function tick() {
  const head = snake[0];
  const [dx, dy] = nextDir;
  dir = nextDir;
  const nx = head.x + dx;
  const ny = head.y + dy;

  // Wrap around edges (no wall collision)
  const wx = (nx + COLS) % COLS;
  const wy = (ny + ROWS) % ROWS;
  // Self collision
  if (snake.some((s) => s.x === wx && s.y === wy)) return gameOver();

  snake.unshift({ x: wx, y: wy });

  const eatenIndex = foods.findIndex((f) => f.x === wx && f.y === wy);
  if (eatenIndex !== -1) {
    score++;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
    }
    foods.splice(eatenIndex, 1);
    placeFood();
    growPending += 1;
  } else if (superFood && superFood.x === wx && superFood.y === wy) {
    score += 3;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
    }
    superFood = null;
    placeSuperFood();
    growPending += 2;
  }

  // Append tails at the end (prevents position overlap crashes)
  if (growPending > 0) {
    growPending--;
  } else {
    snake.pop();
  }

  draw();
}

function gameOver() {
  running = false;
  clearInterval(loopId);
  draw();
  messageEl.innerHTML = `Game over! Score: <b>${score}</b> — Press <b>Enter</b> or <b>Space</b> to restart`;
}

function draw() {
  // Background
  ctx.fillStyle = "#16213e";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Grid (subtle)
  ctx.strokeStyle = "#1e2d4a";
  ctx.lineWidth = 0.5;
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL, 0);
    ctx.lineTo(x * CELL, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL);
    ctx.lineTo(canvas.width, y * CELL);
    ctx.stroke();
  }

  // Food
  ctx.fillStyle = "#e94560";
  ctx.shadowColor = "#e94560";
  ctx.shadowBlur = 10;
  foods.forEach((f) => {
    ctx.beginPath();
    ctx.arc(
      f.x * CELL + CELL / 2,
      f.y * CELL + CELL / 2,
      CELL / 2 - 2,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  });
  ctx.shadowBlur = 0;

  // Super Food (gold circle — worth +3 score, grows snake by 2)
  if (superFood) {
    ctx.fillStyle = "#ffd700";
    ctx.shadowColor = "#ffd700";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(
      superFood.x * CELL + CELL / 2,
      superFood.y * CELL + CELL / 2,
      CELL / 2 - 1,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.shadowBlur = 0;
    // Inner shine dot
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.arc(
      superFood.x * CELL + CELL / 2 - 2,
      superFood.y * CELL + CELL / 2 - 2,
      3,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  // Snake
  snake.forEach((seg, i) => {
    const ratio = 1 - i / snake.length;
    ctx.fillStyle =
      i === 0 ? "#4ecca3" : `hsl(162, 60%, ${25 + ratio * 30}%)`;
    ctx.shadowColor = i === 0 ? "#4ecca3" : "transparent";
    ctx.shadowBlur = i === 0 ? 8 : 0;
    ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
  });
  ctx.shadowBlur = 0;

  // Eyes on head
  const head = snake[0];
  const [dx, dy] = dir;
  ctx.fillStyle = "#16213e";
  const ex = head.x * CELL + CELL / 2 + dx * 4;
  const ey = head.y * CELL + CELL / 2 + dy * 4;
  const ox = dy * 4;
  const oy = dx * 4;
  ctx.beginPath();
  ctx.arc(ex + ox, ey - oy, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ex - ox, ey + oy, 2, 0, Math.PI * 2);
  ctx.fill();

  // Pause overlay
  if (paused) {
    ctx.fillStyle = "rgba(22, 33, 62, 0.65)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#4ecca3";
    ctx.font = 'bold 32px "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "#4ecca3";
    ctx.shadowBlur = 16;
    ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
    ctx.shadowBlur = 0;
    ctx.textBaseline = "alphabetic";
  }
}

// Initial draw (idle screen)
snake = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];
dir = DIR.RIGHT;
foods = [
  { x: 15, y: 10 },
  { x: 5, y: 10 },
];
superFood = { x: 10, y: 5 };
growPending = 0;
draw();

speedEl.addEventListener("input", () => {
  speedLabelEl.textContent = speedEl.value;
  if (running && !paused) {
    clearInterval(loopId);
    loopId = setInterval(tick, SPEED_MS[+speedEl.value]);
  }
});

document.addEventListener("keydown", (e) => {
  if (!running) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      init();
    }
    return;
  }
  if (e.key === " ") {
    e.preventDefault();
    paused = !paused;
    if (paused) {
      clearInterval(loopId);
      messageEl.innerHTML = "Paused — Press <b>Space</b> to resume";
      draw();
    } else {
      messageEl.innerHTML = "";
      loopId = setInterval(tick, SPEED_MS[+speedEl.value]);
    }
    return;
  }
  if (paused) return;
  switch (e.key) {
    case "ArrowUp":
    case "w":
    case "W":
      if (dir !== DIR.DOWN) nextDir = DIR.UP;
      e.preventDefault();
      break;
    case "ArrowDown":
    case "s":
    case "S":
      if (dir !== DIR.UP) nextDir = DIR.DOWN;
      e.preventDefault();
      break;
    case "ArrowLeft":
    case "a":
    case "A":
      if (dir !== DIR.RIGHT) nextDir = DIR.LEFT;
      e.preventDefault();
      break;
    case "ArrowRight":
    case "d":
    case "D":
      if (dir !== DIR.LEFT) nextDir = DIR.RIGHT;
      e.preventDefault();
      break;
  }
});
