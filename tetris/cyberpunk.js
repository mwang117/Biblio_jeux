class ComboTracker {
    constructor() {
        this.combo = 0;
        this.lastClearTime = 0;
        this.comboTimeout = 3000;
        this.multipliers = [1, 1.5, 2, 3, 5];
    }

    addClear(linesCleared) {
        const now = Date.now();

        if (now - this.lastClearTime < this.comboTimeout && linesCleared > 0) {
            this.combo++;
        } else if (linesCleared > 0) {
            this.combo = 1;
        }

        this.lastClearTime = now;
        this.updateDisplay();

        return this.getMultiplier();
    }

    getMultiplier() {
        const index = Math.min(this.combo - 1, this.multipliers.length - 1);
        return this.combo > 0 ? this.multipliers[index] : 1;
    }

    reset() {
        this.combo = 0;
        this.lastClearTime = 0;
        this.updateDisplay();
    }

    checkTimeout() {
        const now = Date.now();
        if (this.combo > 0 && now - this.lastClearTime > this.comboTimeout) {
            this.reset();
        }
    }

    updateDisplay() {
        const comboCounter = document.getElementById('comboCounter');
        const comboValue = document.getElementById('comboValue');
        const comboMultiplier = document.getElementById('comboMultiplier');

        if (this.combo > 0) {
            comboCounter.classList.add('active');
            comboCounter.classList.add('pulse');
            setTimeout(() => comboCounter.classList.remove('pulse'), 300);

            comboValue.textContent = this.combo;
            comboMultiplier.textContent = `x${this.getMultiplier()}`;
        } else {
            comboCounter.classList.remove('active');
        }
    }
}

class ModeManager {
    constructor() {
        this.currentMode = 'classic';
        this.modes = {
            classic: {
                name: 'Classic',
                speedIncrease: true,
                baseSpeed: 1000,
                speedMultiplier: 0.9
            },
            zen: {
                name: 'Zen',
                speedIncrease: false,
                baseSpeed: 800,
                speedMultiplier: 1
            }
        };

        this.setupEventListeners();
    }

    setupEventListeners() {
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchMode(btn.dataset.mode);
            });
        });
    }

    switchMode(mode) {
        if (this.modes[mode]) {
            this.currentMode = mode;

            document.querySelectorAll('.mode-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.mode === mode);
            });
        }
    }

    getSpeed(level) {
        const mode = this.modes[this.currentMode];
        if (mode.speedIncrease) {
            return mode.baseSpeed * Math.pow(mode.speedMultiplier, level - 1);
        }
        return mode.baseSpeed;
    }

    shouldIncreaseSpeed() {
        return this.modes[this.currentMode].speedIncrease;
    }
}

class GlitchEffect {
    constructor() {
        this.container = document.getElementById('glitchContainer');
    }

    trigger(duration = 300) {
        this.container.classList.add('active');

        setTimeout(() => {
            this.container.classList.remove('active');
        }, duration);
    }

    triggerOnLineClear(linesCleared) {
        if (linesCleared === 4) {
            this.trigger(500);
        } else if (linesCleared > 0) {
            this.trigger(200);
        }
    }
}

const comboTracker = new ComboTracker();
const modeManager = new ModeManager();
const glitchEffect = new GlitchEffect();

setInterval(() => {
    comboTracker.checkTimeout();
}, 100);
