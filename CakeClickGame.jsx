import { useState, useEffect, useRef, useCallback } from 'react';
import { soundCakeClick, soundLevelUp, soundWinFanfare } from './sounds';

export default function CakeClickGame({ onBurst }) {
    const [score, setScore] = useState(0);
    const [level, setLevel] = useState(1);
    const [clicks, setClicks] = useState(0);
    const [target, setTarget] = useState(20);
    const [bursts, setBursts] = useState([]);
    const [shaking, setShaking] = useState(false);
    const [completed, setCompleted] = useState(false);
    const idRef = useRef(0);

    const BURST_MSGS = ['💥', '🎉', '+1', '🌟', '💖', '✨', '🎊', '🔥', '💫', '⚡'];

    const handleClick = useCallback((e) => {
        if (completed) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Shake
        setShaking(true);
        setTimeout(() => setShaking(false), 150);

        // Sound
        soundCakeClick(level);

        // Burst label
        const id = idRef.current++;
        const msg = BURST_MSGS[Math.floor(Math.random() * BURST_MSGS.length)];
        setBursts(b => [...b, { id, x, y, msg }]);
        setTimeout(() => setBursts(b => b.filter(bb => bb.id !== id)), 600);

        const newClicks = clicks + 1;
        setClicks(newClicks);
        setScore(s => s + level);
        onBurst?.();

        if (newClicks >= target) {
            const nextLevel = level + 1;
            setLevel(nextLevel);
            setClicks(0);
            setTarget(t => t + 10);
            if (nextLevel > 5) {
                setCompleted(true);
                soundWinFanfare();
            } else {
                soundLevelUp();
            }
        }
    }, [clicks, target, level, completed, onBurst]);

    const reset = () => {
        setScore(0); setLevel(1); setClicks(0); setTarget(20); setCompleted(false);
    };

    const progress = (clicks / target) * 100;

    const cakeEmojis = ['🎂', '🎂', '🎂', '🎂', '🎂', '🎂', '🎆'][Math.min(level - 1, 6)];

    return (
        <div className="cake-game">
            {completed ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <div style={{ fontSize: '5rem', marginBottom: 16 }}>🎆🏆🎆</div>
                    <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--color-secondary)', fontSize: '2.2rem', marginBottom: 12 }}>
                        ¡Nivel Maestro! 🌟
                    </h3>
                    <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>
                        ¡Completaste todos los niveles!
                    </p>
                    <p style={{ color: 'var(--color-secondary)', fontSize: '1.5rem', fontWeight: 700, marginBottom: 24 }}>
                        Puntaje total: {score} 🌟
                    </p>
                    <button className="btn btn-primary" onClick={reset}>Jugar de nuevo</button>
                </div>
            ) : (
                <>
                    <div className="cake-score-board">
                        <div className="score-item">
                            <div className="score-label">Nivel</div>
                            <div className="score-value" style={{ color: 'var(--color-accent)' }}>{level}</div>
                        </div>
                        <div className="score-item">
                            <div className="score-label">Puntaje</div>
                            <div className="score-value">{score}</div>
                        </div>
                        <div className="score-item">
                            <div className="score-label">Meta</div>
                            <div className="score-value" style={{ color: 'var(--color-teal)' }}>{target - clicks}</div>
                        </div>
                    </div>

                    <div style={{ marginBottom: 8 }}>
                        <div className="progress-bar-wrap">
                            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                        </div>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', marginTop: 4 }}>
                            {clicks} / {target} clics para subir de nivel
                        </p>
                    </div>

                    <div
                        className="cake-display"
                        onClick={handleClick}
                        id="cake-click-area"
                        style={{
                            transform: shaking ? 'scale(0.9) rotate(-3deg)' : 'scale(1)',
                            transition: 'transform 0.1s ease',
                            display: 'inline-block',
                            position: 'relative',
                            margin: '24px 0',
                        }}
                    >
                        <span className="cake-emoji">{cakeEmojis}</span>
                        {bursts.map(b => (
                            <div
                                key={b.id}
                                className="click-burst"
                                style={{ left: b.x, top: b.y }}
                            >
                                {b.msg}
                            </div>
                        ))}
                    </div>

                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.95rem' }}>
                        ✨ ¡Haz clic en el pastel para celebrar! ✨
                    </p>
                </>
            )}
        </div>
    );
}
