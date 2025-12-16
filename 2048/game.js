class Tile {
    constructor(position, value) {
        this.position = position;
        this.value = value;
        this.previousPosition = null;
        this.mergedFrom = null;
    }

    savePosition() {
        this.previousPosition = { x: this.position.x, y: this.position.y };
    }

    updatePosition(position) {
        this.position = position;
    }
}

class Grid {
    constructor(size) {
        this.size = size;
        this.cells = this.empty();
    }

    empty() {
        const cells = [];
        for (let x = 0; x < this.size; x++) {
            const row = cells[x] = [];
            for (let y = 0; y < this.size; y++) {
                row.push(null);
            }
        }
        return cells;
    }

    randomAvailableCell() {
        const cells = this.availableCells();
        if (cells.length) {
            return cells[Math.floor(Math.random() * cells.length)];
        }
    }

    availableCells() {
        const cells = [];
        this.eachCell((x, y, tile) => {
            if (!tile) {
                cells.push({ x, y });
            }
        });
        return cells;
    }

    eachCell(callback) {
        for (let x = 0; x < this.size; x++) {
            for (let y = 0; y < this.size; y++) {
                callback(x, y, this.cells[x][y]);
            }
        }
    }

    cellsAvailable() {
        return !!this.availableCells().length;
    }

    cellAvailable(cell) {
        return !this.cellOccupied(cell);
    }

    cellOccupied(cell) {
        return !!this.cellContent(cell);
    }

    cellContent(cell) {
        if (this.withinBounds(cell)) {
            return this.cells[cell.x][cell.y];
        }
        return null;
    }

    insertTile(tile) {
        this.cells[tile.position.x][tile.position.y] = tile;
    }

    removeTile(tile) {
        this.cells[tile.position.x][tile.position.y] = null;
    }

    withinBounds(position) {
        return position.x >= 0 && position.x < this.size &&
            position.y >= 0 && position.y < this.size;
    }
}

class StorageManager {
    constructor() {
        this.bestScoreKey = '2048-bestScore';
        this.gameStateKey = '2048-gameState';
    }

    getBestScore() {
        return parseInt(localStorage.getItem(this.bestScoreKey)) || 0;
    }

    setBestScore(score) {
        localStorage.setItem(this.bestScoreKey, score);
    }

    getGameState() {
        const stateJSON = localStorage.getItem(this.gameStateKey);
        return stateJSON ? JSON.parse(stateJSON) : null;
    }

    setGameState(gameState) {
        localStorage.setItem(this.gameStateKey, JSON.stringify(gameState));
    }

    clearGameState() {
        localStorage.removeItem(this.gameStateKey);
    }
}

class Renderer {
    constructor() {
        this.tileContainer = document.getElementById('tileContainer');
        this.scoreContainer = document.getElementById('score');
        this.bestScoreContainer = document.getElementById('bestScore');
        this.messageContainer = document.getElementById('gameMessage');
        this.messageTitle = document.getElementById('messageTitle');
        this.messageText = document.getElementById('messageText');
    }

    updateScore(score) {
        this.clearContainer(this.scoreContainer);
        this.scoreContainer.textContent = score;
    }

    updateBestScore(bestScore) {
        this.clearContainer(this.bestScoreContainer);
        this.bestScoreContainer.textContent = bestScore;
    }

    clearContainer(container) {
        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }
    }

    addTile(tile) {
        const wrapper = document.createElement('div');
        const inner = document.createElement('div');
        const position = tile.previousPosition || tile.position;
        const positionClass = this.positionClass(position);

        const classes = ['tile', `tile-${tile.value}`, positionClass];

        this.applyClasses(wrapper, classes);
        inner.textContent = tile.value;

        if (tile.previousPosition) {
            window.requestAnimationFrame(() => {
                classes[2] = this.positionClass(tile.position);
                this.applyClasses(wrapper, classes);
            });
        } else if (tile.mergedFrom) {
            classes.push('tile-merged');
            this.applyClasses(wrapper, classes);

            tile.mergedFrom.forEach(merged => {
                this.addTile(merged);
            });
        } else {
            classes.push('tile-new');
            this.applyClasses(wrapper, classes);
        }

        wrapper.appendChild(inner);
        this.tileContainer.appendChild(wrapper);
    }

    applyClasses(element, classes) {
        element.setAttribute('class', classes.join(' '));
    }

    positionClass(position) {
        return `tile-position-${position.x}-${position.y}`;
    }

    clearTiles() {
        this.clearContainer(this.tileContainer);
    }

    showMessage(won) {
        const type = won ? 'game-won' : 'game-over';
        this.messageTitle.textContent = won ? 'Victoire !' : 'Game Over !';
        this.messageText.textContent = won ? 'Vous avez atteint 2048 !' : 'Plus de mouvements possibles.';

        this.messageContainer.classList.add('active');
        this.messageContainer.classList.add(type);
    }

    hideMessage() {
        this.messageContainer.classList.remove('active');
        this.messageContainer.classList.remove('game-won');
        this.messageContainer.classList.remove('game-over');
    }

    updateTilePositions() {
        const gridContainer = document.querySelector('.grid-container');
        const gridRow = gridContainer.querySelector('.grid-row');
        const gridCell = gridRow.querySelector('.grid-cell');

        const cellSize = gridCell.offsetWidth;
        const gap = parseFloat(getComputedStyle(gridContainer).gap);

        const style = document.createElement('style');
        style.textContent = '';

        for (let x = 0; x < 4; x++) {
            for (let y = 0; y < 4; y++) {
                const left = y * (cellSize + gap);
                const top = x * (cellSize + gap);
                style.textContent += `.tile-position-${x}-${y} { left: ${left}px; top: ${top}px; width: ${cellSize}px; height: ${cellSize}px; }\n`;
            }
        }

        const oldStyle = document.getElementById('tile-positions');
        if (oldStyle) {
            oldStyle.remove();
        }
        style.id = 'tile-positions';
        document.head.appendChild(style);
    }
}

class InputHandler {
    constructor(game) {
        this.game = game;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        const gameContainer = document.querySelector('.game-container');
        gameContainer.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: true });
        gameContainer.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: true });

        document.getElementById('newGameBtn').addEventListener('click', () => this.game.restart());
        document.getElementById('continueBtn').addEventListener('click', () => this.game.continueGame());
        document.getElementById('retryBtn').addEventListener('click', () => this.game.restart());
    }

    handleKeyPress(event) {
        if (this.game.isGameTerminated()) return;

        const modifiers = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
        const mapped = {
            38: 0,
            39: 1,
            40: 2,
            37: 3
        };

        if (!modifiers && mapped[event.which] !== undefined) {
            event.preventDefault();
            this.game.move(mapped[event.which]);
        }
    }

    handleTouchStart(event) {
        if (event.touches.length > 1) return;

        this.touchStartX = event.touches[0].clientX;
        this.touchStartY = event.touches[0].clientY;
    }

    handleTouchEnd(event) {
        if (event.changedTouches.length > 1 || this.game.isGameTerminated()) return;

        const touchEndX = event.changedTouches[0].clientX;
        const touchEndY = event.changedTouches[0].clientY;

        const dx = touchEndX - this.touchStartX;
        const dy = touchEndY - this.touchStartY;

        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (Math.max(absDx, absDy) > 10) {
            if (absDx > absDy) {
                this.game.move(dx > 0 ? 1 : 3);
            } else {
                this.game.move(dy > 0 ? 2 : 0);
            }
        }
    }
}

class GameManager {
    constructor() {
        this.size = 4;
        this.startTiles = 2;

        this.storageManager = new StorageManager();
        this.renderer = new Renderer();
        this.inputHandler = new InputHandler(this);

        this.setup();
    }

    setup() {
        const previousState = this.storageManager.getGameState();

        if (previousState) {
            this.grid = new Grid(previousState.grid.size);
            this.grid.cells = previousState.grid.cells.map(row =>
                row.map(cell => cell ? new Tile(cell.position, cell.value) : null)
            );
            this.score = previousState.score;
            this.over = previousState.over;
            this.won = previousState.won;
            this.keepPlaying = previousState.keepPlaying;
        } else {
            this.grid = new Grid(this.size);
            this.score = 0;
            this.over = false;
            this.won = false;
            this.keepPlaying = false;

            this.addStartTiles();
        }

        this.renderer.updateTilePositions();
        this.actuate();
    }

    restart() {
        this.storageManager.clearGameState();
        this.renderer.hideMessage();
        this.setup();
    }

    continueGame() {
        this.keepPlaying = true;
        this.renderer.hideMessage();
    }

    isGameTerminated() {
        return this.over || (this.won && !this.keepPlaying);
    }

    addStartTiles() {
        for (let i = 0; i < this.startTiles; i++) {
            this.addRandomTile();
        }
    }

    addRandomTile() {
        if (this.grid.cellsAvailable()) {
            const value = Math.random() < 0.9 ? 2 : 4;
            const tile = new Tile(this.grid.randomAvailableCell(), value);
            this.grid.insertTile(tile);
        }
    }

    actuate() {
        this.renderer.clearTiles();

        this.grid.eachCell((x, y, tile) => {
            if (tile) {
                this.renderer.addTile(tile);
            }
        });

        this.renderer.updateScore(this.score);
        this.renderer.updateBestScore(this.storageManager.getBestScore());

        if (this.over) {
            this.renderer.showMessage(false);
        } else if (this.won && !this.keepPlaying) {
            this.renderer.showMessage(true);
        }

        this.storageManager.setGameState({
            grid: this.grid,
            score: this.score,
            over: this.over,
            won: this.won,
            keepPlaying: this.keepPlaying
        });
    }

    prepareTiles() {
        this.grid.eachCell((x, y, tile) => {
            if (tile) {
                tile.mergedFrom = null;
                tile.savePosition();
            }
        });
    }

    moveTile(tile, cell) {
        this.grid.cells[tile.position.x][tile.position.y] = null;
        this.grid.cells[cell.x][cell.y] = tile;
        tile.updatePosition(cell);
    }

    move(direction) {
        if (this.isGameTerminated()) return;

        // Save state for undo
        if (typeof undoManager !== 'undefined') {
            undoManager.saveState({
                grid: this.grid.cells,
                score: this.score,
                tiles: this.getTiles()
            });
        }

        const vector = this.getVector(direction);
        const traversals = this.buildTraversals(vector);
        let moved = false;

        this.prepareTiles();

        traversals.x.forEach(x => {
            traversals.y.forEach(y => {
                const cell = { x, y };
                const tile = this.grid.cellContent(cell);

                if (tile) {
                    const positions = this.findFarthestPosition(cell, vector);
                    const next = this.grid.cellContent(positions.next);

                    if (next && next.value === tile.value && !next.mergedFrom) {
                        const merged = new Tile(positions.next, tile.value * 2);
                        merged.mergedFrom = [tile, next];

                        this.grid.insertTile(merged);
                        this.grid.removeTile(tile);

                        tile.updatePosition(positions.next);

                        this.score += merged.value;

                        if (merged.value === 2048) {
                            this.won = true;
                        }
                    } else {
                        this.moveTile(tile, positions.farthest);
                    }

                    if (!this.positionsEqual(cell, tile.position)) {
                        moved = true;
                    }
                }
            });
        });

        if (moved) {
            this.addRandomTile();

            if (!this.movesAvailable()) {
                this.over = true;
            }

            this.actuate();

            if (this.score > this.storageManager.getBestScore()) {
                this.storageManager.setBestScore(this.score);
            }

            // Update highest tile for infinite mode
            if (typeof infiniteMode !== 'undefined') {
                infiniteMode.updateHighestTile(this.getTiles());
            }

            // Show zen message occasionally
            if (typeof zenMessages !== 'undefined') {
                zenMessages.showOnMove();
            }
        }
    }

    getVector(direction) {
        const map = {
            0: { x: -1, y: 0 },
            1: { x: 0, y: 1 },
            2: { x: 1, y: 0 },
            3: { x: 0, y: -1 }
        };
        return map[direction];
    }

    buildTraversals(vector) {
        const traversals = { x: [], y: [] };

        for (let pos = 0; pos < this.size; pos++) {
            traversals.x.push(pos);
            traversals.y.push(pos);
        }

        if (vector.x === 1) traversals.x = traversals.x.reverse();
        if (vector.y === 1) traversals.y = traversals.y.reverse();

        return traversals;
    }

    findFarthestPosition(cell, vector) {
        let previous;

        do {
            previous = cell;
            cell = { x: previous.x + vector.x, y: previous.y + vector.y };
        } while (this.grid.withinBounds(cell) && this.grid.cellAvailable(cell));

        return {
            farthest: previous,
            next: cell
        };
    }

    movesAvailable() {
        return this.grid.cellsAvailable() || this.tileMatchesAvailable();
    }

    tileMatchesAvailable() {
        for (let x = 0; x < this.size; x++) {
            for (let y = 0; y < this.size; y++) {
                const tile = this.grid.cellContent({ x, y });

                if (tile) {
                    for (let direction = 0; direction < 4; direction++) {
                        const vector = this.getVector(direction);
                        const cell = { x: x + vector.x, y: y + vector.y };
                        const other = this.grid.cellContent(cell);

                        if (other && other.value === tile.value) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }

    positionsEqual(first, second) {
        return first.x === second.x && first.y === second.y;
    }

    getTiles() {
        const tiles = [];
        this.grid.eachCell((x, y, tile) => {
            if (tile) {
                tiles.push(tile);
            }
        });
        return tiles;
    }

    restoreState(state) {
        this.grid.cells = state.grid.map(row =>
            row.map(cell => cell ? new Tile(cell.position, cell.value) : null)
        );
        this.score = state.score;
        this.actuate();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new GameManager();

    window.addEventListener('resize', () => {
        const game = new GameManager();
        game.renderer.updateTilePositions();
    });
});
