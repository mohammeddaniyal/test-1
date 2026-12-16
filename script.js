// ============================================================
// POOKIE PROPOSAL — customize the values in this section.
// ============================================================
const CONFIG = {
  recipientName: "Cutie",                 // Change this to their name
  proposalQuestion: "Will you be my Valentine?",
  firstHint: "Choose wisely... my heart is involved 🥺",
  noButtonMessages: [
    "Hehe, nice try! 🙈",
    "Are you sureeee? 🥺",
    "The YES button is looking cute, though 💗",
    "No pressure — just checking in! 🌷"
  ],
  yesMessage: "Okay, this is officially my favourite moment. You just made my heart do a little happy dance. 💞",
  loveLetter: "Here's to more smiles, silly moments, and memories worth keeping."
};

// Elements
const scenes = {
  envelope: document.getElementById("envelopeScene"),
  proposal: document.getElementById("proposalScene"),
  yes: document.getElementById("yesScene"),
  no: document.getElementById("noScene")
};
const openEnvelope = document.getElementById("openEnvelope");
const buttonStage = document.getElementById("buttonStage");
const yesButton = document.getElementById("yesButton");
const noButton = document.getElementById("noButton");
const hintText = document.getElementById("hintText");
const confettiCanvas = document.getElementById("confettiCanvas");
const ctx = confettiCanvas.getContext("2d");

document.getElementById("recipientName").textContent = CONFIG.recipientName;
document.querySelector(".question").textContent = CONFIG.proposalQuestion;
hintText.textContent = CONFIG.firstHint;
document.querySelector(".celebration-copy").textContent = CONFIG.yesMessage;
document.querySelector(".love-note p").textContent = CONFIG.loveLetter;

// Scene management
function showScene(sceneToShow) {
  Object.values(scenes).forEach(scene => scene.classList.remove("active"));
  sceneToShow.classList.add("active");
}

openEnvelope.addEventListener("click", () => {
  openEnvelope.classList.add("opening");
  openEnvelope.disabled = true;
  window.setTimeout(() => showScene(scenes.proposal), 750);
});

// NO button: playful pointer dodge on desktop, but never traps the visitor.
// On touch, a tap displays a playful prompt; a second deliberate tap can decline.
let noAttempts = 0;
let yesScale = 1;
let lastDodgeAt = 0;

function moveNoButton() {
  const now = Date.now();
  if (now - lastDodgeAt < 450) return;
  lastDodgeAt = now;
  noAttempts++;

  const stageRect = buttonStage.getBoundingClientRect();
  const buttonRect = noButton.getBoundingClientRect();
  const maxX = Math.max(0, (stageRect.width - buttonRect.width) / 2 - 4);
  const maxY = Math.max(0, (stageRect.height - buttonRect.height) / 2 - 4);
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.min(58 + noAttempts * 7, Math.max(35, maxX));
  const x = Math.cos(angle) * Math.min(distance, maxX);
  const y = Math.sin(angle) * Math.min(distance, maxY);

  noButton.style.transform = `translate(${x}px, ${y}px)`;
  noButton.style.transition = "transform .28s cubic-bezier(.2,.8,.2,1)";
  hintText.textContent = CONFIG.noButtonMessages[
    Math.min(noAttempts - 1, CONFIG.noButtonMessages.length - 1)
  ];

  yesScale = Math.min(1 + noAttempts * 0.035, 1.18);
  yesButton.style.transform = `scale(${yesScale})`;
}

// Pointer proximity triggers a dodge, not just a hover event.
noButton.addEventListener("pointerenter", event => {
  if (event.pointerType === "mouse" || event.pointerType === "pen") {
    moveNoButton();
  }
});

// Keyboard users can still activate NO. Touch users get a playful first tap,
// then a second tap can make the genuine decline choice.
let touchNoTapCount = 0;
noButton.addEventListener("click", event => {
  const isTouch = event.detail === 0 || ("ontouchstart" in window);
  if (isTouch && touchNoTapCount === 0) {
    touchNoTapCount++;
    hintText.textContent = "Are you sure? You can say no — no pressure. ♡";
    noButton.style.transform = "translate(0, 0)";
    return;
  }
  showScene(scenes.no);
});

yesButton.addEventListener("click", () => {
  showScene(scenes.yes);
  launchConfetti();
});

// Replay
function replay() {
  noAttempts = 0;
  yesScale = 1;
  touchNoTapCount = 0;
  noButton.style.transform = "";
  yesButton.style.transform = "";
  hintText.textContent = CONFIG.firstHint;
  showScene(scenes.envelope);
  openEnvelope.classList.remove("opening");
  openEnvelope.disabled = false;
}
document.getElementById("replayButton").addEventListener("click", replay);
document.getElementById("declineReplayButton").addEventListener("click", replay);

// Decorative sparkles
const sparkleLayer = document.getElementById("sparkleLayer");
const sparkleSymbols = ["✦", "♡", "✧", "·"];
for (let i = 0; i < 24; i++) {
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle";
  sparkle.textContent = sparkleSymbols[Math.floor(Math.random() * sparkleSymbols.length)];
  sparkle.style.left = `${Math.random() * 100}%`;
  sparkle.style.top = `${Math.random() * 100}%`;
  sparkle.style.fontSize = `${10 + Math.random() * 15}px`;
  sparkle.style.animationDelay = `${Math.random() * 3}s`;
  sparkleLayer.appendChild(sparkle);
}

// Lightweight canvas confetti; no library required.
let confettiPieces = [];
let animationFrame = null;
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  confettiCanvas.width = Math.floor(window.innerWidth * dpr);
  confettiCanvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfetti() {
  const colors = ["#ee9fbd", "#d9bdf0", "#f7c7d9", "#f4c77b", "#ffffff", "#d77b9e"];
  confettiPieces = Array.from({ length: 155 }, () => ({
    x: window.innerWidth / 2 + (Math.random() - .5) * 100,
    y: window.innerHeight * .36 + (Math.random() - .5) * 35,
    vx: (Math.random() - .5) * 9,
    vy: -Math.random() * 9 - 3,
    gravity: .16 + Math.random() * .1,
    size: 4 + Math.random() * 6,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - .5) * .2,
    color: colors[Math.floor(Math.random() * colors.length)],
    shape: Math.random() > .5 ? "heart" : "rect",
    life: 150 + Math.random() * 50
  }));
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animateConfetti();
}

function drawHeart(x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * .35);
  ctx.bezierCurveTo(x - size, y - size * .3, x - size * .5, y - size, x, y - size * .45);
  ctx.bezierCurveTo(x + size * .5, y - size, x + size, y - size * .3, x, y + size * .35);
  ctx.fill();
}

function animateConfetti() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  confettiPieces = confettiPieces.filter(piece => piece.life > 0 && piece.y < window.innerHeight + 30);
  confettiPieces.forEach(piece => {
    piece.x += piece.vx;
    piece.y += piece.vy;
    piece.vy += piece.gravity;
    piece.rotation += piece.spin;
    piece.life--;
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rotation);
    ctx.fillStyle = piece.color;
    if (piece.shape === "heart") drawHeart(0, 0, piece.size);
    else ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * .65);
    ctx.restore();
  });
  if (confettiPieces.length) animationFrame = requestAnimationFrame(animateConfetti);
  else {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    animationFrame = null;
  }
}
