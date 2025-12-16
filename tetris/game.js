const COLS = 10;
const ROWS = 20;
const CELL_SIZE = 30;
const COLORS = {
    I: 'hsl(180, 100%, 50%)',
    O: 'hsl(50, 100%, 50%)',
    T: 'hsl(280, 100%, 60%)',
    S: 'hsl(120, 100%, 50%)',
    Z: 'hsl(0, 100%, 50%)',
    J: 'hsl(220, 100%, 55%)',
    L: 'hsl(30, 100%, 55%)'
};

const SHAPES = {
    I: [[1, 1, 1, 1]],
    O: [[1, 1], [1, 1]],
    T: [[0, 1, 0], [1, 1, 1]],
    S: [[0, 1, 1], [1, 1, 0]],
    Z: [[1, 1, 0], [0, 1, 1]],
    J: [[1, 0, 0], [1, 1, 1]],
    L: [[0, 0, 1], [1, 1, 1]]
};

class Piece {
    constructor(type) {
        this.type = type;
        this.shape = JSON.parse(JSON.stringify(SHAPES[type]));
        this.x = Math.floor(COLS / 2) - Math.floor(SHAPES[type][0].length / 2);
        this.y = 0;
        this.color = COLORS[type];
    }

    clone() {
        const cloned = new Piece(this.type);
        cloned.x = this.x;
        cloned.y = this.y;
        cloned.shape = JSON.parse(JSON.stringify(this.shape));
        return cloned;
    }

    rotate() {
        const N = this.shape.length;
        const M = this.shape[0].length;
        const rotated = Array(M).fill(null).map(() => Array(N).fill(0));

        for (let i = 0; i < N; i++) {
            for (let j = 0; j < M; j++) {
                rotated[j][N - 1 - i] = this.shape[i][j];
            }
        }

        return rotated;
    }
}

class PieceFactory {
    static createRandom() {
        const types = Object.keys(SHAPES);
        const type = types[Math.floor(Math.random() * types.length)];
        return new Piece(type);
    }

    static createByType(type) {
        return new Piece(type);
    }
}

class Grid {
    constructor() {
        this.cells = Array(ROWS).fill(null).map(() => Array(COLS).fill(0));
    }

    reset() {
        this.cells = Array(ROWS).fill(null).map(() => Array(COLS).fill(0));
    }

    isValidPosition(piece) {
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    const newX = piece.x + x;
                    const newY = piece.y + y;

                    if (newX < 0 || newX >= COLS || newY >= ROWS) {
                        return false;
                    }

                    if (newY >= 0 && this.cells[newY][newX]) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    lockPiece(piece) {
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    const gridY = piece.y + y;
                    const gridX = piece.x + x;

                    if (gridY >= 0) {
                        this.cells[gridY][gridX] = piece.color;
                    }
                }
            }
        }
    }

    getCompletedRows() {
        const completedRows = [];
        for (let y = ROWS - 1; y >= 0; y--) {
            if (this.cells[y].every(cell => cell !== 0)) {
                completedRows.push(y);
            }
        }
        return completedRows;
    }

    clearRows(rows) {
        rows.forEach(row => {
            this.cells.splice(row, 1);
            this.cells.unshift(Array(COLS).fill(0));
        });
    }

    getGhostPiecePosition(piece) {
        const ghost = piece.clone();
        while (this.isValidPosition(ghost)) {
            ghost.y++;
        }
        ghost.y--;
        return ghost;
    }
}

class ScoreManager {
    constructor() {
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.highScore = parseInt(localStorage.getItem('tetrisHighScore')) || 0;
    }

    reset() {
        this.score = 0;
        this.lines = 0;
        this.level = 1;
    }

    addLinesCleared(count) {
        const lineScores = [0, 100, 300, 500, 800];
        this.lines += count;

        // Get combo multiplier
        const multiplier = typeof comboTracker !== 'undefined' ? comboTracker.addClear(count) : 1;

        // Apply combo multiplier to score
        this.score += Math.floor(lineScores[count] * this.level * multiplier);

        // Trigger glitch effect
        if (typeof glitchEffect !== 'undefined') {
            glitchEffect.triggerOnLineClear(count);
        }

        const newLevel = Math.floor(this.lines / 10) + 1;
        return newLevel > this.level ? newLevel : null;
    }

    addSoftDropBonus() {
        this.score += 1;
    }

    addHardDropBonus(distance) {
        this.score += distance * 2;
    }

    updateHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('tetrisHighScore', this.highScore);
            return true;
        }
        return false;
    }

    getDropInterval() {
        // Use mode manager if available, otherwise use classic mode
        if (typeof modeManager !== 'undefined') {
            return modeManager.getSpeed(this.level);
        }
        return Math.max(100, 1000 - (this.level - 1) * 50);
    }
}

class Renderer {
    constructor(gameCanvas, nextCanvas, holdCanvas) {
        this.gameCtx = gameCanvas.getContext('2d');
        this.nextCtx = nextCanvas.getContext('2d');
        this.holdCtx = holdCanvas.getContext('2d');
        this.gameCanvas = gameCanvas;
        this.nextCanvas = nextCanvas;
        this.holdCanvas = holdCanvas;
    }

    drawGrid(grid, currentPiece, shakeOffset) {
        this.gameCtx.save();
        this.gameCtx.translate(shakeOffset.x, shakeOffset.y);

        this.gameCtx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.gameCtx.fillRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);

        this.drawGridLines();
        this.drawLockedPieces(grid);

        if (currentPiece) {
            this.drawGhostPiece(grid, currentPiece);
            this.drawPiece(this.gameCtx, currentPiece, currentPiece.x, currentPiece.y);
        }

        this.gameCtx.restore();
    }

    drawGridLines() {
        this.gameCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.gameCtx.lineWidth = 1;

        for (let x = 0; x <= COLS; x++) {
            this.gameCtx.beginPath();
            this.gameCtx.moveTo(x * CELL_SIZE, 0);
            this.gameCtx.lineTo(x * CELL_SIZE, ROWS * CELL_SIZE);
            this.gameCtx.stroke();
        }

        for (let y = 0; y <= ROWS; y++) {
            this.gameCtx.beginPath();
            this.gameCtx.moveTo(0, y * CELL_SIZE);
            this.gameCtx.lineTo(COLS * CELL_SIZE, y * CELL_SIZE);
            this.gameCtx.stroke();
        }
    }

    drawLockedPieces(grid) {
        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                if (grid.cells[y][x]) {
                    this.drawCell(this.gameCtx, x, y, grid.cells[y][x]);
                }
            }
        }
    }

    drawGhostPiece(grid, piece) {
        const ghost = grid.getGhostPiecePosition(piece);
        const shape = ghost.shape;

        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const drawX = (ghost.x + x) * CELL_SIZE;
                    const drawY = (ghost.y + y) * CELL_SIZE;

                    this.gameCtx.fillStyle = ghost.color + '30';
                    this.gameCtx.fillRect(drawX + 1, drawY + 1, CELL_SIZE - 2, CELL_SIZE - 2);
                    this.gameCtx.strokeStyle = ghost.color + '60';
                    this.gameCtx.lineWidth = 2;
                    this.gameCtx.strokeRect(drawX + 2, drawY + 2, CELL_SIZE - 4, CELL_SIZE - 4);
                }
            }
        }
    }

    drawCell(ctx, x, y, color) {
        const drawX = x * CELL_SIZE;
        const drawY = y * CELL_SIZE;

        ctx.fillStyle = color;
        ctx.fillRect(drawX + 1, drawY + 1, CELL_SIZE - 2, CELL_SIZE - 2);

        const gradient = ctx.createLinearGradient(drawX, drawY, drawX + CELL_SIZE, drawY + CELL_SIZE);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
        ctx.fillStyle = gradient;
        ctx.fillRect(drawX + 1, drawY + 1, CELL_SIZE - 2, CELL_SIZE - 2);

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(drawX + 2, drawY + 2, CELL_SIZE - 4, CELL_SIZE - 4);
    }

    drawPiece(ctx, piece, offsetX, offsetY) {
        const shape = piece.shape;
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    this.drawCell(ctx, offsetX + x, offsetY + y, piece.color);
                }
            }
        }
    }

    drawPreviewPiece(piece, isNext = true) {
        const ctx = isNext ? this.nextCtx : this.holdCtx;
        const canvas = isNext ? this.nextCanvas : this.holdCanvas;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!piece) return;

        const shape = piece.shape || SHAPES[piece];
        const cellSize = 25;
        const offsetX = (canvas.width - shape[0].length * cellSize) / 2;
        const offsetY = (canvas.height - shape.length * cellSize) / 2;

        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const drawX = offsetX + x * cellSize;
                    const drawY = offsetY + y * cellSize;

                    const color = piece.color || COLORS[piece];
                    ctx.fillStyle = color;
                    ctx.fillRect(drawX, drawY, cellSize - 2, cellSize - 2);

                    const gradient = ctx.createLinearGradient(drawX, drawY, drawX + cellSize, drawY + cellSize);
                    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
                    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
                    ctx.fillStyle = gradient;
                    ctx.fillRect(drawX, drawY, cellSize - 2, cellSize - 2);
                }
            }
        }
    }
}

class InputHandler {
    constructor(game) {
        this.game = game;
        this.setupListeners();
    }

    setupListeners() {
        document.getElementById('startButton').addEventListener('click', () => this.game.startGame());
        document.getElementById('restartButton').addEventListener('click', () => this.game.startGame());
        document.getElementById('menuButton').addEventListener('click', () => this.game.showMenu());
        document.getElementById('pauseButton').addEventListener('click', () => this.game.togglePause());
        document.getElementById('quitButton').addEventListener('click', () => this.game.showMenu());

        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        document.getElementById('leftBtn').addEventListener('click', () => this.game.move(-1));
        document.getElementById('rightBtn').addEventListener('click', () => this.game.move(1));
        document.getElementById('downBtn').addEventListener('click', () => this.game.moveDown());
        document.getElementById('rotateBtn').addEventListener('click', () => this.game.rotate());
        document.getElementById('dropBtn').addEventListener('click', () => this.game.hardDrop());
        document.getElementById('holdBtn').addEventListener('click', () => this.game.hold());
    }

    handleKeyPress(e) {
        if (this.game.gameState !== 'playing' || this.game.paused) {
            if (e.key === 'p' || e.key === 'P') {
                this.game.togglePause();
            }
            return;
        }

        const actions = {
            'ArrowLeft': () => this.game.move(-1),
            'ArrowRight': () => this.game.move(1),
            'ArrowDown': () => this.game.moveDown(),
            'ArrowUp': () => this.game.rotate(),
            ' ': () => this.game.hardDrop(),
            'c': () => this.game.hold(),
            'C': () => this.game.hold(),
            'p': () => this.game.togglePause(),
            'P': () => this.game.togglePause(),
            'Escape': () => this.game.showMenu()
        };

        const action = actions[e.key];
        if (action) {
            e.preventDefault();
            action();
        }
    }
}

class UIManager {
    updateScore(scoreManager) {
        document.getElementById('score').textContent = scoreManager.score.toLocaleString();
        document.getElementById('lines').textContent = scoreManager.lines;
        document.getElementById('level').textContent = scoreManager.level;
    }

    updateHighScore(highScore) {
        document.getElementById('highScoreDisplay').textContent = highScore.toLocaleString();
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    showOverlay(overlayId, show = true) {
        const overlay = document.getElementById(overlayId);
        if (show) {
            overlay.classList.add('active');
        } else {
            overlay.classList.remove('active');
        }
    }

    setFinalScore(score) {
        document.getElementById('finalScore').textContent = score.toLocaleString();
    }
}

class TetrisGame {
    constructor() {
        this.grid = new Grid();
        this.scoreManager = new ScoreManager();
        this.renderer = new Renderer(
            document.getElementById('gameCanvas'),
            document.getElementById('nextCanvas'),
            document.getElementById('holdCanvas')
        );
        this.uiManager = new UIManager();
        this.inputHandler = new InputHandler(this);

        this.particleSystem = new ParticleSystem(document.getElementById('particleCanvas'));
        this.flashEffect = new FlashEffect();
        this.shakeEffect = new ShakeEffect();

        this.currentPiece = null;
        this.nextPiece = null;
        this.holdPiece = null;
        this.canHold = true;
        this.gameOver = false;
        this.paused = false;
        this.gameState = 'menu';
        this.lastDropTime = 0;
        this.animationId = null;

        this.init();
    }

    init() {
        this.uiManager.updateHighScore(this.scoreManager.highScore);
        this.startAmbientEffects();
    }

    startGame() {
        this.grid.reset();
        this.scoreManager.reset();
        this.currentPiece = PieceFactory.createRandom();
        this.nextPiece = PieceFactory.createRandom();
        this.holdPiece = null;
        this.canHold = true;
        this.gameOver = false;
        this.paused = false;
        this.gameState = 'playing';

        this.uiManager.updateScore(this.scoreManager);
        this.uiManager.showScreen('gameScreen');
        this.uiManager.showOverlay('pauseOverlay', false);
        this.uiManager.showOverlay('gameOverOverlay', false);

        this.lastDropTime = Date.now();
        this.gameLoop();
    }

    move(dir) {
        this.currentPiece.x += dir;
        if (!this.grid.isValidPosition(this.currentPiece)) {
            this.currentPiece.x -= dir;
        }
    }

    moveDown() {
        this.currentPiece.y++;
        if (!this.grid.isValidPosition(this.currentPiece)) {
            this.currentPiece.y--;
            this.lockPiece();
        } else {
            this.scoreManager.addSoftDropBonus();
        }
    }

    hardDrop() {
        let dropDistance = 0;
        while (this.grid.isValidPosition(this.currentPiece)) {
            this.currentPiece.y++;
            dropDistance++;
        }
        this.currentPiece.y--;
        this.scoreManager.addHardDropBonus(dropDistance);
        this.lockPiece();
        this.shakeEffect.trigger(5, 200);
    }

    rotate() {
        const originalShape = this.currentPiece.shape;
        this.currentPiece.shape = this.currentPiece.rotate();

        if (!this.grid.isValidPosition(this.currentPiece)) {
            this.currentPiece.x++;
            if (!this.grid.isValidPosition(this.currentPiece)) {
                this.currentPiece.x -= 2;
                if (!this.grid.isValidPosition(this.currentPiece)) {
                    this.currentPiece.x++;
                    this.currentPiece.shape = originalShape;
                }
            }
        }
    }

    hold() {
        if (!this.canHold) return;

        if (this.holdPiece === null) {
            this.holdPiece = this.currentPiece.type;
            this.currentPiece = this.nextPiece;
            this.nextPiece = PieceFactory.createRandom();
        } else {
            const temp = this.holdPiece;
            this.holdPiece = this.currentPiece.type;
            this.currentPiece = PieceFactory.createByType(temp);
        }

        this.canHold = false;
        this.renderer.drawPreviewPiece(this.holdPiece, false);
    }

    lockPiece() {
        this.grid.lockPiece(this.currentPiece);

        const centerX = document.getElementById('gameCanvas').offsetLeft +
            (this.currentPiece.x + this.currentPiece.shape[0].length / 2) * CELL_SIZE;
        const centerY = document.getElementById('gameCanvas').offsetTop +
            (this.currentPiece.y + this.currentPiece.shape.length / 2) * CELL_SIZE;
        this.particleSystem.createExplosion(centerX, centerY, this.currentPiece.color, 15);

        this.clearLines();

        this.currentPiece = this.nextPiece;
        this.nextPiece = PieceFactory.createRandom();
        this.canHold = true;

        if (!this.grid.isValidPosition(this.currentPiece)) {
            this.endGame();
        }

        this.renderer.drawPreviewPiece(this.nextPiece, true);
    }

    clearLines() {
        const completedRows = this.grid.getCompletedRows();

        if (completedRows.length > 0) {
            completedRows.forEach(row => {
                const color = this.grid.cells[row][0];
                this.particleSystem.createLineClearEffect(
                    row,
                    document.getElementById('gameCanvas').offsetLeft,
                    document.getElementById('gameCanvas').offsetTop,
                    CELL_SIZE,
                    color
                );
            });

            this.flashEffect.trigger('rgba(255, 255, 255, 0.3)', 200);
            this.shakeEffect.trigger(8, 300);

            this.grid.clearRows(completedRows);

            const newLevel = this.scoreManager.addLinesCleared(completedRows.length);
            if (newLevel) {
                this.scoreManager.level = newLevel;
                this.particleSystem.createLevelUpEffect();
                this.flashEffect.trigger('rgba(138, 43, 226, 0.4)', 400);
            }

            this.uiManager.updateScore(this.scoreManager);
        }
    }

    togglePause() {
        if (this.gameState !== 'playing') return;

        this.paused = !this.paused;
        this.uiManager.showOverlay('pauseOverlay', this.paused);

        if (!this.paused) {
            this.lastDropTime = Date.now();
        }
    }

    endGame() {
        this.gameOver = true;
        this.gameState = 'gameOver';

        if (this.scoreManager.updateHighScore()) {
            this.uiManager.updateHighScore(this.scoreManager.highScore);
        }

        this.uiManager.setFinalScore(this.scoreManager.score);
        this.uiManager.showOverlay('gameOverOverlay', true);

        this.particleSystem.createLevelUpEffect();
        this.flashEffect.trigger('rgba(255, 0, 0, 0.3)', 500);
    }

    showMenu() {
        this.gameState = 'menu';
        this.uiManager.showScreen('startScreen');
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    startAmbientEffects() {
        const animate = () => {
            this.particleSystem.createAmbientParticles();
            this.particleSystem.update();
            requestAnimationFrame(animate);
        };
        animate();
    }

    gameLoop() {
        if (this.gameState !== 'playing') return;

        const now = Date.now();
        const deltaTime = now - this.lastDropTime;

        if (!this.paused && deltaTime > this.scoreManager.getDropInterval()) {
            this.moveDown();
            this.lastDropTime = now;
        }

        this.renderer.drawGrid(this.grid, this.currentPiece, this.shakeEffect.getOffset());
        this.flashEffect.render(this.renderer.gameCtx, this.renderer.gameCanvas.width, this.renderer.gameCanvas.height);
        this.particleSystem.update();

        this.animationId = requestAnimationFrame(() => this.gameLoop());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TetrisGame();
});
