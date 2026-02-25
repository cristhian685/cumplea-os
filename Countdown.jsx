import { useState, useEffect, useRef } from 'react';

function getTimeLeft(targetDate) {
    const now = new Date();
    const target = new Date(targetDate);
    const diff = target - now;
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, past: true };
    return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        past: false,
    };
}

export default function Countdown() {
    const [targetDate, setTargetDate] = useState('');
    const [name, setName] = useState('');
    const [timeLeft, setTimeLeft] = useState(null);
    const [started, setStarted] = useState(false);
    const intervalRef = useRef(null);

    useEffect(() => {
        if (!started || !targetDate) return;
        const tick = () => setTimeLeft(getTimeLeft(targetDate));
        tick();
        intervalRef.current = setInterval(tick, 1000);
        return () => clearInterval(intervalRef.current);
    }, [started, targetDate]);

    const handleStart = () => {
        if (!targetDate) return;
        setStarted(true);
    };

    const pad = n => String(n).padStart(2, '0');

    const units = timeLeft
        ? [
            { label: 'Días', value: timeLeft.days },
            { label: 'Horas', value: pad(timeLeft.hours) },
            { label: 'Minutos', value: pad(timeLeft.minutes) },
            { label: 'Segundos', value: pad(timeLeft.seconds) },
        ]
        : [];

    return (
        <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
            {!started ? (
                <div className="countdown-inputs">
                    <input
                        type="text"
                        placeholder="¿Para quién es? (ej: Mamá, María...)"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        id="countdown-name"
                    />
                    <input
                        type="datetime-local"
                        value={targetDate}
                        onChange={e => setTargetDate(e.target.value)}
                        id="countdown-date"
                        style={{ colorScheme: 'dark' }}
                    />
                    <button
                        className="btn btn-primary"
                        onClick={handleStart}
                        disabled={!targetDate}
                        id="countdown-start"
                    >
                        🎉 Iniciar Cuenta Regresiva
                    </button>
                </div>
            ) : (
                <>
                    {name && (
                        <p style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '1.8rem',
                            color: 'var(--color-primary)',
                            marginBottom: 8
                        }}>
                            💖 Para {name}
                        </p>
                    )}
                    {timeLeft?.past ? (
                        <div>
                            <div style={{ fontSize: '5rem', marginBottom: 16 }}>🎆🎂🎆</div>
                            <h3 style={{
                                fontFamily: 'var(--font-display)',
                                color: 'var(--color-secondary)',
                                fontSize: '2.5rem',
                                marginBottom: 8
                            }}>
                                ¡Llegó el día! 🎉
                            </h3>
                            <p style={{ color: 'rgba(255,255,255,0.7)' }}>
                                ¡Feliz cumpleaños / Feliz Día de las Madres!
                            </p>
                        </div>
                    ) : (
                        <div className="countdown-display">
                            {units.map(u => (
                                <div key={u.label} className="countdown-unit">
                                    <div className="countdown-number">{u.value}</div>
                                    <div className="countdown-label">{u.label}</div>
                                </div>
                            ))}
                        </div>
                    )}
                    <button
                        className="btn btn-outline"
                        onClick={() => { setStarted(false); setTimeLeft(null); }}
                        style={{ marginTop: 16 }}
                        id="countdown-reset"
                    >
                        🔄 Cambiar fecha
                    </button>
                </>
            )}
        </div>
    );
}
