const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const restartBtn = document.getElementById("restartBtn");

const eatSound = document.getElementById("eatSound");
const deathSound = document.getElementById("deathSound");
const winSound = document.getElementById("winSound");

const tileCount = 40;
const tileSize = canvas.width / tileCount;

let snake;
let direction;
let nextDirection;

let fruits;

let score;
let gameOver;

let startTime;

let lastMoveTime = 0;

// LOWER = FASTER

const moveSpeed = 45;

function startGame(){

    snake = [
        {x:16,y:16},
        {x:15,y:16},
        {x:14,y:16}
    ];

    direction = {
        x:1,
        y:0
    };

    nextDirection = {
        x:1,
        y:0
    };

    fruits = [];

    for(let i=0;i<9;i++){

        fruits.push(createFruit());
    }

    score = 0;

    gameOver = false;

    startTime = Date.now();

    scoreText.textContent = score;

    overlay.classList.add("hidden");
}

function createFruit(){

    const fruitTypes = [
        "mango",
        "apple",
        "banana",
        "grape",
        "orange",
        "cherry"
    ];

    return{
        x:Math.floor(Math.random()*tileCount),
        y:Math.floor(Math.random()*tileCount),
        type:fruitTypes[
            Math.floor(
                Math.random()*fruitTypes.length
            )
        ]
    };
}

function update(){

    if(gameOver) return;

    direction = nextDirection;

    const head = {

        x:snake[0].x + direction.x,
        y:snake[0].y + direction.y
    };

    // WALL COLLISION

    if(
        head.x < 0 ||
        head.y < 0 ||
        head.x >= tileCount ||
        head.y >= tileCount
    ){

        loseGame();

        return;
    }

    // SELF COLLISION

    for(let i=1;i<snake.length;i++){

        if(
            head.x === snake[i].x &&
            head.y === snake[i].y
        ){

            loseGame();

            return;
        }
    }

    snake.unshift(head);

    let ateFruit = false;

    fruits.forEach((fruit,index)=>{

        if(
            head.x === fruit.x &&
            head.y === fruit.y
        ){

            ateFruit = true;

            eatSound.currentTime = 0;

            eatSound.play();

            score++;

            scoreText.textContent = score;

            fruits[index] = createFruit();

            if(score >= 128){

                gameOver = true;

                winSound.play();

                overlay.classList.remove("hidden");

                overlayTitle.textContent = "YOU WIN";

                overlayMessage.textContent =
                "You reached 128 points!";
            }
        }
    });

    if(!ateFruit){

        snake.pop();
    }
}

function draw(){

    // BACKGROUND

    ctx.fillStyle = "#08111f";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // SOFT GRID

    for(let y=0;y<tileCount;y++){

        for(let x=0;x<tileCount;x++){

            ctx.strokeStyle =
            "rgba(255,255,255,0.008)";

            ctx.strokeRect(
                x*tileSize,
                y*tileSize,
                tileSize,
                tileSize
            );
        }
    }

    // DRAW FRUITS

    fruits.forEach(fruit=>{

        drawFruit(fruit);
    });

    // DRAW SNAKE

    snake.forEach((segment,index)=>{

        const x = segment.x * tileSize;
        const y = segment.y * tileSize;

        // HEAD

        if(index === 0){

            ctx.shadowBlur = 25;
            ctx.shadowColor = "#00e5ff";

            // animated glow pulse

            const pulse =
            Math.sin(Date.now()*0.01) * 2;

            ctx.fillStyle = "#00e5ff";

            ctx.beginPath();

            ctx.roundRect(
                x + 2 - pulse*0.2,
                y + 2 - pulse*0.2,
                tileSize - 4 + pulse*0.4,
                tileSize - 4 + pulse*0.4,
                12
            );

            ctx.fill();

            ctx.shadowBlur = 0;

            // EYES

            ctx.fillStyle = "white";

            ctx.beginPath();

            ctx.arc(
                x + 8,
                y + 9,
                2.5,
                0,
                Math.PI*2
            );

            ctx.arc(
                x + 18,
                y + 9,
                2.5,
                0,
                Math.PI*2
            );

            ctx.fill();

            // PUPILS

            ctx.fillStyle = "black";

            ctx.beginPath();

            ctx.arc(
                x + 8,
                y + 9,
                1,
                0,
                Math.PI*2
            );

            ctx.arc(
                x + 18,
                y + 9,
                1,
                0,
                Math.PI*2
            );

            ctx.fill();

            // MOUTH

            ctx.strokeStyle = "black";

            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.arc(
                x + 13,
                y + 16,
                4,
                0,
                Math.PI
            );

            ctx.stroke();

        }else{

            // SMOOTH BODY WAVE

            const wave =
            Math.sin(
                Date.now()*0.01
                + index * 0.7
            ) * 2;

            // color fade

            ctx.fillStyle = `
            rgb(
                0,
                ${220 - index*1.5},
                ${255 - index}
            )`;

            ctx.beginPath();

            ctx.roundRect(
                x + 3 + wave*0.2,
                y + 3 + wave*0.2,
                tileSize - 6,
                tileSize - 6,
                10
            );

            ctx.fill();
        }
    });

    updateTimer();
}

function drawFruit(fruit){

    const x = fruit.x * tileSize;
    const y = fruit.y * tileSize;

    ctx.shadowBlur = 15;

    // APPLE

    if(fruit.type === "apple"){

        ctx.shadowColor = "red";

        ctx.fillStyle = "#ff3b30";

        ctx.beginPath();

        ctx.arc(
            x + 12,
            y + 12,
            9,
            0,
            Math.PI*2
        );

        ctx.fill();

        ctx.fillStyle = "green";

        ctx.fillRect(
            x + 11,
            y + 2,
            3,
            6
        );
    }

    // MANGO

    else if(fruit.type === "mango"){

        ctx.shadowColor = "orange";

        ctx.fillStyle = "#ffb300";

        ctx.beginPath();

        ctx.ellipse(
            x + 12,
            y + 12,
            9,
            13,
            Math.PI/4,
            0,
            Math.PI*2
        );

        ctx.fill();
    }

    // BANANA

    else if(fruit.type === "banana"){

        ctx.shadowColor = "yellow";

        ctx.strokeStyle = "#ffe600";

        ctx.lineWidth = 5;

        ctx.beginPath();

        ctx.arc(
            x + 10,
            y + 12,
            8,
            0.3,
            2.4
        );

        ctx.stroke();
    }

    // ORANGE

    else if(fruit.type === "orange"){

        ctx.shadowColor = "orange";

        ctx.fillStyle = "#ff9500";

        ctx.beginPath();

        ctx.arc(
            x + 12,
            y + 12,
            10,
            0,
            Math.PI*2
        );

        ctx.fill();
    }

    // GRAPE

    else if(fruit.type === "grape"){

        ctx.shadowColor = "purple";

        ctx.fillStyle = "#a855f7";

        for(let i=0;i<4;i++){

            ctx.beginPath();

            ctx.arc(
                x + 8 + (i%2)*8,
                y + 8 + Math.floor(i/2)*8,
                5,
                0,
                Math.PI*2
            );

            ctx.fill();
        }
    }

    // CHERRY

    else if(fruit.type === "cherry"){

        ctx.shadowColor = "pink";

        ctx.fillStyle = "#ff2d55";

        ctx.beginPath();

        ctx.arc(
            x + 8,
            y + 14,
            5,
            0,
            Math.PI*2
        );

        ctx.arc(
            x + 16,
            y + 14,
            5,
            0,
            Math.PI*2
        );

        ctx.fill();

        ctx.strokeStyle = "green";

        ctx.beginPath();

        ctx.moveTo(x + 8, y + 10);
        ctx.lineTo(x + 12, y + 2);
        ctx.lineTo(x + 16, y + 10);

        ctx.stroke();
    }

    ctx.shadowBlur = 0;
}

function updateTimer(){

    const elapsed = Math.floor(
        (Date.now() - startTime)/1000
    );

    const minutes =
    String(Math.floor(elapsed/60))
    .padStart(2,"0");

    const seconds =
    String(elapsed%60)
    .padStart(2,"0");

    timerText.textContent =
    `${minutes}:${seconds}`;
}

function loseGame(){

    gameOver = true;

    deathSound.play();

    overlay.classList.remove("hidden");

    overlayTitle.textContent = "GAME OVER";

    overlayMessage.textContent =
    `Final Score: ${score}`;
}

// INSTANT INPUT BUFFER

window.addEventListener("keydown",(e)=>{

    const key = e.key.toLowerCase();

    const goingUp = direction.y === -1;
    const goingDown = direction.y === 1;
    const goingLeft = direction.x === -1;
    const goingRight = direction.x === 1;

    // UP

    if(
        (key === "w" || key === "arrowup")
        && !goingDown
    ){

        nextDirection = {
            x:0,
            y:-1
        };
    }

    // DOWN

    if(
        (key === "s" || key === "arrowdown")
        && !goingUp
    ){

        nextDirection = {
            x:0,
            y:1
        };
    }

    // LEFT

    if(
        (key === "a" || key === "arrowleft")
        && !goingRight
    ){

        nextDirection = {
            x:-1,
            y:0
        };
    }

    // RIGHT

    if(
        (key === "d" || key === "arrowright")
        && !goingLeft
    ){

        nextDirection = {
            x:1,
            y:0
        };
    }
});

restartBtn.addEventListener(
    "click",
    startGame
);

// SMOOTH GAME LOOP

function gameLoop(timestamp){

    if(timestamp - lastMoveTime > moveSpeed){

        update();

        lastMoveTime = timestamp;
    }

    draw();

    requestAnimationFrame(gameLoop);
}

startGame();

requestAnimationFrame(gameLoop);