const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const countdownEl = document.getElementById("countdown");

const nuvensImg = new Image();
nuvensImg.src = "nuvens.jpg";

const birdImg = new Image();
birdImg.src = "bird.png";

const pipeTopImg = new Image();
pipeTopImg.src = "pipe_top.png";

const pipeBottomImg = new Image();
pipeBottomImg.src = "pipe_bottom.png";

let imagensCarregadas = 0;
const totalImagens = 4; // inclui nuvens
startBtn.disabled = true;

function imagemCarregada() {
  imagensCarregadas++;
  if (imagensCarregadas === totalImagens) {
    startBtn.disabled = false;
  }
}

nuvensImg.onload = imagemCarregada;
birdImg.onload = imagemCarregada;
pipeTopImg.onload = imagemCarregada;
pipeBottomImg.onload = imagemCarregada;

let birdY, birdX, gravity, velocity, jump, pipes, score, gameOver;
let jogoRodando = false;
let animacaoId = null;
let pipeIntervalId = null;
let bgX = 0; // posição do fundo
let bgSpeed = 0.5; // velocidade do fundo

function resetarVariaveis() {
  birdY = 200;
  birdX = 50;
  gravity = 0.3;
  velocity = 0;
  jump = -4;
  pipes = [];
  score = 0;
  gameOver = false;
  bgX = 0; // reseta fundo
}

function criarCano() {
  const altura = Math.floor(Math.random() * 200) + 100;
  pipes.push({
    x: canvas.width,
    height: altura,
    width: 60,
    gap: 160,
    pontuado: false,
  });
}

function colisao(cano) {
  return (
    (birdX + 30 > cano.x &&
      birdX < cano.x + cano.width &&
      (birdY < cano.height || birdY + 30 > cano.height + cano.gap)) ||
    birdY + 30 >= canvas.height ||
    birdY <= 0
  );
}

function desenhar() {
  if (gameOver) {
    cancelAnimationFrame(animacaoId);
    if (pipeIntervalId) {
      clearInterval(pipeIntervalId);
      pipeIntervalId = null;
    }
    ctx.fillStyle = "black";
    ctx.font = "30px Arial";
    ctx.fillText("Fim de jogo!", 110, 300);
    ctx.fillText("Pontuação: " + score, 120, 350);
    startBtn.style.display = "inline-block";
    return;
  }

  // mover fundo
  bgX -= bgSpeed;
  if (bgX <= -canvas.width) {
    bgX = 0;
  }

  // desenhar fundo duas vezes para loop infinito
  ctx.drawImage(nuvensImg, bgX, 0, canvas.width, canvas.height);
  ctx.drawImage(nuvensImg, bgX + canvas.width, 0, canvas.width, canvas.height);

  velocity += gravity;
  birdY += velocity;

  ctx.drawImage(birdImg, birdX, birdY, 50, 50);

  pipes.forEach((p) => {
    p.x -= 2;

    ctx.drawImage(pipeTopImg, p.x, 0, p.width, p.height);

    const bottomY = p.height + p.gap;
    const bottomHeight = canvas.height - bottomY;
    ctx.drawImage(pipeBottomImg, p.x, bottomY, p.width, bottomHeight);

    if (colisao(p)) {
      gameOver = true;
    }

    if (p.x + p.width < birdX && !p.pontuado) {
      score++;
      p.pontuado = true;
    }
  });

  if (pipes.length && pipes[0].x + pipes[0].width < 0) pipes.shift();

  ctx.fillStyle = "black";
  ctx.font = "20px Arial";
  ctx.fillText("Pontuação: " + score, 10, 30);

  animacaoId = requestAnimationFrame(desenhar);
}

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && jogoRodando && !gameOver) {
    velocity = jump;
  }
});

startBtn.addEventListener("click", () => {
  if (startBtn.disabled) return;
  startBtn.style.display = "none";
  countdownEl.textContent = "3";
  let contagem = 3;

  const intervalo = setInterval(() => {
    contagem--;
    if (contagem > 0) {
      countdownEl.textContent = contagem;
    } else {
      clearInterval(intervalo);
      countdownEl.textContent = "";
      iniciarJogo();
    }
  }, 1000);
});

function iniciarJogo() {
  if (pipeIntervalId) {
    clearInterval(pipeIntervalId);
    pipeIntervalId = null;
  }
  if (animacaoId) {
    cancelAnimationFrame(animacaoId);
    animacaoId = null;
  }

  resetarVariaveis();
  jogoRodando = true;
  pipes = [];
  criarCano();

  pipeIntervalId = setInterval(() => {
    if (!gameOver) criarCano();
  }, 2000);

  desenhar();
}
