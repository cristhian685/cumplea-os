import { useEffect, useRef, useState, useCallback } from 'react';
import { soundFireworkLaunch, soundFireworkExplosion } from './sounds';

// ── Fireworks canvas component ──────────────────────────────────────────────
const random = (min, max) => Math.random() * (max - min) + min;

const COLORS = [
    '#ff6eb4', '#fbbf24', '#c084fc', '#2dd4bf',
    '#fb7185', '#34d399', '#60a5fa', '#f472b6',
    '#facc15', '#a78bfa', '#38bdf8', '#f97316',
];

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        const angle = random(0, Math.PI * 2);
        const speed = random(2, 8);
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - random(1, 3);
        this.alpha = 1;
        this.size = random(2.5, 5);
        this.decay = random(0.012, 0.022);
        this.gravity = 0.12;
        this.trail = [];
    }

    update() {
        this.trail.push({ x: this.x, y: this.y, alpha: this.alpha });
        if (this.trail.length > 5) this.trail.shift();
        this.vy += this.gravity;
        this.vx *= 0.98;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }

    draw(ctx) {
        // Trail
        this.trail.forEach((t, i) => {
            ctx.save();
            ctx.globalAlpha = t.alpha * (i / this.trail.length) * 0.4;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(t.x, t.y, this.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
        // Main particle
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class Rocket {
    constructor(canvas) {
        this.x = random(canvas.width * 0.2, canvas.width * 0.8);
        this.y = canvas.height + 10;
        this.targetY = random(canvas.height * 0.1, canvas.height * 0.55);
        this.vy = -random(8, 14);
        this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
        this.exploded = false;
        this.trail = [];
    }

    update() {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 12) this.trail.shift();
        this.y += this.vy;
        this.vy += 0.15;
        if (this.y <= this.targetY) this.exploded = true;
    }

    draw(ctx) {
        this.trail.forEach((t, i) => {
            ctx.save();
            ctx.globalAlpha = (i / this.trail.length) * 0.8;
            ctx.fillStyle = this.color;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.arc(t.x, t.y, 2.5 * (i / this.trail.length), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
        ctx.save();
        ctx.fillStyle = '#fff';
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function explode(rocket, count = 80) {
    const particles = [];
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(rocket.x, rocket.y, rocket.color));
    }
    // Star burst ring
    for (let i = 0; i < 12; i++) {
        const p = new Particle(rocket.x, rocket.y,
            COLORS[Math.floor(Math.random() * COLORS.length)]);
        const angle = (i / 12) * Math.PI * 2;
        p.vx = Math.cos(angle) * 6;
        p.vy = Math.sin(angle) * 6;
        p.size = 4;
        p.decay = 0.018;
        particles.push(p);
    }
    return particles;
}

export default function FireworksCanvas({ running, onCount }) {
    const canvasRef = useRef(null);
    const state = useRef({ rockets: [], particles: [], raf: null, timer: null, count: 0 });

    const launchRocket = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        state.current.rockets.push(new Rocket(canvas));
        state.current.count += 1;
        onCount?.(state.current.count);
        soundFireworkLaunch();
    }, [onCount]);

    const handleClick = useCallback((e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        // Manual explosion at click point
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        const fakeRocket = { x, y, color };
        state.current.particles.push(...explode(fakeRocket, 100));
        soundFireworkExplosion();
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        const resize = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const loop = () => {
            // Fade background
            ctx.fillStyle = 'rgba(5, 5, 16, 0.18)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const s = state.current;

            // Update rockets
            s.rockets = s.rockets.filter(r => {
                r.update();
                r.draw(ctx);
                if (r.exploded) {
                    s.particles.push(...explode(r));
                    soundFireworkExplosion();
                    return false;
                }
                return true;
            });

            // Update particles
            s.particles = s.particles.filter(p => {
                p.update();
                p.draw(ctx);
                return p.alpha > 0;
            });

            s.raf = requestAnimationFrame(loop);
        };

        loop();
        return () => {
            cancelAnimationFrame(state.current.raf);
            window.removeEventListener('resize', resize);
        };
    }, []);

    useEffect(() => {
        const s = state.current;
        if (running) {
            s.timer = setInterval(launchRocket, 600);
        } else {
            clearInterval(s.timer);
        }
        return () => clearInterval(s.timer);
    }, [running, launchRocket]);

    return (
        <canvas
            ref={canvasRef}
            id="fireworks-canvas"
            style={{ height: '460px', background: '#050510' }}
            onClick={handleClick}
            title="¡Haz clic para explotar fuegos!"
        />
    );
}
