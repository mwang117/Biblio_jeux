console.log('Pacman game.js loaded!');

const TILE_SIZE = 20;
const COLS = 28;
const ROWS = 31;

const DIRECTIONS = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 }
};

const MAZE = [
    "############################",
    "#............##............#",
    "#.####.#####.##.#####.####.#",
    "#o####.#####.##.#####.####o#",
    "#.####.#####.##.#####.####.#",
    "#..........................#",
    "#.####.##.########.##.####.#",
    "#.####.##.########.##.####.#",
    "#......##....##....##......#",
    "######.##### ## #####.######",
    "######.##### ## #####.######",
    "######.##          ##.######",
    "######.## ###  ### ##.######",
    "######.## #      # ##.######",
    "      .   #      #   .      ",
    "######.## #      # ##.######",
    "######.## ######## ##.######",
    "######.##          ##.######",
    "######.## ######## ##.######",
    "######.## ######## ##.######",
    "#............##............#",
    "#.####.#####.##.#####.####.#",
    "#.####.#####.##.#####.####.#",
    "#o..##.......  .......##..o#",
    "###.##.##.########.##.##.###",
    "###.##.##.########.##.##.###",
    "#......##....##....##......#",
    "#.##########.##.##########.#",
    "#.##########.##.##########.#",
    "#..........................#",
    "############################"
];

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = COLS * TILE_SIZE;
        this.canvas.height = ROWS * TILE_SIZE;

        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        this.started = false;

        this.pacman = { x: 14, y: 23, dir: DIRECTIONS.RIGHT, nextDir: DIRECTIONS.RIGHT, frame: 0 };
        this.ghosts = [
            { x: 13, y: 11, dir: DIRECTIONS.LEFT, color: '#ff006e', name: 'blinky', mode: 'scatter', inHouse: false },
            { x: 13, y: 14, dir: DIRECTIONS.UP, color: '#fb5607', name: 'pinky', mode: 'in_house', inHouse: true },
            { x: 11, y: 14, dir: DIRECTIONS.UP, color: '#8338ec', name: 'inky', mode: 'in_house', inHouse: true },
            { x: 15, y: 14, dir: DIRECTIONS.UP, color: '#3a86ff', name: 'clyde', mode: 'in_house', inHouse: true }
        ];

        this.ghostReleaseTimer = 0;
        this.ghostsReleased = 0;

        this.pellets = [];
        this.powerPellets = [];
        this.initPellets();

        this.frightened = false;
        this.frightenedTimer = 0;

        // NOUVEAUTÉS
        this.portals = [
            { x: 1, y: 15, targetX: 26, targetY: 15, color: '#00f5ff' },
            { x: 26, y: 15, targetX: 1, targetY: 15, color: '#00f5ff' }
        ];

        this.specialPowerUps = [];
        this.activePowerUps = [];
        this.powerUpSpawnTimer = 0;

        this.timeAttackMode = false;
        this.timeLeft = 0;
        this.timeAttackMode = false;
        this.timeLeft = 0;
        this.scoreMultiplier = 1;

        this.fruits = [];
        this.fruitSpawnTimer = 0;

        // États d'animation
        this.animationState = 'none'; // none, death, victory, ghost_eaten (aucun, mort, victoire, nfantome_mange)
        this.animationTimer = 0;
        this.deathFrame = 0;
        this.scorePopups = []; // {x, y, score, timer}

        this.setupControls();
        this.setupUI();

        this.lastTime = 0;
        this.pacmanSpeed = 150;
        this.ghostSpeed = 170;
        this.pacmanTimer = 0;
        this.ghostTimer = 0;

        // Render initial state
        this.draw();
        console.log('Initial draw complete');
    }

    initPellets() {
        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                const tile = MAZE[y][x];
                if (tile === '.') {
                    this.pellets.push({ x, y });
                } else if (tile === 'o') {
                    this.powerPellets.push({ x, y });
                }
            }
        }
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (!this.started || this.gameOver) return;

            switch (e.key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    e.preventDefault();
                    this.pacman.nextDir = DIRECTIONS.UP;
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    e.preventDefault();
                    this.pacman.nextDir = DIRECTIONS.DOWN;
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    e.preventDefault();
                    this.pacman.nextDir = DIRECTIONS.LEFT;
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    e.preventDefault();
                    this.pacman.nextDir = DIRECTIONS.RIGHT;
                    break;
                case ' ':
                    e.preventDefault();
                    this.paused = !this.paused;
                    break;
            }
        });
    }

    setupUI() {
        const startBtn = document.getElementById('startBtn');
        const restartBtn = document.getElementById('restartBtn');

        if (startBtn) {
            startBtn.addEventListener('click', () => {
                console.log('Start button clicked');
                document.getElementById('startOverlay').classList.remove('active');
                this.started = true;
                this.lastTime = performance.now();
                this.gameLoop();
            });
        } else {
            console.error('Start button not found!');
        }

        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                this.restart();
            });
        }
    }

    restart() {
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        this.pacman = { x: 14, y: 23, dir: DIRECTIONS.RIGHT, nextDir: DIRECTIONS.RIGHT, frame: 0 };
        this.pellets = [];
        this.powerPellets = [];
        this.initPellets();
        this.frightened = false;
        this.frightenedTimer = 0;
        document.getElementById('gameOverlay').classList.remove('active');
        this.updateUI();
        this.gameLoop();
    }

    isWall(x, y) {
        // Allow out-of-bounds on tunnel row (y=14)
        if (y === 14 && (x < 0 || x >= COLS)) return false;

        if (y < 0 || y >= ROWS || x < 0 || x >= COLS) return true;
        const tile = MAZE[y][x];
        return tile === '#' || tile === '-';
    }

    canMove(x, y, dir) {
        const newX = x + dir.x;
        const newY = y + dir.y;
        return !this.isWall(newX, newY);
    }

    movePacman() {
        // Try to turn
        if (this.canMove(this.pacman.x, this.pacman.y, this.pacman.nextDir)) {
            this.pacman.dir = this.pacman.nextDir;
        }

        // Move if possible
        if (this.canMove(this.pacman.x, this.pacman.y, this.pacman.dir)) {
            this.pacman.x += this.pacman.dir.x;
            this.pacman.y += this.pacman.dir.y;

            // Tunnel Wrapping (Classic Pacman)
            if (this.pacman.x < 0) this.pacman.x = COLS - 1;
            if (this.pacman.x >= COLS) this.pacman.x = 0;

            this.pacman.frame = (this.pacman.frame + 1) % 20;
        }
    }

    moveGhosts() {
        this.ghosts.forEach(ghost => {
            if (ghost.mode === 'in_house') {
                // Bounce up and down
                if (ghost.y <= 13.5 && ghost.dir === DIRECTIONS.UP) ghost.dir = DIRECTIONS.DOWN;
                if (ghost.y >= 14.5 && ghost.dir === DIRECTIONS.DOWN) ghost.dir = DIRECTIONS.UP;

                // Exit logic
                if (this.ghostsReleased > 0 && ghost.name === 'pinky' && !ghost.exiting) ghost.exiting = true;
                if (this.ghostsReleased > 1 && ghost.name === 'inky' && !ghost.exiting) ghost.exiting = true;
                if (this.ghostsReleased > 2 && ghost.name === 'clyde' && !ghost.exiting) ghost.exiting = true;

                if (ghost.exiting) {
                    const targetX = 13.5;
                    const targetY = 11;

                    if (Math.abs(ghost.x - targetX) > 0.1) {
                        ghost.x += (targetX - ghost.x > 0 ? 0.1 : -0.1);
                    } else if (Math.abs(ghost.y - targetY) > 0.1) {
                        ghost.y += (targetY - ghost.y > 0 ? 0.1 : -0.1);
                    } else {
                        ghost.mode = 'scatter';
                        ghost.inHouse = false;
                        ghost.x = Math.round(ghost.x);
                        ghost.y = Math.round(ghost.y);
                    }
                    return; // Skip normal movement
                }
            } else if (this.frightened) {
                this.moveGhostRandom(ghost);
            } else {
                this.moveGhostToTarget(ghost);
            }

            // Tunnel Wrapping for ghosts
            if (ghost.x < 0) ghost.x = COLS - 1;
            if (ghost.x >= COLS) ghost.x = 0;
        });

        // Release timer
        if (this.started) {
            this.ghostReleaseTimer++;
            if (this.ghostReleaseTimer > 100) { // Release every 1.7s
                this.ghostsReleased++;
                this.ghostReleaseTimer = 0;
            }
        }
    }

    moveGhostRandom(ghost) {
        const possibleDirs = [];
        for (const dir of Object.values(DIRECTIONS)) {
            if (this.canMove(ghost.x, ghost.y, dir) &&
                !(dir.x === -ghost.dir.x && dir.y === -ghost.dir.y)) {
                possibleDirs.push(dir);
            }
        }

        if (possibleDirs.length > 0) {
            ghost.dir = possibleDirs[Math.floor(Math.random() * possibleDirs.length)];
        }

        if (this.canMove(ghost.x, ghost.y, ghost.dir)) {
            ghost.x += ghost.dir.x;
            ghost.y += ghost.dir.y;
        }
    }

    moveGhostToTarget(ghost) {
        const target = this.getGhostTarget(ghost);
        let bestDir = ghost.dir;
        let bestDist = Infinity;

        for (const dir of Object.values(DIRECTIONS)) {
            if (this.canMove(ghost.x, ghost.y, dir) &&
                !(dir.x === -ghost.dir.x && dir.y === -ghost.dir.y)) {
                const newX = ghost.x + dir.x;
                const newY = ghost.y + dir.y;
                const dist = Math.sqrt(Math.pow(newX - target.x, 2) + Math.pow(newY - target.y, 2));

                if (dist < bestDist) {
                    bestDist = dist;
                    bestDir = dir;
                }
            }
        }

        ghost.dir = bestDir;
        if (this.canMove(ghost.x, ghost.y, ghost.dir)) {
            ghost.x += ghost.dir.x;
            ghost.y += ghost.dir.y;
        }
    }

    getGhostTarget(ghost) {
        // Force chase mode ONLY after ghosts have fully exited (y < 11)
        if (!ghost.inHouse && ghost.y < 11) {
            ghost.mode = 'chase';
        }

        if (ghost.mode === 'scatter') {
            const corners = {
                'blinky': { x: 25, y: 0 },
                'pinky': { x: 2, y: 0 },
                'inky': { x: 27, y: 30 },
                'clyde': { x: 0, y: 30 }
            };
            return corners[ghost.name];
        }

        return { x: this.pacman.x, y: this.pacman.y };
    }

    checkCollisions() {
        // Pellets
        for (let i = this.pellets.length - 1; i >= 0; i--) {
            const pellet = this.pellets[i];
            if (pellet.x === this.pacman.x && pellet.y === this.pacman.y) {
                this.pellets.splice(i, 1);
                this.score += 10 * this.scoreMultiplier;
                this.updateUI();
            }
        }

        // Power Pellets
        for (let i = this.powerPellets.length - 1; i >= 0; i--) {
            const pellet = this.powerPellets[i];
            if (pellet.x === this.pacman.x && pellet.y === this.pacman.y) {
                this.powerPellets.splice(i, 1);
                this.score += 50 * this.scoreMultiplier;
                this.frightened = true;
                this.frightenedTimer = 300;
                this.updateUI();
            }
        }

        // Portals (Removed in favor of Classic Tunnel)
        // Kept empty to avoid errors if referenced elsewhere, or removed entirely

        /* 
        this.portals.forEach(portal => {
            if (portal.x === this.pacman.x && portal.y === this.pacman.y) {
                this.pacman.x = portal.targetX;
                this.pacman.y = portal.targetY;
            }
        });
        */

        // Special Power-ups
        for (let i = this.specialPowerUps.length - 1; i >= 0; i--) {
            const powerUp = this.specialPowerUps[i];
            if (powerUp.x === this.pacman.x && powerUp.y === this.pacman.y) {
                this.activatePowerUp(powerUp.type);
                this.specialPowerUps.splice(i, 1);
            }
        }

        // Ghosts
        this.ghosts.forEach(ghost => {
            if (ghost.x === this.pacman.x && ghost.y === this.pacman.y) {
                if (this.frightened) {
                    const points = 200 * this.scoreMultiplier;
                    this.score += points;

                    // Animation: Ghost eaten
                    this.scorePopups.push({
                        x: ghost.x * TILE_SIZE,
                        y: ghost.y * TILE_SIZE,
                        score: points,
                        timer: 60
                    });

                    ghost.x = 14;
                    ghost.y = 14;
                    ghost.mode = 'in_house';
                    ghost.inHouse = true;
                    this.updateUI();
                } else {
                    const hasShield = this.activePowerUps.find(p => p.type === 'shield');
                    if (hasShield) {
                        this.activePowerUps = this.activePowerUps.filter(p => p.type !== 'shield');
                    } else {
                        this.loseLife();
                    }
                }
            }
        });

        if (this.pellets.length === 0 && this.powerPellets.length === 0) {
            this.nextLevel();
        }

        // Fruits
        for (let i = this.fruits.length - 1; i >= 0; i--) {
            const fruit = this.fruits[i];
            if (fruit.x === this.pacman.x && fruit.y === this.pacman.y) {
                this.score += fruit.points * this.scoreMultiplier;
                this.fruits.splice(i, 1);
                this.updateUI();
                // Show floating text maybe?
            }
        }


    }

    activatePowerUp(type) {
        const powerUp = { type, duration: 0, timer: 0 };

        switch (type) {
            case 'speed':
                powerUp.duration = 300;
                powerUp.timer = 300;
                this.pacmanSpeed = 100;
                break;
            case 'shield':
                powerUp.duration = 0;
                break;
            case 'multiplier':
                powerUp.duration = 600;
                powerUp.timer = 600;
                this.scoreMultiplier = 2;
                break;
        }

        this.activePowerUps.push(powerUp);
    }

    loseLife() {
        this.lives--;

        if (this.lives <= 0) {
            this.endGame();
        } else {
            // Death animation
            this.animationState = 'death';
            this.animationTimer = 90; // 1.5s
            this.deathFrame = 0;
        }
    }

    respawn() {
        this.pacman = { x: 14, y: 23, dir: DIRECTIONS.RIGHT, nextDir: DIRECTIONS.RIGHT, frame: 0 };
        this.ghosts.forEach((ghost, i) => {
            ghost.x = 12 + i;
            ghost.y = 14;
        });
        this.updateUI();
    }

    nextLevel() {
        // Victory animation
        this.animationState = 'victory';
        this.animationTimer = 120; // 2s
    }

    actualNextLevel() {
        this.level++;
        this.pellets = [];
        this.powerPellets = [];
        this.initPellets();
        this.pacman = { x: 14, y: 23, dir: DIRECTIONS.RIGHT, nextDir: DIRECTIONS.RIGHT, frame: 0 };
        this.pacmanSpeed = Math.max(100, this.pacmanSpeed - 10);
        this.ghostSpeed = Math.max(110, this.ghostSpeed - 10);
        this.updateUI();
    }

    endGame() {
        this.gameOver = true;
        const bestScore = localStorage.getItem('pacman-best') || 0;
        if (this.score > bestScore) {
            localStorage.setItem('pacman-best', this.score);
        }
        document.getElementById('overlayTitle').textContent = 'GAME OVER';
        document.getElementById('overlayScore').textContent = `Score: ${this.score}`;
        document.getElementById('gameOverlay').classList.add('active');
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('bestScore').textContent = localStorage.getItem('pacman-best') || 0;
        document.getElementById('level').textContent = this.level;

        const livesContainer = document.getElementById('lives');
        livesContainer.innerHTML = '';
        for (let i = 0; i < this.lives; i++) {
            const life = document.createElement('span');
            life.className = 'life-icon';
            life.textContent = '●';
            livesContainer.appendChild(life);
        }
    }

    update(deltaTime) {
        if (this.paused || this.gameOver) return;

        // Handle animations
        if (this.animationState !== 'none') {
            this.animationTimer--;

            if (this.animationState === 'death') {
                this.deathFrame++;
                if (this.animationTimer <= 0) {
                    this.animationState = 'none';
                    this.respawn();
                }
                return; // Pause game during death
            }

            if (this.animationState === 'victory') {
                if (this.animationTimer <= 0) {
                    this.animationState = 'none';
                    this.actualNextLevel();
                }
                return; // Pause game during victory
            }
        }

        // Update score popups
        this.scorePopups = this.scorePopups.filter(p => {
            p.timer--;
            p.y -= 0.5; // Float up
            return p.timer > 0;
        });

        this.pacmanTimer += deltaTime;
        if (this.pacmanTimer >= this.pacmanSpeed) {
            this.movePacman();
            this.pacmanTimer = 0;
        }

        this.ghostTimer += deltaTime;
        if (this.ghostTimer >= this.ghostSpeed) {
            this.moveGhosts();
            this.ghostTimer = 0;
        }

        this.checkCollisions();

        if (this.frightened) {
            this.frightenedTimer--;
            if (this.frightenedTimer <= 0) {
                this.frightened = false;
            }
        }

        // Update power-ups & fruits
        this.activePowerUps = this.activePowerUps.filter(powerUp => {
            // ... (keep existing logic)
            if (powerUp.duration > 0) {
                powerUp.timer--;
                if (powerUp.timer <= 0) {
                    if (powerUp.type === 'speed') this.pacmanSpeed = 150;
                    if (powerUp.type === 'multiplier') this.scoreMultiplier = 1;
                    return false;
                }
            }
            return true;
        });

        this.fruits = this.fruits.filter(f => {
            f.timer--;
            return f.timer > 0;
        });

        // Spawn special power-ups
        this.powerUpSpawnTimer++;
        if (this.powerUpSpawnTimer > 600 && this.specialPowerUps.length < 1) {
            this.spawnSpecialPowerUp();
            this.powerUpSpawnTimer = 0;
        }

        // Time attack mode
        if (this.timeAttackMode) {
            this.timeLeft--;
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }
        // Spawn Fruits
        this.fruitSpawnTimer++;
        if (this.fruitSpawnTimer > 1000 && this.fruits.length < 1) { // Every ~16s
            this.spawnFruit();
            this.fruitSpawnTimer = 0;
        }
    }

    spawnFruit() {
        const fruitTypes = [
            { name: 'cherry', color: '#ff0000', points: 100, symbol: '🍒' },
            { name: 'strawberry', color: '#ffb7b2', points: 300, symbol: '🍓' },
            { name: 'orange', color: '#ffbe0b', points: 500, symbol: '🍊' }
        ];
        const type = fruitTypes[Math.floor(Math.random() * fruitTypes.length)];
        // Spawn near center
        this.fruits.push({ x: 13, y: 17, ...type, timer: 600 }); // 10s duration
    }

    spawnSpecialPowerUp() {
        const types = ['speed', 'shield', 'multiplier'];
        const type = types[Math.floor(Math.random() * types.length)];

        let x, y;
        do {
            x = Math.floor(Math.random() * COLS);
            y = Math.floor(Math.random() * ROWS);
        } while (this.isWall(x, y));

        this.specialPowerUps.push({ x, y, type });
    }

    draw() {
        this.ctx.fillStyle = '#1a0033';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Maze
        this.ctx.strokeStyle = '#ff006e';
        this.ctx.lineWidth = 2;
        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                if (this.isWall(x, y)) {
                    this.ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
                }
            }
        }



        // Pellets
        this.ctx.fillStyle = '#ffffff';
        this.pellets.forEach(p => {
            this.ctx.beginPath();
            this.ctx.arc(p.x * TILE_SIZE + TILE_SIZE / 2, p.y * TILE_SIZE + TILE_SIZE / 2, 2, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // Power Pellets
        this.ctx.fillStyle = '#00f5ff';
        this.ctx.shadowColor = '#00f5ff';
        this.ctx.shadowBlur = 10;
        this.powerPellets.forEach(p => {
            this.ctx.beginPath();
            this.ctx.arc(p.x * TILE_SIZE + TILE_SIZE / 2, p.y * TILE_SIZE + TILE_SIZE / 2, 6, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.shadowBlur = 0;

        // Special Power-ups
        this.specialPowerUps.forEach(powerUp => {
            const colors = { speed: '#ffbe0b', shield: '#3a86ff', multiplier: '#8338ec' };
            const icons = { speed: '⚡', shield: '🛡️', multiplier: '✨' };

            this.ctx.fillStyle = colors[powerUp.type];
            this.ctx.shadowColor = colors[powerUp.type];
            this.ctx.shadowBlur = 15;
            this.ctx.fillRect(
                powerUp.x * TILE_SIZE + 2,
                powerUp.y * TILE_SIZE + 2,
                TILE_SIZE - 4,
                TILE_SIZE - 4
            );
            this.ctx.shadowBlur = 0;

            this.ctx.fillStyle = '#000';
            this.ctx.font = '14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(
                icons[powerUp.type],
                powerUp.x * TILE_SIZE + TILE_SIZE / 2,
                powerUp.y * TILE_SIZE + TILE_SIZE / 2
            );
        });

        // Pacman
        const px = this.pacman.x * TILE_SIZE + TILE_SIZE / 2;
        const py = this.pacman.y * TILE_SIZE + TILE_SIZE / 2;

        if (this.animationState === 'death') {
            // Death animation: closing mouth
            this.ctx.fillStyle = '#ffff00';
            this.ctx.shadowColor = '#ffff00';
            this.ctx.shadowBlur = 15;
            this.ctx.beginPath();
            const closingAngle = (this.deathFrame / 90) * Math.PI; // Close progressively
            this.ctx.arc(px, py, TILE_SIZE / 2 - 2, closingAngle, Math.PI * 2 - closingAngle);
            this.ctx.lineTo(px, py);
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        } else {
            // Normal Pacman
            this.ctx.fillStyle = '#ffff00';
            this.ctx.shadowColor = '#ffff00';
            this.ctx.shadowBlur = 15;
            this.ctx.beginPath();
            const mouthAngle = Math.abs(Math.sin(this.pacman.frame * 0.3)) * 0.4;
            let rotation = 0;
            if (this.pacman.dir === DIRECTIONS.RIGHT) rotation = 0;
            else if (this.pacman.dir === DIRECTIONS.LEFT) rotation = Math.PI;
            else if (this.pacman.dir === DIRECTIONS.UP) rotation = -Math.PI / 2;
            else if (this.pacman.dir === DIRECTIONS.DOWN) rotation = Math.PI / 2;
            this.ctx.arc(px, py, TILE_SIZE / 2 - 2, rotation + mouthAngle, rotation + Math.PI * 2 - mouthAngle);
            this.ctx.lineTo(px, py);
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        }


        // Fruits
        this.fruits.forEach(fruit => {
            this.ctx.font = '16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(
                fruit.symbol,
                fruit.x * TILE_SIZE + TILE_SIZE / 2,
                fruit.y * TILE_SIZE + TILE_SIZE / 2
            );
        });

        // Ghosts
        this.ghosts.forEach(ghost => {
            const gx = ghost.x * TILE_SIZE + TILE_SIZE / 2;
            const gy = ghost.y * TILE_SIZE + TILE_SIZE / 2;
            this.ctx.fillStyle = this.frightened ? '#0000ff' : ghost.color;
            this.ctx.shadowColor = ghost.color;
            this.ctx.shadowBlur = 10;
            this.ctx.beginPath();
            this.ctx.arc(gx, gy, TILE_SIZE / 2 - 2, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.shadowBlur = 0;

            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(gx - 3, gy - 2, 2, 0, Math.PI * 2);
            this.ctx.arc(gx + 3, gy - 2, 2, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // Score popups
        this.scorePopups.forEach(popup => {
            this.ctx.fillStyle = '#ffbe0b';
            this.ctx.font = 'bold 14px "Press Start 2P"';
            this.ctx.textAlign = 'center';
            this.ctx.shadowColor = '#ffbe0b';
            this.ctx.shadowBlur = 10;
            this.ctx.fillText(popup.score.toString(), popup.x + TILE_SIZE / 2, popup.y);
            this.ctx.shadowBlur = 0;
        });

        // Victory flash
        if (this.animationState === 'victory') {
            if (Math.floor(this.animationTimer / 10) % 2 === 0) {
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            }
        }
    }

    gameLoop(timestamp = 0) {
        if (!this.started) return;

        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.update(deltaTime);
        this.draw();

        requestAnimationFrame((t) => this.gameLoop(t));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, creating game...');
    try {
        const game = new Game();
        console.log('Game created successfully!', game);
    } catch (error) {
        console.error('Error creating game:', error);
    }
});

// Fallback in case DOMContentLoaded doesn't fire
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    console.log('Document already loaded, creating game immediately...');
    setTimeout(() => {
        try {
            new Game();
        } catch (error) {
            console.error('Error in fallback game creation:', error);
        }
    }, 100);
}
