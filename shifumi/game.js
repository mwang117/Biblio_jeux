class ParticleSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.resize();

        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticle(x, y, color, options = {}) {
        const particle = {
            x,
            y,
            vx: (Math.random() - 0.5) * (options.velocityX || 10),
            vy: (Math.random() - 0.5) * (options.velocityY || 10) - (options.gravity || 2),
            size: Math.random() * (options.maxSize || 8) + (options.minSize || 2),
            color,
            alpha: 1,
            decay: Math.random() * 0.02 + (options.decay || 0.01),
            gravity: options.gravity || 0.3
        };
        this.particles.push(particle);
    }

    createExplosion(x, y, color, count = 30) {
        for (let i = 0; i < count; i++) {
            this.createParticle(x, y, color, {
                velocityX: 15,
                velocityY: 15,
                maxSize: 6,
                minSize: 2,
                decay: 0.02,
                gravity: 0.4
            });
        }
    }

    createConfetti(x, y, count = 50) {
        const colors = ['#ff6b35', '#f7931e', '#fdc830', '#4caf50', '#4a90e2', '#9c27b0'];
        for (let i = 0; i < count; i++) {
            const color = colors[Math.floor(Math.random() * colors.length)];
            this.createParticle(x, y, color, {
                velocityX: 20,
                velocityY: 25,
                maxSize: 8,
                minSize: 3,
                decay: 0.015,
                gravity: 0.5
            });
        }
    }

    createAmbientParticles() {
        if (Math.random() < 0.05) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            const colors = [
                'hsla(260, 100%, 70%, 0.3)',
                'hsla(280, 100%, 70%, 0.3)',
                'hsla(220, 100%, 70%, 0.3)'
            ];
            const color = colors[Math.floor(Math.random() * colors.length)];

            this.createParticle(x, y, color, {
                velocityX: 2,
                velocityY: 2,
                maxSize: 3,
                minSize: 1,
                decay: 0.005,
                gravity: 0.05
            });
        }
    }

    update() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();

            if (p.size > 4) {
                this.ctx.save();
                this.ctx.globalAlpha = p.alpha * 0.3;
                this.ctx.fillStyle = p.color;
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.restore();
            }
        }
    }
}

class Choice {
    constructor(type, emoji, name, beats) {
        this.type = type;
        this.emoji = emoji;
        this.name = name;
        this.beats = beats;
    }
}

class GameLogic {
    constructor(mode) {
        this.mode = mode;
        this.choices = this.getChoices();
    }

    getChoices() {
        if (this.mode === 'classic') {
            return {
                rock: new Choice('rock', '🪨', 'Pierre', 'scissors'),
                paper: new Choice('paper', '📄', 'Feuille', 'rock'),
                scissors: new Choice('scissors', '✂️', 'Ciseaux', 'paper')
            };
        } else {
            return {
                water: new Choice('water', '💧', 'Eau', 'fire'),
                fire: new Choice('fire', '🔥', 'Feu', 'leaf'),
                leaf: new Choice('leaf', '🍃', 'Feuille', 'water')
            };
        }
    }

    determineWinner(playerChoice, computerChoice) {
        if (playerChoice === computerChoice) {
            return 'draw';
        }

        const choice = this.choices[playerChoice];
        return choice.beats === computerChoice ? 'win' : 'lose';
    }

    getChoiceKeys() {
        return Object.keys(this.choices);
    }
}

class Computer {
    makeChoice(availableChoices) {
        const randomIndex = Math.floor(Math.random() * availableChoices.length);
        return availableChoices[randomIndex];
    }
}

class ScoreManager {
    constructor() {
        this.playerScore = 0;
        this.computerScore = 0;
    }

    updateScore(result) {
        if (result === 'win') {
            this.playerScore++;
        } else if (result === 'lose') {
            this.computerScore++;
        }
    }

    getScores() {
        return {
            player: this.playerScore,
            computer: this.computerScore
        };
    }

    reset() {
        this.playerScore = 0;
        this.computerScore = 0;
    }
}

class Renderer {
    constructor() {
        this.playerDisplay = document.getElementById('playerDisplay');
        this.computerDisplay = document.getElementById('computerDisplay');
        this.resultMessage = document.getElementById('resultMessage');
        this.playerScoreEl = document.getElementById('playerScore');
        this.computerScoreEl = document.getElementById('computerScore');
        this.choicesContainer = document.getElementById('choicesContainer');
        this.gameRules = document.getElementById('gameRules');
    }

    updateScores(scores) {
        this.playerScoreEl.textContent = scores.player;
        this.computerScoreEl.textContent = scores.computer;
    }

    showChoice(player, choice) {
        const display = player === 'player' ? this.playerDisplay : this.computerDisplay;
        const icon = display.querySelector('.choice-icon');

        icon.textContent = choice.emoji;
        icon.classList.add('animate');

        setTimeout(() => {
            icon.classList.remove('animate');
        }, 500);
    }

    showResult(result) {
        this.resultMessage.classList.remove('show', 'win', 'lose', 'draw');

        const messages = {
            win: 'Victoire ! 🎉',
            lose: 'Défaite ! 😔',
            draw: 'Égalité ! 🤝'
        };

        this.resultMessage.textContent = messages[result];
        this.resultMessage.classList.add('show', result);

        setTimeout(() => {
            this.resultMessage.classList.remove('show');
        }, 2000);
    }

    resetChoices() {
        const icons = document.querySelectorAll('.choice-icon');
        icons.forEach(icon => {
            icon.textContent = '?';
        });
    }

    updateChoices(choices) {
        this.choicesContainer.innerHTML = '';

        Object.entries(choices).forEach(([key, choice]) => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.dataset.choice = key;

            const emoji = document.createElement('span');
            emoji.className = 'choice-emoji';
            emoji.textContent = choice.emoji;

            const name = document.createElement('span');
            name.className = 'choice-name';
            name.textContent = choice.name;

            btn.appendChild(emoji);
            btn.appendChild(name);
            this.choicesContainer.appendChild(btn);
        });
    }

    updateRules(mode) {
        if (mode === 'classic') {
            this.gameRules.innerHTML = '<strong>Règles Classic :</strong> Pierre bat Ciseaux • Feuille bat Pierre • Ciseaux bat Feuille';
        } else {
            this.gameRules.innerHTML = '<strong>Règles Alternatif :</strong> Eau bat Feu • Feu bat Feuille • Feuille bat Eau';
        }
    }
}

class GameManager {
    constructor() {
        this.mode = 'classic';
        this.gameLogic = new GameLogic(this.mode);
        this.computer = new Computer();
        this.scoreManager = new ScoreManager();
        this.renderer = new Renderer();
        this.particleSystem = new ParticleSystem(document.getElementById('particleCanvas'));

        this.isPlaying = false;

        this.setupEventListeners();
        this.startAmbientEffects();
    }

    setupEventListeners() {
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchMode(btn.dataset.mode));
        });

        this.renderer.choicesContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('.choice-btn');
            if (btn && !this.isPlaying) {
                this.play(btn.dataset.choice);
            }
        });
    }

    switchMode(newMode) {
        if (newMode === this.mode) return;

        this.mode = newMode;
        this.gameLogic = new GameLogic(this.mode);
        this.scoreManager.reset();

        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === newMode);
        });

        this.renderer.updateChoices(this.gameLogic.choices);
        this.renderer.updateRules(this.mode);
        this.renderer.updateScores(this.scoreManager.getScores());
        this.renderer.resetChoices();

        this.setupEventListeners();
    }

    async play(playerChoiceKey) {
        if (this.isPlaying) return;

        this.isPlaying = true;

        const btn = document.querySelector(`[data-choice="${playerChoiceKey}"]`);
        btn.classList.add('selected');

        // Show speed lines on selection
        if (typeof mangaEffects !== 'undefined') {
            mangaEffects.showSpeedLines();
            mangaEffects.showOnomatopoeia('select');
        }

        const computerChoiceKey = this.computer.makeChoice(this.gameLogic.getChoiceKeys());

        const playerChoice = this.gameLogic.choices[playerChoiceKey];
        const computerChoice = this.gameLogic.choices[computerChoiceKey];

        await this.delay(300);

        this.renderer.showChoice('player', playerChoice);

        await this.delay(500);

        this.renderer.showChoice('computer', computerChoice);

        await this.delay(700);

        const result = this.gameLogic.determineWinner(playerChoiceKey, computerChoiceKey);

        this.scoreManager.updateScore(result);
        this.renderer.updateScores(this.scoreManager.getScores());
        this.renderer.showResult(result);

        // Show manga effects
        if (typeof mangaEffects !== 'undefined') {
            mangaEffects.showImpactBurst(result);
            mangaEffects.showOnomatopoeia(result);
        }

        // Record in tournament
        if (typeof tournamentManager !== 'undefined' && tournamentManager.isActive) {
            tournamentManager.recordRound(result);
        }

        // Track statistics
        if (typeof statisticsTracker !== 'undefined') {
            statisticsTracker.recordGame(result, playerChoiceKey);
        }

        const battleArena = document.getElementById('battleArena');
        const rect = battleArena.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        if (result === 'win') {
            this.particleSystem.createConfetti(centerX, centerY, 60);
        } else if (result === 'lose') {
            this.particleSystem.createExplosion(centerX, centerY, '#f44336', 40);
        } else {
            this.particleSystem.createExplosion(centerX, centerY, '#ff9800', 30);
        }

        await this.delay(2000);

        btn.classList.remove('selected');
        this.renderer.resetChoices();
        this.isPlaying = false;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    startAmbientEffects() {
        const animate = () => {
            this.particleSystem.createAmbientParticles();
            this.particleSystem.update();
            requestAnimationFrame(animate);
        };
        animate();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new GameManager();
});
