class TournamentManager {
    constructor() {
        this.maxRounds = 5;
        this.currentRound = 0;
        this.playerWins = 0;
        this.computerWins = 0;
        this.roundHistory = [];
        this.isActive = false;
    }

    start() {
        this.currentRound = 0;
        this.playerWins = 0;
        this.computerWins = 0;
        this.roundHistory = [];
        this.isActive = true;
        this.updateDisplay();
    }

    recordRound(result) {
        if (!this.isActive) return;

        this.currentRound++;
        this.roundHistory.push(result);

        if (result === 'win') {
            this.playerWins++;
        } else if (result === 'lose') {
            this.computerWins++;
        }

        this.updateDisplay();

        if (this.playerWins === 3 || this.computerWins === 3) {
            this.endTournament();
        }
    }

    endTournament() {
        this.isActive = false;
        const winner = this.playerWins > this.computerWins ? 'player' : 'computer';
        this.showVictoryScreen(winner);
    }

    showVictoryScreen(winner) {
        const message = winner === 'player'
            ? `🏆 VICTOIRE DU TOURNOI! 🏆\n${this.playerWins}-${this.computerWins}`
            : `💀 DÉFAITE DU TOURNOI 💀\n${this.playerWins}-${this.computerWins}`;

        if (typeof mangaEffects !== 'undefined') {
            mangaEffects.showOnomatopoeia(winner === 'player' ? 'WIN!' : 'LOSE!');
        }

        setTimeout(() => {
            alert(message);
            this.start();
        }, 1000);
    }

    updateDisplay() {
        const container = document.getElementById('roundIndicator');
        if (!container) return;

        container.innerHTML = '';

        for (let i = 0; i < this.maxRounds; i++) {
            const dot = document.createElement('div');
            dot.className = 'round-dot';

            if (i < this.roundHistory.length) {
                if (this.roundHistory[i] === 'win') {
                    dot.classList.add('player-win');
                } else if (this.roundHistory[i] === 'lose') {
                    dot.classList.add('computer-win');
                }
            }

            if (i === this.currentRound && this.isActive) {
                dot.classList.add('current');
            }

            container.appendChild(dot);
        }
    }
}

class StatisticsTracker {
    constructor() {
        this.stats = this.loadStats();
    }

    loadStats() {
        const saved = localStorage.getItem('shifumi-stats');
        return saved ? JSON.parse(saved) : {
            totalGames: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            currentStreak: 0,
            bestStreak: 0,
            choiceCount: {
                rock: 0,
                paper: 0,
                scissors: 0,
                water: 0,
                fire: 0,
                leaf: 0
            }
        };
    }

    saveStats() {
        localStorage.setItem('shifumi-stats', JSON.stringify(this.stats));
    }

    recordGame(result, choice) {
        this.stats.totalGames++;
        this.stats.choiceCount[choice]++;

        if (result === 'win') {
            this.stats.wins++;
            this.stats.currentStreak++;
            if (this.stats.currentStreak > this.stats.bestStreak) {
                this.stats.bestStreak = this.stats.currentStreak;
            }
        } else if (result === 'lose') {
            this.stats.losses++;
            this.stats.currentStreak = 0;
        } else {
            this.stats.draws++;
        }

        this.saveStats();
        this.updateDisplay();
    }

    updateDisplay() {
        document.getElementById('statTotalGames').textContent = this.stats.totalGames;
        document.getElementById('statWins').textContent = this.stats.wins;
        document.getElementById('statLosses').textContent = this.stats.losses;
        document.getElementById('statDraws').textContent = this.stats.draws;
        document.getElementById('statWinRate').textContent =
            this.stats.totalGames > 0
                ? Math.round((this.stats.wins / this.stats.totalGames) * 100) + '%'
                : '0%';
        document.getElementById('statCurrentStreak').textContent = this.stats.currentStreak;
        document.getElementById('statBestStreak').textContent = this.stats.bestStreak;

        const mostUsed = Object.entries(this.stats.choiceCount)
            .reduce((a, b) => a[1] > b[1] ? a : b);
        document.getElementById('statMostUsed').textContent =
            mostUsed[0].charAt(0).toUpperCase() + mostUsed[0].slice(1);
    }

    reset() {
        if (confirm('Réinitialiser toutes les statistiques ?')) {
            this.stats = {
                totalGames: 0,
                wins: 0,
                losses: 0,
                draws: 0,
                currentStreak: 0,
                bestStreak: 0,
                choiceCount: {
                    rock: 0,
                    paper: 0,
                    scissors: 0,
                    water: 0,
                    fire: 0,
                    leaf: 0
                }
            };
            this.saveStats();
            this.updateDisplay();
        }
    }
}

class MangaEffects {
    constructor() {
        this.speedLinesEl = document.getElementById('speedLines');
        this.impactBurstEl = document.getElementById('impactBurst');
        this.onomatopoeiaEl = document.getElementById('onomatopoeia');
    }

    showSpeedLines() {
        if (!this.speedLinesEl) return;

        this.speedLinesEl.classList.add('active');
        setTimeout(() => {
            this.speedLinesEl.classList.remove('active');
        }, 300);
    }

    showImpactBurst(result) {
        if (!this.impactBurstEl) return;

        this.impactBurstEl.className = 'impact-burst';
        this.impactBurstEl.classList.add('active', result);

        setTimeout(() => {
            this.impactBurstEl.classList.remove('active', result);
        }, 500);
    }

    showOnomatopoeia(text) {
        if (!this.onomatopoeiaEl) return;

        const onomatopoeia = {
            'win': 'ドン!',      // DON!
            'lose': 'バン!',     // BAN!
            'draw': 'ガン!',     // GAN!
            'select': 'シュッ!', // SHU!
            'WIN!': 'WIN!',
            'LOSE!': 'LOSE!'
        };

        this.onomatopoeiaEl.textContent = onomatopoeia[text] || text;
        this.onomatopoeiaEl.classList.add('active');

        setTimeout(() => {
            this.onomatopoeiaEl.classList.remove('active');
        }, 600);
    }
}

const tournamentManager = new TournamentManager();
const statisticsTracker = new StatisticsTracker();
const mangaEffects = new MangaEffects();

document.addEventListener('DOMContentLoaded', () => {
    const statsToggle = document.getElementById('statsToggle');
    const statsPanel = document.getElementById('statsPanel');
    const statsReset = document.getElementById('statsReset');
    const tournamentBtn = document.getElementById('tournamentBtn');

    if (statsToggle && statsPanel) {
        statsToggle.addEventListener('click', () => {
            statsPanel.classList.toggle('open');
        });
    }

    if (statsReset) {
        statsReset.addEventListener('click', () => {
            statisticsTracker.reset();
        });
    }

    if (tournamentBtn) {
        tournamentBtn.addEventListener('click', () => {
            tournamentManager.start();
        });
    }

    statisticsTracker.updateDisplay();
    tournamentManager.updateDisplay();
});
