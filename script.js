const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreDisplay = document.getElementById('score-display');
const levelDisplay = document.getElementById('level-display');

// Variables del juego
let game = {
    state: 'playing',
    level: 0,
    score: 0
};

// Objeto del jugador
let player = {
    x: 0,
    y: 0,
    width: 30,
    height: 40,
    color: '#ff69b4',
    speed: 5,
    velocityY: 0,
    isJumping: false,
    reset() {
        const startPlatform = currentLevel.platforms[0];
        this.x = startPlatform.x + (startPlatform.width - this.width) / 2;
        this.y = startPlatform.y - this.height;
        this.velocityY = 0;
        this.isJumping = false;
    }
};

let gravity = 0.5;
let keys = {};
let animationFrameId;

// Definición de niveles
const levels = [
    // Nivel 1
    {
        platforms: [
            { x: 0, y: 350, width: 200, height: 20, color: '#8b4513' },
            { x: 250, y: 300, width: 150, height: 20, color: '#ffc0cb' },
            { x: 500, y: 250, width: 250, height: 20, color: '#ffc0cb' },
        ],
        points: [
            { x: 300, y: 280, radius: 8, color: '#ffd700' },
            { x: 600, y: 230, radius: 8, color: '#ffd700' },
        ],
        end: { x: 700, y: 200, width: 50, height: 50, color: '#00ff00' }
    },
    // Nivel 2
    {
        platforms: [
            { x: 0, y: 350, width: 100, height: 20, color: '#8b4513' },
            { x: 200, y: 300, width: 100, height: 20, color: '#ffc0cb' },
            { x: 400, y: 250, width: 100, height: 20, color: '#ffc0cb' },
            { x: 600, y: 200, width: 100, height: 20, color: '#ffc0cb' },
        ],
        points: [
            { x: 250, y: 280, radius: 8, color: '#ffd700' },
            { x: 450, y: 230, radius: 8, color: '#ffd700' },
            { x: 650, y: 180, radius: 8, color: '#ffd700' },
        ],
        end: { x: 650, y: 150, width: 50, height: 50, color: '#00ff00' }
    },
    // Nivel 3
    {
        platforms: [
            { x: 0, y: 350, width: 150, height: 20, color: '#8b4513' },
            { x: 200, y: 280, width: 80, height: 20, color: '#add8e6' },
            { x: 400, y: 200, width: 120, height: 20, color: '#add8e6' },
            { x: 650, y: 150, width: 100, height: 20, color: '#add8e6' },
        ],
        points: [
            { x: 240, y: 260, radius: 8, color: '#ffd700' },
            { x: 450, y: 180, radius: 8, color: '#ffd700' },
        ],
        end: { x: 700, y: 100, width: 50, height: 50, color: '#00ff00' }
    },
    // Nivel 4
    {
        platforms: [
            { x: 0, y: 350, width: 100, height: 20, color: '#8b4513' },
            { x: 150, y: 300, width: 50, height: 20, color: '#ffc0cb' },
            { x: 250, y: 250, width: 50, height: 20, color: '#ffc0cb' },
            { x: 400, y: 200, width: 100, height: 20, color: '#ffc0cb' },
            { x: 600, y: 150, width: 150, height: 20, color: '#ffc0cb' },
        ],
        points: [
            { x: 175, y: 280, radius: 8, color: '#ffd700' },
            { x: 275, y: 230, radius: 8, color: '#ffd700' },
            { x: 450, y: 180, radius: 8, color: '#ffd700' },
        ],
        end: { x: 650, y: 100, width: 50, height: 50, color: '#00ff00' }
    },
];

let currentLevel = levels[game.level];

const loadLevel = () => {
    currentLevel = levels[game.level];
    player.reset();
    levelDisplay.textContent = `Nivel: ${game.level + 1}`;
};

const resizeCanvas = () => {
    const container = document.getElementById('game-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    loadLevel();
};

window.addEventListener('resize', resizeCanvas);
window.onload = () => {
    resizeCanvas();
    gameLoop();
};

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

function update() {
    if (keys['ArrowLeft']) player.x -= player.speed;
    if (keys['ArrowRight']) player.x += player.speed;
    if (keys['ArrowUp'] && !player.isJumping) {
        player.velocityY = -12;
        player.isJumping = true;
    }

    player.velocityY += gravity;
    player.y += player.velocityY;

    player.isJumping = true;

    // Colisión con plataformas
    for (let platform of currentLevel.platforms) {
        if (
            player.y + player.height >= platform.y &&
            player.y + player.height <= platform.y + platform.height &&
            player.x + player.width >= platform.x &&
            player.x <= platform.x + platform.width &&
            player.velocityY >= 0
        ) {
            player.y = platform.y - player.height;
            player.velocityY = 0;
            player.isJumping = false;
        }
    }

    // Colisión con puntos
    currentLevel.points = currentLevel.points.filter(point => {
        if (
            player.x < point.x + point.radius &&
            player.x + player.width > point.x - point.radius &&
            player.y < point.y + point.radius &&
            player.y + player.height > point.y - point.radius
        ) {
            game.score += 10;
            scoreDisplay.textContent = `Puntuación: ${game.score}`;
            return false;
        }
        return true;
    });

    // Colisión con la salida de nivel
    let exit = currentLevel.end;
    if (
        player.x < exit.x + exit.width &&
        player.x + player.width > exit.x &&
        player.y < exit.y + exit.height &&
        player.y + player.height > exit.y
    ) {
        game.level++;
        if (game.level < levels.length) {
            loadLevel();
        } else {
            alert(`¡Has completado todos los niveles! Puntuación final: ${game.score}`);
            game.level = 0;
            game.score = 0;
            loadLevel();
        }
    }

    // Límite de la pantalla y reinicio
    if (player.y > canvas.height) {
        game.state = 'paused';
        
        // Reiniciamos el estado de las teclas
        keys = {}; 
        
        setTimeout(() => {
            alert('¡Oh no! Has caído. Vuelve a intentarlo.');
            player.reset();
            game.state = 'playing';
        }, 10);
    }
    
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dibujar plataformas
    for (let platform of currentLevel.platforms) {
        ctx.fillStyle = platform.color;
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    }
    
    // Dibujar puntos
    for (let point of currentLevel.points) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.radius, 0, Math.PI * 2, false);
        ctx.fillStyle = point.color;
        ctx.fill();
        ctx.closePath();
    }

    // Dibujar salida
    let exit = currentLevel.end;
    ctx.fillStyle = exit.color;
    ctx.fillRect(exit.x, exit.y, exit.width, exit.height);

    // Dibujar al jugador
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

function gameLoop() {
    if (game.state === 'playing') {
        update();
        draw();
    }
    animationFrameId = requestAnimationFrame(gameLoop);
}