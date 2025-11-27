const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let target = { x: WIDTH/2, y: HEIGHT/2, r: 30 };
let score = 0;
let timeLeft = 30;
let playing = false;
let lastMove = 0;

function draw() {
  ctx.clearRect(0,0,WIDTH,HEIGHT);
  // background
  ctx.fillStyle = '#06151a';
  ctx.fillRect(0,0,WIDTH,HEIGHT);

  // target (circle)
  ctx.beginPath();
  ctx.arc(target.x, target.y, target.r, 0, Math.PI*2);
  ctx.fillStyle = '#ef4444';
  ctx.fill();
  ctx.closePath();

  // subtle glow
  ctx.beginPath();
  const g = ctx.createRadialGradient(target.x, target.y, target.r/2, target.x, target.y, target.r*3);
  g.addColorStop(0, 'rgba(239,68,68,0.25)');
  g.addColorStop(1, 'rgba(239,68,68,0)');
  ctx.fillStyle = g;
  ctx.arc(target.x, target.y, target.r*3, 0, Math.PI*2);
  ctx.fill();
  ctx.closePath();

  requestAnimationFrame(draw);
}

function moveTargetRandomly() {
  const now = Date.now();
  if (now - lastMove < 700) return; // move at most ~1.4 times/sec
  lastMove = now;
  target.x = Math.random() * (WIDTH - target.r*2) + target.r;
  target.y = Math.random() * (HEIGHT - target.r*2) + target.r;
}

function clickHandler(e){
  if (!playing) return;
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX || e.touches?.[0].clientX) - rect.left;
  const y = (e.clientY || e.touches?.[0].clientY) - rect.top;
  const dx = x - target.x;
  const dy = y - target.y;
  if (dx*dx + dy*dy <= target.r*target.r) {
    score += 1;
    scoreEl.textContent = score;
    // reward: shrink briefly and move
    target.r = Math.max(16, target.r - 2);
    setTimeout(()=> target.r = Math.min(36, target.r + 2), 220);
    moveTargetRandomly();
  }
}

function tick(){
  if (!playing) return;
  moveTargetRandomly();
}

function startGame(){
  score = 0; timeLeft = 30; playing = true;
  scoreEl.textContent = score; timeEl.textContent = timeLeft;
  startBtn.disabled = true; restartBtn.disabled = false;
  // game loop timers
  window.gameInterval = setInterval(tick, 400);
  window.countdown = setInterval(()=>{
    timeLeft -= 1;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) endGame();
  }, 1000);
}

function endGame(){
  playing = false;
  clearInterval(window.gameInterval);
  clearInterval(window.countdown);
  startBtn.disabled = false; restartBtn.disabled = true;
  alert('Fim do jogo! Seu placar: ' + score);
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', ()=>{ score = 0; scoreEl.textContent = score; timeEl.textContent = 30; });
canvas.addEventListener('click', clickHandler);
canvas.addEventListener('touchstart', clickHandler);

draw();
