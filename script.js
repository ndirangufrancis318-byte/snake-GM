const canvas = document.getElementById("game-board");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("score");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const message = document.getElementById("game-message");
const overlay = document.getElementById("game-overlay");
const overlayTitle = document.getElementById("overlay-title");

const box = 20;
let snake;
let food;
let direction;
let score;
let gameInterval;
let gameRunning = false;
let paused = false;

function createFood() {
    do {
        food = {
            x: Math.floor(Math.random() * (canvas.width / box)) * box,
            y: Math.floor(Math.random() * (canvas.height / box)) * box
        };
    } while (snake.some(part => part.x === food.x && part.y === food.y));
}

function startGame() {
    clearInterval(gameInterval);
    snake = [
        { x: 200, y: 200 },
        { x: 180, y: 200 },
        { x: 160, y: 200 }
    ];
    direction = "RIGHT";
    score = 0;
    paused = false;
    gameRunning = true;
    scoreDisplay.textContent = "0";
    message.textContent = "Eat the fruit. Don't hit the walls or yourself.";
    if (overlay) overlay.style.display = "none";
    createFood();
    drawGame();
    gameInterval = setInterval(drawGame, 120);
}

function setDirection(nextDirection) {
    if (!gameRunning || paused) return;
    if (nextDirection === "LEFT" && direction !== "RIGHT") direction = "LEFT";
    if (nextDirection === "RIGHT" && direction !== "LEFT") direction = "RIGHT";
    if (nextDirection === "UP" && direction !== "DOWN") direction = "UP";
    if (nextDirection === "DOWN" && direction !== "UP") direction = "DOWN";
}

function drawGame() {
    if (paused) return;

    ctx.fillStyle = "#1c2935";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#00ff88" : "#00cc66";
        ctx.fillRect(part.x, part.y, box, box);
    });

    ctx.fillStyle = "#ff5252";
    ctx.fillRect(food.x, food.y, box, box);

    let headX = snake[0].x;
    let headY = snake[0].y;
    if (direction === "LEFT") headX -= box;
    if (direction === "RIGHT") headX += box;
    if (direction === "UP") headY -= box;
    if (direction === "DOWN") headY += box;

    if (
        headX < 0 ||
        headY < 0 ||
        headX >= canvas.width ||
        headY >= canvas.height
    ) {
        endGame();
        return;
    }

    const eating = headX === food.x && headY === food.y;
    const collisionBody = eating ? snake : snake.slice(0, -1);
    if (collisionBody.some(part => part.x === headX && part.y === headY)) {
        endGame();
        return;
    }

    snake.unshift({ x: headX, y: headY });
    if (eating) {
        score += 10;
        scoreDisplay.textContent = String(score);
        createFood();
    } else {
        snake.pop();
    }
}

function endGame() {
    clearInterval(gameInterval);
    gameRunning = false;
    if (overlay) overlay.style.display = "flex";
    if (overlayTitle) overlayTitle.textContent = "Game over";
    message.textContent = "GAME OVER! Score: " + score;
}

function togglePause() {
    if (!gameRunning) return;
    paused = !paused;
    if (overlay) overlay.style.display = paused ? "flex" : "none";
    if (overlayTitle) overlayTitle.textContent = paused ? "Paused" : "Ready";
    message.textContent = paused ? "Press Space to continue." : "Game resumed.";
}

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (key === " " || key === "spacebar") {
        event.preventDefault();
        togglePause();
        return;
    }
    if (key === "arrowleft" || key === "a") setDirection("LEFT");
    if (key === "arrowright" || key === "d") setDirection("RIGHT");
    if (key === "arrowup" || key === "w") setDirection("UP");
    if (key === "arrowdown" || key === "s") setDirection("DOWN");
});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

document.querySelectorAll("[data-direction]").forEach(button => {
    button.addEventListener("click", () => setDirection(button.dataset.direction.toUpperCase()));
});

let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
}, { passive: true });

canvas.addEventListener("touchend", event => {
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy)) {
        setDirection(dx > 0 ? "RIGHT" : "LEFT");
    } else {
        setDirection(dy > 0 ? "DOWN" : "UP");
    }
}, { passive: true });
