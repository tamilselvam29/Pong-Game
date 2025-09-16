const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const pageTitle = document.getElementById("page-title");
const pageSelect = document.getElementById("page-select");
const pageResult = document.getElementById("page-result");

const btnStart = document.getElementById("btnStart");
const btnConfirm = document.getElementById("btnConfirm");
const btnNewGame = document.getElementById("btnNewGame");
const btnExit = document.getElementById("btnExit");

const player1Options = document.getElementById("player1-options");
const player2Options = document.getElementById("player2-options");

const winnerText = document.getElementById("winnerText");
const winnerPhoto = document.getElementById("winnerPhoto");

const WIN_SCORE = 10;

// Players list with updated Vijay photo
const players = [
  { name: "Sivakarthikeyan", photo: "https://i.postimg.cc/PLR3mCdN/Sivakarthikeyan.jpg" },
  { name: "Vijay", photo: "https://i.postimg.cc/CdDPqMXL/Vijay.jpg" },
  { name: "Ajith", photo: "https://i.postimg.cc/340L93w1/Ajith.jpg" },
  { name: "Suriya", photo: "https://i.postimg.cc/wRhw8FLs/Suriya.jpg" },
  { name: "Rajini", photo: "https://i.postimg.cc/WqR5HxFv/Rajini.jpg" },
  { name: "Dhanush", photo: "https://i.postimg.cc/ZWYV28RC/Dhanush.jpg" },
  { name: "STR", photo: "https://i.postimg.cc/1frvvCyk/STR.jpg" }
];

let selectedP1 = null;
let selectedP2 = null;

// Render options
function renderOptions(container, playerNum) {
  players.forEach(p => {
    const img = document.createElement("img");
    img.src = p.photo;
    img.alt = p.name;
    img.title = p.name;
    img.addEventListener("click", () => {
      if (playerNum === 1) {
        selectedP1 = p;
        [...container.children].forEach(c => c.classList.remove("selected"));
      } else {
        selectedP2 = p;
        [...container.children].forEach(c => c.classList.remove("selected"));
      }
      img.classList.add("selected");
    });
    container.appendChild(img);
  });
}
renderOptions(player1Options, 1);
renderOptions(player2Options, 2);

// Game state
let state = {
  running: false,
  gameOver: false,
  ball: { x: 400, y: 250, vx: 7, vy: 7, size: 10 },
  p1: { y: 200, score: 0 },
  p2: { y: 200, score: 0 },
  paddle: { w: 10, h: 100, speed: 6 },
  keys: {}
};

function resetState() {
  state.ball = { x: 400, y: 250, vx: 7, vy: 7, size: 10 };
  state.p1 = { y: 200, score: 0 };
  state.p2 = { y: 200, score: 0 };
  state.running = false;
  state.gameOver = false;
}

// Draw players
function drawPlayers() {
  ctx.font = "16px Arial";
  ctx.fillStyle = "white";
  if (selectedP1) {
    ctx.fillText(selectedP1.name, 50, 30);
    const img = new Image();
    img.src = selectedP1.photo;
    ctx.drawImage(img, 10, 10, 30, 30);
  }
  if (selectedP2) {
    ctx.fillText(selectedP2.name, canvas.width - 150, 30);
    const img = new Image();
    img.src = selectedP2.photo;
    ctx.drawImage(img, canvas.width - 50, 10, 30, 30);
  }
}

// Draw game
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = "white";
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = "30px Arial";
  ctx.fillStyle = "white";
  ctx.fillText(state.p1.score, canvas.width / 4, 80);
  ctx.fillText(state.p2.score, 3 * canvas.width / 4, 80);

  ctx.fillRect(20, state.p1.y, state.paddle.w, state.paddle.h);
  ctx.fillRect(canvas.width - 30, state.p2.y, state.paddle.w, state.paddle.h);

  ctx.beginPath();
  ctx.arc(state.ball.x, state.ball.y, state.ball.size, 0, Math.PI * 2);
  ctx.fill();

  drawPlayers();
}

// Update game
function update() {
  if (!state.running || state.gameOver) return;

  if (state.keys["w"]) state.p1.y -= state.paddle.speed;
  if (state.keys["s"]) state.p1.y += state.paddle.speed;
  if (state.keys["ArrowUp"]) state.p2.y -= state.paddle.speed;
  if (state.keys["ArrowDown"]) state.p2.y += state.paddle.speed;

  state.ball.x += state.ball.vx;
  state.ball.y += state.ball.vy;

  if (state.ball.y < 0 || state.ball.y > canvas.height) state.ball.vy *= -1;

  if (state.ball.x - state.ball.size < 30 &&
      state.ball.y > state.p1.y &&
      state.ball.y < state.p1.y + state.paddle.h) {
    state.ball.vx *= -1.1;
  }
  if (state.ball.x + state.ball.size > canvas.width - 30 &&
      state.ball.y > state.p2.y &&
      state.ball.y < state.p2.y + state.paddle.h) {
    state.ball.vx *= -1.1;
  }

  if (state.ball.x < 0) { state.p2.score++; checkWin(); resetBall(); }
  if (state.ball.x > canvas.width) { state.p1.score++; checkWin(); resetBall(); }
}

function resetBall() {
  state.ball.x = canvas.width / 2;
  state.ball.y = canvas.height / 2;
  state.ball.vx = (Math.random() > 0.5 ? 7 : -7);
  state.ball.vy = (Math.random() > 0.5 ? 7 : -7);
}

function checkWin() {
  if (state.p1.score >= WIN_SCORE) {
    endGame(selectedP1);
  } else if (state.p2.score >= WIN_SCORE) {
    endGame(selectedP2);
  }
}

function endGame(winner) {
  state.running = false;
  state.gameOver = true;
  overlay.style.display = "flex";
  pageTitle.style.display = "none";
  pageSelect.style.display = "none";
  pageResult.style.display = "block";
  winnerText.textContent = `${winner.name} Wins!`;
  winnerPhoto.src = winner.photo;
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (e) => state.keys[e.key] = true);
window.addEventListener("keyup", (e) => state.keys[e.key] = false);

// Buttons
btnStart.addEventListener("click", () => {
  pageTitle.style.display = "none";
  pageSelect.style.display = "block";
});

btnConfirm.addEventListener("click", () => {
  if (!selectedP1 || !selectedP2) {
    alert("Please select both players!");
    return;
  }
  overlay.style.display = "none";
  resetState();
  state.running = true;
});

btnNewGame.addEventListener("click", () => {
  pageResult.style.display = "none";
  pageTitle.style.display = "block";
  winnerPhoto.src = "";
});

btnExit.addEventListener("click", () => {
  overlay.innerHTML = "<h1>Thanks for Playing Pong!</h1>";
});

resetState();
loop();
