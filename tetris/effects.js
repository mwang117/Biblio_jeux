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
            gravity: options.gravity || 0.3,
            life: options.life || 1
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

    createLineClearEffect(row, gridX, gridY, cellSize, color) {
        for (let col = 0; col < 10; col++) {
            const x = gridX + col * cellSize + cellSize / 2;
            const y = gridY + row * cellSize + cellSize / 2;

            for (let i = 0; i < 5; i++) {
                this.createParticle(x, y, color, {
                    velocityX: 20,
                    velocityY: 20,
                    maxSize: 8,
                    minSize: 3,
                    decay: 0.015,
                    gravity: 0.5
                });
            }
        }
    }

    createLevelUpEffect() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        const colors = [
            'hsl(180, 100%, 50%)',
            'hsl(50, 100%, 50%)',
            'hsl(280, 100%, 60%)',
            'hsl(120, 100%, 50%)',
            'hsl(0, 100%, 50%)',
            'hsl(220, 100%, 55%)',
            'hsl(30, 100%, 55%)'
        ];

        for (let i = 0; i < 100; i++) {
            const color = colors[Math.floor(Math.random() * colors.length)];
            this.createParticle(centerX, centerY, color, {
                velocityX: 25,
                velocityY: 25,
                maxSize: 10,
                minSize: 4,
                decay: 0.01,
                gravity: 0.2
            });
        }
    }

    createAmbientParticles() {
        if (Math.random() < 0.1) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            const colors = [
                'hsla(180, 100%, 50%, 0.3)',
                'hsla(280, 100%, 60%, 0.3)',
                'hsla(220, 100%, 55%, 0.3)'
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

    clear() {
        this.particles = [];
    }
}

class FlashEffect {
    constructor() {
        this.active = false;
        this.alpha = 0;
        this.color = 'white';
    }

    trigger(color = 'white', duration = 300) {
        this.active = true;
        this.alpha = 0.6;
        this.color = color;

        const fadeOut = () => {
            this.alpha -= 0.05;
            if (this.alpha <= 0) {
                this.active = false;
                this.alpha = 0;
            } else {
                requestAnimationFrame(fadeOut);
            }
        };

        setTimeout(fadeOut, 50);
    }

    render(ctx, width, height) {
        if (this.active && this.alpha > 0) {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = this.color;
            ctx.fillRect(0, 0, width, height);
            ctx.restore();
        }
    }
}

class ShakeEffect {
    constructor() {
        this.active = false;
        this.intensity = 0;
        this.offsetX = 0;
        this.offsetY = 0;
    }

    trigger(intensity = 10, duration = 300) {
        this.active = true;
        this.intensity = intensity;

        const shake = () => {
            if (this.intensity > 0) {
                this.offsetX = (Math.random() - 0.5) * this.intensity;
                this.offsetY = (Math.random() - 0.5) * this.intensity;
                this.intensity *= 0.9;
                requestAnimationFrame(shake);
            } else {
                this.active = false;
                this.offsetX = 0;
                this.offsetY = 0;
            }
        };

        shake();
    }

    getOffset() {
        return { x: this.offsetX, y: this.offsetY };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ParticleSystem, FlashEffect, ShakeEffect };
}
