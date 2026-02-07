// Screens
const letterScreen = document.getElementById("letterScreen");
const proposalScreen = document.getElementById("proposalScreen");
const celebrationScreen = document.getElementById("celebrationScreen");

// Letter
const letterBox = document.getElementById("letterBox");
const nextPageBtn = document.getElementById("nextPageBtn");
const unlockMsg = document.getElementById("unlockMsg");

// Proposal
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const card = document.getElementById("card");

// Canvases
const heartsCanvas = document.getElementById("heartsCanvas");
const confettiCanvas = document.getElementById("confettiCanvas");

// ============================
// Screen helper
// ============================
function showScreen(el) {
  letterScreen.classList.remove("show");
  proposalScreen.classList.remove("show");
  celebrationScreen.classList.remove("show");
  el.classList.add("show");

  // Reset any "NO" positioning when changing screens
  if (el !== proposalScreen) {
    noBtn.style.position = "";
    noBtn.style.left = "";
    noBtn.style.top = "";
  }
}

// ============================
// Letter unlock (STRICT bottom)
// ============================
function lockNext() {
  nextPageBtn.classList.add("locked");
  nextPageBtn.disabled = true;
  unlockMsg.style.display = "block";
}

function unlockNext() {
  nextPageBtn.classList.remove("locked");
  nextPageBtn.disabled = false;
  unlockMsg.style.display = "none";
}

lockNext();

let unlocked = false;

letterBox.addEventListener("scroll", () => {
  if (unlocked) return;

  const atBottom =
    Math.ceil(letterBox.scrollTop + letterBox.clientHeight) >= letterBox.scrollHeight;

  if (atBottom) {
    unlocked = true;
    unlockNext();
  }
});

// go to proposal
nextPageBtn.addEventListener("click", () => {
  if (nextPageBtn.disabled) return;
  showScreen(proposalScreen);
});

// ============================
// NO button moves on click
// Mobile safe: stays inside card
// ============================
let noMoves = 0;

function moveNoButton() {
  noMoves++;

  // YES grows
  const scale = Math.min(1 + noMoves * 0.08, 1.65);
  yesBtn.style.transform = `scale(${scale})`;

  const cardRect = card.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();
  const padding = 14;

  // keep it in the visible card area
  const minX = cardRect.left + padding;
  const maxX = cardRect.right - btnRect.width - padding;

  // avoid title/gif area
  const minY = cardRect.top + 240;
  const maxY = cardRect.bottom - btnRect.height - padding;

  const x = Math.random() * (maxX - minX) + minX;
  const y = Math.random() * (maxY - minY) + minY;

  noBtn.style.position = "fixed";
  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;
}

noBtn.addEventListener("click", moveNoButton);

// ============================
// YES celebration
// ============================
let partyMode = false;

yesBtn.addEventListener("click", () => {
  if (partyMode) return;
  partyMode = true;

  showScreen(celebrationScreen);
  startConfettiBurst();
});

// ============================
// Hearts background
// ============================
const hCtx = heartsCanvas.getContext("2d");
let hearts = [];

function resizeCanvas(c) {
  const dpr = window.devicePixelRatio || 1;
  c.width = Math.floor(window.innerWidth * dpr);
  c.height = Math.floor(window.innerHeight * dpr);
  const ctx = c.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function makeHeart() {
  return {
    x: Math.random() * window.innerWidth,
    y: window.innerHeight + 50,
    size: 7 + Math.random() * 14,
    speed: 0.65 + Math.random() * 1.2,
    drift: (Math.random() - 0.5) * 0.7,
    wobble: Math.random() * Math.PI * 2,
    rot: (Math.random() - 0.5) * 0.3,
    opacity: 0.18 + Math.random() * 0.35,
  };
}

function drawHeart(ctx, x, y, size, rot, opacity) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = opacity;

  ctx.beginPath();
  const s = size;
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(0, -s * 0.2, -s, -s * 0.2, -s, s * 0.35);
  ctx.bezierCurveTo(-s, s * 0.9, 0, s * 1.1, 0, s * 1.45);
  ctx.bezierCurveTo(0, s * 1.1, s, s * 0.9, s, s * 0.35);
  ctx.bezierCurveTo(s, -s * 0.2, 0, -s * 0.2, 0, s * 0.35);
  ctx.closePath();

  ctx.fillStyle = "#ff7ad9";
  ctx.fill();
  ctx.restore();
}

function heartsLoop() {
  hCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  while (hearts.length < 38) hearts.push(makeHeart());

  for (const heart of hearts) {
    heart.y -= heart.speed;
    heart.x += heart.drift;
    heart.wobble += 0.02;
    drawHeart(
      hCtx,
      heart.x + Math.sin(heart.wobble) * 2,
      heart.y,
      heart.size,
      heart.rot,
      heart.opacity
    );
  }

  hearts = hearts.filter((h) => h.y > -100);
  requestAnimationFrame(heartsLoop);
}

// ============================
// Confetti
// ============================
const cCtx = confettiCanvas.getContext("2d");
let confetti = [];

function makeConfettiPiece() {
  const colors = ["#ff4fd8", "#ffccff", "#7c4dff", "#ffffff", "#ff8bd2"];
  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    vx: (Math.random() - 0.5) * 16,
    vy: -10 - Math.random() * 12,
    g: 0.38 + Math.random() * 0.22,
    size: 6 + Math.random() * 10,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.28,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 220 + Math.random() * 80,
  };
}

function startConfettiBurst() {
  for (let i = 0; i < 240; i++) confetti.push(makeConfettiPiece());
}

function confettiLoop() {
  cCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  confetti = confetti.filter((p) => p.life > 0);

  for (const p of confetti) {
    p.life -= 1;
    p.vy += p.g;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;

    cCtx.save();
    cCtx.translate(p.x, p.y);
    cCtx.rotate(p.rot);
    cCtx.globalAlpha = Math.min(p.life / 80, 1);
    cCtx.fillStyle = p.color;
    cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    cCtx.restore();
  }

  requestAnimationFrame(confettiLoop);
}

// ============================
// Init
// ============================
function init() {
  resizeCanvas(heartsCanvas);
  resizeCanvas(confettiCanvas);

  heartsLoop();
  confettiLoop();

  showScreen(letterScreen);
}

window.addEventListener("resize", () => {
  resizeCanvas(heartsCanvas);
  resizeCanvas(confettiCanvas);
});

init();
