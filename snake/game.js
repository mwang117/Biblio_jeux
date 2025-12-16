const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;

class Vector2 {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    equals(other) {
        return this.x === other.x && this.y === other.y;
    }

    add(other) {
        return new Vector2(this.x + other.x, this.y + other.y);
    }
}

class Snake {
    constructor(startPos) {
        this.body = [startPos];
        this.direction = new Vector2(1, 0);
        this.nextDirection = new Vector2(1, 0);
        this.growing = false;
        this.hasShield = false;
    }

    move() {
        this.direction = this.nextDirection;
        const newHead = this.body[0].add(this.direction);
        this.body.unshift(newHead);

        if (!this.growing) {
            this.body.pop();
        } else {
            this.growing = false;
        }
    }

    grow() {
        this.growing = true;
    }

    setDirection(newDirection) {
        if (newDirection.x !== -this.direction.x || newDirection.y !== -this.direction.y) {
            this.nextDirection = newDirection;
        }
    }

    getHead() {
        return this.body[0];
    }

    checkSelfCollision() {
        const head = this.getHead();
        for (let i = 1; i < this.body.length; i++) {
            if (head.equals(this.body[i])) {
                return true;
            }
        }
        return false;
    }
}

class Food {
    constructor(position) {
        this.position = position;
        this.pulsePhase = 0;
    }

    update() {
        this.pulsePhase += 0.1;
    }

    getPulseScale() {
        return 1 + Math.sin(this.pulsePhase) * 0.2;
    }
}

class PowerUp {
    constructor(position, type) {
        this.position = position;
        this.type = type;
        this.duration = this.getDuration();
        this.active = false;
        this.timeLeft = 0;
    }

    getDuration() {
        const durations = {
            'speed': 5000,
            'slow': 5000,
            'multiplier': 10000,
            'shield': 0
        };
        return durations[this.type] || 5000;
    }

    activate() {
        this.active = true;
        this.timeLeft = this.duration;
    }

    update(deltaTime) {
        if (this.active && this.duration > 0) {
            this.timeLeft -= deltaTime;
            if (this.timeLeft <= 0) {
                this.active = false;
                return true;
            }
        }
        return false;
    }

    getColor() {
        const colors = {
            'speed': '#ffff00',
            'slow': '#0080ff',
            'multiplier': '#8000ff',
            'shield': '#00ffff'
        };
        return colors[this.type] || '#ffffff';
    }

    getIcon() {
        const icons = {
            'speed': '⚡',
            'slow': '🐌',
            'multiplier': '✨',
            'shield': '🛡️'
        };
        return icons[this.type] || '?';
    }
}

class Grid {
    constructor(size, mode) {
        this.size = size;
        this.mode = mode;
        this.obstacles = [];
        if (mode === 'maze') {
            this.generateObstacles();
        }
    }

    generateObstacles() {
        const count = Math.floor(this.size * this.size * 0.1);
        for (let i = 0; i < count; i++) {
            const pos = new Vector2(
                Math.floor(Math.random() * this.size),
                Math.floor(Math.random() * this.size)
            );
            if (!this.isObstacle(pos)) {
                this.obstacles.push(pos);
            }
        }
    }

    isObstacle(pos) {
        return this.obstacles.some(obs => obs.equals(pos));
    }

    isOutOfBounds(pos) {
        return pos.x < 0 || pos.x >= this.size || pos.y < 0 || pos.y >= this.size;
    }

    wrapPosition(pos) {
        return new Vector2(
            (pos.x + this.size) % this.size,
            (pos.y + this.size) % this.size
        );
    }

    getRandomPosition(avoid = []) {
        let pos;
        let attempts = 0;
        do {
            pos = new Vector2(
                Math.floor(Math.random() * this.size),
                Math.floor(Math.random() * this.size)
            );
            attempts++;
        } while ((avoid.some(p => p.equals(pos)) || this.isObstacle(pos)) && attempts < 100);
        return pos;
    }
}

class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.canvas.width = GRID_SIZE * CELL_SIZE;
        this.canvas.height = GRID_SIZE * CELL_SIZE;
    }

    clear() {
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(0, 255, 0, 0.1)';
        this.ctx.lineWidth = 1;

        for (let i = 0; i <= GRID_SIZE; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * CELL_SIZE, 0);
            this.ctx.lineTo(i * CELL_SIZE, this.canvas.height);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(0, i * CELL_SIZE);
            this.ctx.lineTo(this.canvas.width, i * CELL_SIZE);
            this.ctx.stroke();
        }
    }

    drawSnake(snake) {
        snake.body.forEach((segment, index) => {
            const x = segment.x * CELL_SIZE;
            const y = segment.y * CELL_SIZE;

            const isHead = index === 0;
            const gradient = this.ctx.createLinearGradient(x, y, x + CELL_SIZE, y + CELL_SIZE);

            if (isHead) {
                gradient.addColorStop(0, '#00ff00');
                gradient.addColorStop(1, '#00cc00');
            } else {
                const alpha = 1 - (index / snake.body.length) * 0.5;
                gradient.addColorStop(0, `rgba(0, 255, 0, ${alpha})`);
                gradient.addColorStop(1, `rgba(0, 200, 0, ${alpha})`);
            }

            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);

            if (isHead) {
                this.ctx.shadowColor = '#00ff00';
                this.ctx.shadowBlur = 15;
                this.ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
                this.ctx.shadowBlur = 0;
            }
        });
    }

    drawFood(food) {
        const x = food.position.x * CELL_SIZE + CELL_SIZE / 2;
        const y = food.position.y * CELL_SIZE + CELL_SIZE / 2;
        const scale = food.getPulseScale();
        const radius = (CELL_SIZE / 2 - 2) * scale;

        this.ctx.fillStyle = '#ff00ff';
        this.ctx.shadowColor = '#ff00ff';
        this.ctx.shadowBlur = 20;

        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.shadowBlur = 0;
    }

    drawPowerUp(powerUp) {
        const x = powerUp.position.x * CELL_SIZE;
        const y = powerUp.position.y * CELL_SIZE;

        this.ctx.fillStyle = powerUp.getColor();
        this.ctx.shadowColor = powerUp.getColor();
        this.ctx.shadowBlur = 15;

        this.ctx.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);

        this.ctx.shadowBlur = 0;

        this.ctx.fillStyle = '#000000';
        this.ctx.font = `${CELL_SIZE - 6}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(powerUp.getIcon(), x + CELL_SIZE / 2, y + CELL_SIZE / 2);
    }

    drawObstacles(obstacles) {
        this.ctx.fillStyle = '#ff0000';
        obstacles.forEach(obs => {
            const x = obs.x * CELL_SIZE;
            const y = obs.y * CELL_SIZE;
            this.ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        });
    }
}

class InputHandler {
    constructor(game) {
        this.game = game;
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }

    handleKeyPress(event) {
        const key = event.key.toLowerCase();

        switch (key) {
            case 'arrowup':
            case 'w':
                event.preventDefault();
                this.game.snake.setDirection(new Vector2(0, -1));
                break;
            case 'arrowdown':
            case 's':
                event.preventDefault();
                this.game.snake.setDirection(new Vector2(0, 1));
                break;
            case 'arrowleft':
            case 'a':
                event.preventDefault();
                this.game.snake.setDirection(new Vector2(-1, 0));
                break;
            case 'arrowright':
            case 'd':
                event.preventDefault();
                this.game.snake.setDirection(new Vector2(1, 0));
                break;
            case ' ':
                event.preventDefault();
                this.game.togglePause();
                break;
            case 'r':
                event.preventDefault();
                if (this.game.gameOver) {
                    this.game.restart();
                }
                break;
        }
    }
}

class GameManager {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.renderer = new Renderer(this.canvas);
        this.inputHandler = new InputHandler(this);

        this.mode = 'classic';
        this.snake = null;
        this.food = null;
        this.powerUp = null;
        this.activePowerUps = [];
        this.grid = null;

        this.score = 0;
        this.bestScore = this.loadBestScore();
        this.speed = INITIAL_SPEED;
        this.baseSpeed = INITIAL_SPEED;
        this.gameOver = false;
        this.paused = false;
        this.started = false;

        this.lastTime = 0;
        this.accumulator = 0;

        this.setupUI();
        this.updateScoreDisplay();
    }

    setupUI() {
        const modeButtons = document.querySelectorAll('.mode-btn');
        modeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.mode = btn.dataset.mode;
                this.start();
            });
        });

        const restartBtn = document.getElementById('restartBtn');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => this.restart());
        }
    }

    start() {
        document.getElementById('startOverlay').classList.remove('active');

        this.snake = new Snake(new Vector2(Math.floor(GRID_SIZE / 2), Math.floor(GRID_SIZE / 2)));
        this.grid = new Grid(GRID_SIZE, this.mode);
        this.food = new Food(this.grid.getRandomPosition(this.snake.body));
        this.powerUp = null;
        this.activePowerUps = [];

        this.score = 0;
        this.gameOver = false;
        this.paused = false;
        this.started = true;

        this.baseSpeed = this.mode === 'speed' ? INITIAL_SPEED / 2 : INITIAL_SPEED;
        this.speed = this.baseSpeed;

        this.updateScoreDisplay();
        this.updateModeDisplay();

        this.lastTime = performance.now();
        this.gameLoop(this.lastTime);
    }

    restart() {
        document.getElementById('gameOverlay').classList.remove('active');
        this.start();
    }

    togglePause() {
        if (!this.started || this.gameOver) return;
        this.paused = !this.paused;
    }

    gameLoop(currentTime) {
        if (this.gameOver) return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        if (!this.paused) {
            this.accumulator += deltaTime;

            while (this.accumulator >= this.speed) {
                this.update(this.speed);
                this.accumulator -= this.speed;
            }
        }

        this.render();
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    update(deltaTime) {
        this.snake.move();

        let head = this.snake.getHead();

        if (this.mode === 'infinite') {
            head = this.grid.wrapPosition(head);
            this.snake.body[0] = head;
        } else if (this.grid.isOutOfBounds(head)) {
            this.endGame();
            return;
        }

        if (this.grid.isObstacle(head)) {
            if (this.snake.hasShield) {
                this.snake.hasShield = false;
            } else {
                this.endGame();
                return;
            }
        }

        if (this.snake.checkSelfCollision()) {
            if (this.snake.hasShield) {
                this.snake.hasShield = false;
            } else {
                this.endGame();
                return;
            }
        }

        if (head.equals(this.food.position)) {
            this.snake.grow();
            const multiplier = this.getScoreMultiplier();
            this.score += 10 * multiplier;
            this.updateScoreDisplay();

            this.food = new Food(this.grid.getRandomPosition(this.snake.body));

            if (Math.random() < 0.15 && !this.powerUp) {
                this.spawnPowerUp();
            }
        }

        if (this.powerUp && head.equals(this.powerUp.position)) {
            this.collectPowerUp(this.powerUp);
            this.powerUp = null;
        }

        this.activePowerUps = this.activePowerUps.filter(pu => {
            const expired = pu.update(deltaTime);
            if (expired) {
                this.onPowerUpExpired(pu);
            }
            return !expired;
        });

        this.food.update();
    }

    spawnPowerUp() {
        const types = ['speed', 'slow', 'multiplier', 'shield'];
        const type = types[Math.floor(Math.random() * types.length)];
        this.powerUp = new PowerUp(this.grid.getRandomPosition([...this.snake.body, this.food.position]), type);
    }

    collectPowerUp(powerUp) {
        powerUp.activate();
        this.activePowerUps.push(powerUp);

        switch (powerUp.type) {
            case 'speed':
                this.speed = this.baseSpeed / 2;
                break;
            case 'slow':
                this.speed = this.baseSpeed * 2;
                break;
            case 'shield':
                this.snake.hasShield = true;
                break;
        }
    }

    onPowerUpExpired(powerUp) {
        switch (powerUp.type) {
            case 'speed':
            case 'slow':
                this.speed = this.baseSpeed;
                break;
        }
    }

    getScoreMultiplier() {
        const multiplierPowerUp = this.activePowerUps.find(pu => pu.type === 'multiplier' && pu.active);
        return multiplierPowerUp ? 2 : 1;
    }

    render() {
        this.renderer.clear();
        this.renderer.drawGrid();

        if (this.grid.obstacles.length > 0) {
            this.renderer.drawObstacles(this.grid.obstacles);
        }

        if (this.food) {
            this.renderer.drawFood(this.food);
        }

        if (this.powerUp) {
            this.renderer.drawPowerUp(this.powerUp);
        }

        if (this.snake) {
            this.renderer.drawSnake(this.snake);
        }
    }

    endGame() {
        this.gameOver = true;

        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            this.saveBestScore();
        }

        document.getElementById('overlayTitle').textContent = 'GAME OVER';
        document.getElementById('overlayScore').textContent = `Score: ${this.score}`;
        document.getElementById('gameOverlay').classList.add('active');

        if (typeof leaderboardManager !== 'undefined') {
            if (leaderboardManager.isHighScore(this.score)) {
                const rank = leaderboardManager.addScore(this.score, this.mode);
                if (rank) {
                    leaderboardManager.promptForName(this.score, this.mode);
                }
            }
        }
    }

    updateScoreDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('bestScore').textContent = this.bestScore;
    }

    updateModeDisplay() {
        const modeLabels = {
            'classic': 'Classic',
            'speed': 'Speed',
            'maze': 'Maze',
            'infinite': 'Infinite'
        };
        document.getElementById('currentMode').textContent = modeLabels[this.mode] || this.mode;
    }

    loadBestScore() {
        const saved = localStorage.getItem('snake-best-score');
        return saved ? parseInt(saved) : 0;
    }

    saveBestScore() {
        localStorage.setItem('snake-best-score', this.bestScore.toString());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new GameManager();
});
