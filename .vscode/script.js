//Get HTML elements
const canvas =
document . getElementById("game-board");
const ctx = canvas . getContext("2d");
const scoreDisplay = document.getElementById("score");
const startBtn = document. getElementById("start-btn");
const restartBtn =document. getElementById("restart-btn");
const message =document. getElementById("game-message");
//Game settings
const box =20;
let snake;
let food;
let direction;
let score;
let gameInterval;
let gameRunning = false;
// start a new game
function startGame() {
    clearInterval(gameInterval);
    snake=[
        {x: 200, y: 200},
        {x: 180, y: 200},
        {x: 160, y: 200},
    ];
    direction = "RIGHT";
    score = 0;
    scoreDisplay.textContent = score;
    gameRunning =true; 
    message.textContent = "Game Started!";
    createFood();
    drawGame();
    gameInterval = setInterval(drawGame,120);
}  
// create food
function createFood () {
    food = {
        x: Math.floor(Math.random() * 20)* box,
        y: Math.floor(Math.random() * 20) * box
    };
    //Do not place food inside the snake
    if (snake.some(part => part.x=== food.x && part.y === food.y)) {
        createFood();
    }
}
//draw game
function drawGame() {
    // clear board
    ctx.fillstyle = "#ic2935";
    ctx.fillRect(0, 0, canvas.Width,canvas.height);
    //draw snake
    snake.forEach((part, index) => {
        ctx.fillstyle = index === 0 ? "#00ff88" : "#00cc66";
        ctx.fillRect(part.x, part.y, box, box);
    });
    //draw food 
    ctx.fillstyle = "red";
    ctx.fillRect(food.x, food.y, box, box);
    // calculate new snake head
    let headx = snake[0].x;
    let heady = snake[0].y;
    if (direction === "LEFT") headx -=box;
    if (direction ==="RIGHT") headx +=box;
    if (direction === "UP") heady -=box;
    if (direction === "DOWN") heady +=box;
    const nemHead = { x: headx, y: heady };
    // check wall collision
    if (
        headx < 0 ||
        heady < 0 ||
        headx >= canvas.Width ||
        heady >= canvas.height
    ) {
        endGame();
        return;
    }
    // check self collision
    const eating = headx === food.x && heady  === food.y;
    const body = eating ? snake:snake.slice(0,-1);
    if (body.some(part => part.x === headx && part.y === heady)) {
        endGame();
        return;
    }
    // move snake
    snake.unshift(newHead);
    //Eat food
    if (eating) {score += 10;
        scoreDisplay.textContent = score;
        createFood();
    } else {
        snake.pop();
    }

}
// End game
function endGame() {
    clearInterval(gameInterval);
    gameRunning = false;
    message.textContent ="GAME OVER! Score: " + score;
    document.getElementById("overlay-title").classList.add("show");
}
// keyboard controls
document.addEventListener("keydown",
function (event) {
    const key = event.key.toLowerCase();
    if(!gameRunning) return;
    if ((key === "arrowleft"|| key ==="a") && direction !== "RIGHT") {
        direction = "LEFT";
    }
    else if ((key === "arrowright" ||
        key === "d") && direction !== "LEFT")
        {
            direction = "RIGHT";
        }
        else if ((key === "arrowup"|| key === "w") && direction !== "DOWN") {
            direction = "up";
        }
        else if ((key === "arrowdown"|| key === "s") && direction !== "up")
             {
            direction = "DOWN";
        }
        
    });
    // button controls
    startBtn.addEventListener("click",
        function() {
            if (!gameRunning) {
                startGame();
            }
        } );
        // Restart button
        restartBtn.addEventListener("click",
            function() {
                startGame();
            });
        //Mobile touch controls
        
        let touchStartx = 0;
        let touchStarty = 0;
        canvas.addEventListener("touchstart",
            function(event) {
                event.preventDefault();
                touchStartx = event.changedTouches[0].clientx;
            touchStarty =event.changedTouches[0].clientY;
        }, { passive: false
            });
        canvas.addEventListener("touchend",
            function(event) {
                event.preventDefault();
                const dx = event.changedTouches[0].clientX -touchStartx;
                const dy =event.changedTouches[0].clientY -touchStarty;
                if (Math.abs(dx) > Math.abs(dy)) {
                    if (dx > 0 && direction !== "LEFT") direction = "RIGHT";
                    if (dx < 0 && direction !== "RIGHT") direction = "LEFT"
                } else{
                    if (dy > 0 && direction !== "UP") direction ="DOWN";
                    if (dy <0 && direction !== "DOWN") direction = "UP";
                } 
                }, {
                    passive:false
                }
        );
       