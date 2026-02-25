import { useState, useEffect, useRef } from 'react';
import { soundCardFlip, soundCardMatch, soundMismatch, soundWinFanfare } from './sounds';

const EMOJIS = ['🌸', '🌺', '🌹', '💐', '🌷', '🎂', '🎁', '💖', '⭐', '🦋',
    '🍰', '🎀', '🎊', '🌙', '✨', '💫'];

const PAIRS = [...EMOJIS.slice(0, 8), ...EMOJIS.slice(0, 8)];

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

export default function MemoryGame({ onWin }) {
    const [cards, setCards] = useState(() =>
        shuffle(PAIRS).map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }))
    );
    const [selected, setSelected] = useState([]);
    const [moves, setMoves] = useState(0);
    const [locked, setLocked] = useState(false);
    const [won, setWon] = useState(false);
    const timerRef = useRef(null);

    const reset = () => {
        setCards(shuffle(PAIRS).map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false })));
        setSelected([]);
        setMoves(0);
        setLocked(false);
        setWon(false);
        clearTimeout(timerRef.current);
    };

    const flip = (id) => {
        if (locked) return;
        const card = cards.find(c => c.id === id);
        if (!card || card.flipped || card.matched) return;
        if (selected.length === 1 && selected[0].id === id) return;

        soundCardFlip();

        const next = cards.map(c => c.id === id ? { ...c, flipped: true } : c);
        setCards(next);

        const newSelected = [...selected, cards.find(c => c.id === id)];
        setSelected(newSelected);

        if (newSelected.length === 2) {
            setMoves(m => m + 1);
            setLocked(true);
            timerRef.current = setTimeout(() => {
                const [a, b] = newSelected;
                if (a.emoji === b.emoji) {
                    soundCardMatch();
                    setCards(prev => prev.map(c =>
                        c.id === a.id || c.id === b.id ? { ...c, matched: true } : c
                    ));
                    setCards(prev => {
                        const allMatched = prev.every(c => c.matched);
                        if (allMatched) { setWon(true); soundWinFanfare(); onWin?.(); }
                        return prev;
                    });
                } else {
                    soundMismatch();
                    setCards(prev => prev.map(c =>
                        c.id === a.id || c.id === b.id ? { ...c, flipped: false } : c
                    ));
                }
                setSelected([]);
                setLocked(false);
            }, 900);
        }
    };

    return (
        <div className="cake-game" style={{ maxWidth: 560 }}>
            {won ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <div style={{ fontSize: '4rem', marginBottom: 16 }}>🏆🎉</div>
                    <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--color-secondary)', fontSize: '2rem', marginBottom: 12 }}>
                        ¡Ganaste en {moves} movimientos!
                    </h3>
                    <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: 24 }}>¡Eres increíble! 💖</p>
                    <button className="btn btn-primary" onClick={reset}>Jugar de nuevo</button>
                </div>
            ) : (
                <>
                    <div className="cake-score-board" style={{ marginBottom: 20 }}>
                        <div className="score-item">
                            <div className="score-label">Movimientos</div>
                            <div className="score-value">{moves}</div>
                        </div>
                        <div className="score-item">
                            <div className="score-label">Parejas</div>
                            <div className="score-value" style={{ color: 'var(--color-teal)' }}>
                                {cards.filter(c => c.matched).length / 2} / 8
                            </div>
                        </div>
                    </div>
                    <div className="memory-grid">
                        {cards.map(card => (
                            <div
                                key={card.id}
                                className={`memory-card ${card.flipped || card.matched ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
                                onClick={() => flip(card.id)}
                                id={`memory-card-${card.id}`}
                                aria-label={card.flipped || card.matched ? card.emoji : 'Carta boca abajo'}
                            >
                                <div className="memory-card-face memory-card-back">🌟</div>
                                <div className="memory-card-face memory-card-front">{card.emoji}</div>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: 24, textAlign: 'center' }}>
                        <button className="btn btn-outline" onClick={reset} style={{ marginTop: 8 }}>
                            🔄 Reiniciar
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
