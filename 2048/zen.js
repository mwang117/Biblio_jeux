class UndoManager {
    constructor() {
        this.history = [];
        this.maxHistory = 10;
    }

    saveState(gameState) {
        const state = {
            grid: JSON.parse(JSON.stringify(gameState.grid)),
            score: gameState.score,
            tiles: JSON.parse(JSON.stringify(gameState.tiles))
        };

        this.history.push(state);

        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }

        this.updateUndoButton();
    }

    undo() {
        if (this.history.length > 0) {
            const previousState = this.history.pop();
            this.updateUndoButton();
            return previousState;
        }
        return null;
    }

    canUndo() {
        return this.history.length > 0;
    }

    clear() {
        this.history = [];
        this.updateUndoButton();
    }

    updateUndoButton() {
        const undoBtn = document.getElementById('undoBtn');
        if (undoBtn) {
            undoBtn.disabled = !this.canUndo();
        }
    }
}

class InfiniteMode {
    constructor() {
        this.highestTile = 2;
        this.milestones = [2048, 4096, 8192, 16384, 32768];
        this.celebratedMilestones = new Set();
    }

    updateHighestTile(tiles) {
        let max = 2;
        tiles.forEach(tile => {
            if (tile && tile.value > max) {
                max = tile.value;
            }
        });

        if (max > this.highestTile) {
            this.highestTile = max;
            this.checkMilestone(max);
        }

        this.updateDisplay();
    }

    checkMilestone(value) {
        if (this.milestones.includes(value) && !this.celebratedMilestones.has(value)) {
            this.celebratedMilestones.add(value);
            this.celebrateMilestone(value);
        }
    }

    celebrateMilestone(value) {
        if (typeof zenMessages !== 'undefined') {
            zenMessages.show(`Félicitations ! Vous avez atteint ${value} ! 🎉`);
        }
    }

    updateDisplay() {
        const highestTileEl = document.getElementById('highestTile');
        if (highestTileEl) {
            highestTileEl.textContent = this.highestTile;
        }
    }

    reset() {
        this.highestTile = 2;
        this.celebratedMilestones.clear();
        this.updateDisplay();
    }
}

class ZenMessages {
    constructor() {
        this.messages = [
            "Respirez profondément...",
            "Un mouvement à la fois...",
            "La patience est une vertu...",
            "Trouvez votre équilibre...",
            "Restez centré...",
            "Chaque tuile a sa place...",
            "L'harmonie dans le chaos...",
            "Suivez le flux...",
            "La simplicité est la clé...",
            "Soyez présent dans l'instant..."
        ];
        this.currentTimeout = null;
    }

    show(message = null) {
        const messageEl = document.getElementById('zenMessage');
        const textEl = document.getElementById('zenMessageText');

        if (!messageEl || !textEl) return;

        if (this.currentTimeout) {
            clearTimeout(this.currentTimeout);
        }

        const displayMessage = message || this.getRandomMessage();
        textEl.textContent = displayMessage;

        messageEl.classList.add('active');

        this.currentTimeout = setTimeout(() => {
            messageEl.classList.remove('active');
        }, 3000);
    }

    getRandomMessage() {
        return this.messages[Math.floor(Math.random() * this.messages.length)];
    }

    showOnMove() {
        if (Math.random() < 0.15) {
            this.show();
        }
    }
}

const undoManager = new UndoManager();
const infiniteMode = new InfiniteMode();
const zenMessages = new ZenMessages();

document.addEventListener('DOMContentLoaded', () => {
    const undoBtn = document.getElementById('undoBtn');
    if (undoBtn) {
        undoBtn.addEventListener('click', () => {
            if (typeof gameManager !== 'undefined' && undoManager.canUndo()) {
                const previousState = undoManager.undo();
                if (previousState) {
                    gameManager.restoreState(previousState);
                }
            }
        });
    }
});
