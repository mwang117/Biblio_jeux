class LeaderboardManager {
    constructor() {
        this.storageKey = 'snake-leaderboard';
        this.maxEntries = 10;
        this.modal = document.getElementById('leaderboardModal');
        this.listContainer = document.getElementById('leaderboardList');
        this.setupEventListeners();
    }

    setupEventListeners() {
        const closeBtn = document.getElementById('closeModal');
        const closeLeaderboardBtn = document.getElementById('closeLeaderboard');
        const leaderboardBtn = document.getElementById('leaderboardBtn');

        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hide());
        }

        if (closeLeaderboardBtn) {
            closeLeaderboardBtn.addEventListener('click', () => this.hide());
        }

        if (leaderboardBtn) {
            leaderboardBtn.addEventListener('click', () => this.show());
        }

        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hide();
            }
        });
    }

    getScores() {
        const saved = localStorage.getItem(this.storageKey);
        return saved ? JSON.parse(saved) : [];
    }

    saveScores(scores) {
        localStorage.setItem(this.storageKey, JSON.stringify(scores));
    }

    addScore(score, mode) {
        const scores = this.getScores();

        const newEntry = {
            score: score,
            mode: mode,
            date: new Date().toISOString(),
            name: 'AAA'
        };

        scores.push(newEntry);
        scores.sort((a, b) => b.score - a.score);

        if (scores.length > this.maxEntries) {
            scores.length = this.maxEntries;
        }

        this.saveScores(scores);

        const rank = scores.findIndex(s => s === newEntry) + 1;
        return rank <= this.maxEntries ? rank : null;
    }

    isHighScore(score) {
        const scores = this.getScores();
        if (scores.length < this.maxEntries) return true;
        return score > scores[scores.length - 1].score;
    }

    show() {
        this.render();
        this.modal.classList.add('active');
    }

    hide() {
        this.modal.classList.remove('active');
    }

    render() {
        const scores = this.getScores();

        if (scores.length === 0) {
            this.listContainer.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                    <p>Aucun score enregistré</p>
                </div>
            `;
            return;
        }

        this.listContainer.innerHTML = scores.map((entry, index) => `
            <div class="leaderboard-item">
                <span class="leaderboard-rank">${index + 1}</span>
                <span class="leaderboard-name">${entry.name}</span>
                <span class="leaderboard-score">${entry.score}</span>
                <span class="leaderboard-mode">${this.getModeLabel(entry.mode)}</span>
            </div>
        `).join('');
    }

    getModeLabel(mode) {
        const labels = {
            'classic': '🎮',
            'speed': '⚡',
            'maze': '🧱',
            'infinite': '♾️'
        };
        return labels[mode] || mode;
    }

    promptForName(score, mode) {
        const name = prompt('Nouveau record ! Entrez vos initiales (3 lettres):', 'AAA');
        if (name) {
            const formattedName = name.toUpperCase().substring(0, 3).padEnd(3, 'A');
            const scores = this.getScores();
            const entry = scores.find(s => s.score === score && s.mode === mode && s.name === 'AAA');
            if (entry) {
                entry.name = formattedName;
                this.saveScores(scores);
            }
        }
    }
}

const leaderboardManager = new LeaderboardManager();
