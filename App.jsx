import { useState, useEffect, useCallback, useRef } from 'react';
import FireworksCanvas from './FireworksCanvas';
import MemoryGame from './MemoryGame';
import CakeClickGame from './CakeClickGame';
import Countdown from './Countdown';
import { startBirthdayMusic, stopBirthdayMusic, setMasterVolume } from './sounds';

// ── Stars background ────────────────────────────────────────────────────────
const STAR_COUNT = 80;
const stars = Array.from({ length: STAR_COUNT }, (_, i) => ({
  id: i,
  size: Math.random() * 2.5 + 0.5,
  top: Math.random() * 100,
  left: Math.random() * 100,
  dur: (Math.random() * 4 + 2).toFixed(1),
  delay: (Math.random() * 3).toFixed(1),
}));

// ── Floating emojis ──────────────────────────────────────────────────────────
const FLOAT_EMOJIS = ['🌸', '💖', '🌺', '🎉', '✨', '💫', '🎊', '🌷', '🦋', '🌹', '🎈', '⭐'];
const floaters = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  emoji: FLOAT_EMOJIS[i % FLOAT_EMOJIS.length],
  left: (i * 7.5) % 100,
  dur: (Math.random() * 6 + 6).toFixed(1),
  delay: (Math.random() * 8).toFixed(1),
}));

// ── Wish cards data ──────────────────────────────────────────────────────────
const WISHES = [
  {
    icon: '💖',
    title: '¡Feliz Cumpleaños, Doris!',
    text: 'Tía Doris, hoy es tu día y el mundo entero celebra contigo. Que cada año vivido sea un tesoro y cada año por venir sea aún más maravilloso. ¡Te queremos muchísimo!',
    c1: '#ff6eb4', c2: '#fb7185',
  },
  {
    icon: '🌸',
    title: 'Eres Especial, Tía',
    text: 'Tener una tía como tú es uno de los regalos más grandes de la vida. Tu alegría, tu cariño y tu manera de hacer sentir especial a todos nos llena el corazón. ¡Hoy es tu día!',
    c1: '#c084fc', c2: '#a78bfa',
  },
  {
    icon: '🌟',
    title: 'Tu Sonrisa Ilumina Todo',
    text: 'Doris, tu sonrisa es capaz de alegrar hasta el día más gris. Que este cumpleaños te traiga tanta felicidad como tú le has dado a todos los que tenemos el privilegio de conocerte.',
    c1: '#fbbf24', c2: '#f97316',
  },
  {
    icon: '🎂',
    title: 'Un Año Más de Bendiciones',
    text: 'Que este nuevo año de vida esté repleto de salud, aventuras, risas y todos los sueños que tu corazón guarda. ¡Los fuegos artificiales de esta noche son todos para ti, Tía Doris! 🎆',
    c1: '#2dd4bf', c2: '#34d399',
  },
  {
    icon: '🦋',
    title: 'Gracias por Existir',
    text: 'Gracias por cada abrazo a tiempo, por cada palabra de aliento, por cada momento compartido en familia. Tía Doris, eres irremplazable y la familia no sería lo mismo sin ti.',
    c1: '#60a5fa', c2: '#38bdf8',
  },
  {
    icon: '🌺',
    title: '¡Que Sigan los Años!',
    text: 'Que este día sea el comienzo de tu mejor año. Que cada mañana te despiertes con salud, que cada noche te acuestes con paz, y que la felicidad siempre sea tu compañera, Tía querida. 🌹',
    c1: '#f472b6', c2: '#c084fc',
  },
];

// ── Petal component ──────────────────────────────────────────────────────────
function Petals({ active }) {
  const [petals, setPetals] = useState([]);
  const idRef = useRef(0);

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      const PETAL_EMOJIS = ['🌸', '🌺', '🌹', '🌷', '🌼', '💮', '🏵️'];
      const id = idRef.current++;
      const left = Math.random() * 100;
      const dur = (Math.random() * 4 + 4).toFixed(1);
      const delay = (Math.random() * 0.5).toFixed(2);
      const emoji = PETAL_EMOJIS[Math.floor(Math.random() * PETAL_EMOJIS.length)];
      setPetals(p => [...p, { id, left, dur, delay, emoji }]);
      setTimeout(() => setPetals(p => p.filter(pp => pp.id !== id)), (parseFloat(dur) + 0.5) * 1000);
    }, 300);
    return () => clearInterval(interval);
  }, [active]);

  return (
    <>
      {petals.map(p => (
        <div
          key={p.id}
          className="petal"
          style={{
            left: `${p.left}%`,
            '--dur': `${p.dur}s`,
            '--delay': `${p.delay}s`,
          }}
        >
          {p.emoji}
        </div>
      ))}
    </>
  );
}

// ── Wish Card Modal ──────────────────────────────────────────────────────────
function WishModal({ wish, onClose }) {
  if (!wish) return null;
  return (
    <div className="modal-overlay" onClick={onClose} id="wish-modal-overlay">
      <div className="modal-box" onClick={e => e.stopPropagation()} id="wish-modal">
        <span className="modal-emoji">{wish.icon}</span>
        <h2 className="modal-title">{wish.title}</h2>
        <p className="modal-text">{wish.text}</p>
        <button className="btn btn-primary" onClick={onClose} id="wish-modal-close">
          ¡Gracias! 💖
        </button>
      </div>
    </div>
  );
}

// ── Sections ─────────────────────────────────────────────────────────────────
const SECTIONS = [
  { id: 'inicio', label: '🏠 Inicio' },
  { id: 'fuegos', label: '🎆 Fuegos' },
  { id: 'mensajes', label: '💌 Mensajes' },
  { id: 'juegos', label: '🎮 Juegos' },
  { id: 'contador', label: '⏳ Contador' },
];

// ── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [activeSection, setActiveSection] = useState('inicio');
  const [fireworksRunning, setFireworksRunning] = useState(false);
  const [fireworkCount, setFireworkCount] = useState(0);
  const [selectedWish, setSelectedWish] = useState(null);
  const [petalsActive, setPetalsActive] = useState(false);
  const [activeGame, setActiveGame] = useState('cake');
  const [showWinModal, setShowWinModal] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [volume, setVolume] = useState(60);

  // Music toggle
  const toggleMusic = () => {
    if (musicOn) {
      stopBirthdayMusic();
      setMusicOn(false);
    } else {
      startBirthdayMusic();
      setMusicOn(true);
    }
  };

  // Volume
  useEffect(() => {
    setMasterVolume(volume / 100);
  }, [volume]);

  // Cleanup music on unmount
  useEffect(() => () => stopBirthdayMusic(), []);

  const scrollTo = (id) => {
    setActiveSection(id);
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleWin = useCallback(() => {
    setShowWinModal(true);
    setFireworksRunning(true);
    setTimeout(() => setFireworksRunning(false), 5000);
  }, []);

  const togglePetals = () => {
    setPetalsActive(p => !p);
  };

  return (
    <div className="app">
      {/* Stars */}
      <div className="stars-bg">
        {stars.map(s => (
          <div
            key={s.id}
            className="star"
            style={{
              width: s.size, height: s.size,
              top: `${s.top}%`, left: `${s.left}%`,
              '--dur': `${s.dur}s`, '--delay': `${s.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Petals rain */}
      <Petals active={petalsActive} />

      {/* Nav */}
      <nav className="nav" id="main-nav">
        <div className="nav-logo">🌸 Doris 🎂</div>
        <div className="nav-links">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              className={`nav-link ${activeSection === s.id ? 'active' : ''}`}
              onClick={() => scrollTo(s.id)}
              id={`nav-${s.id}`}
            >
              {s.label}
            </button>
          ))}
          {/* Music controls */}
          <button
            className="nav-link"
            onClick={toggleMusic}
            id="nav-music-btn"
            title={musicOn ? 'Apagar música' : 'Encender música'}
            style={{ color: musicOn ? '#fbbf24' : 'rgba(255,255,255,0.5)' }}
          >
            {musicOn ? '🎵 Música' : '🔇 Música'}
          </button>
          <input
            type="range" min="0" max="100" value={volume}
            onChange={e => setVolume(Number(e.target.value))}
            id="nav-volume"
            title="Volumen"
            style={{
              width: 70, accentColor: 'var(--color-primary)',
              cursor: 'pointer', verticalAlign: 'middle',
            }}
          />
        </div>
      </nav>

      {/* ── HERO ── */}
      <section id="section-inicio" className="hero" style={{ paddingTop: '100px' }}>
        <div className="floating-emojis">
          {floaters.map(f => (
            <div
              key={f.id}
              className="float-emoji"
              style={{ left: `${f.left}%`, '--dur': `${f.dur}s`, '--delay': `${f.delay}s` }}
            >
              {f.emoji}
            </div>
          ))}
        </div>

        <div
          className="hero-badge"
          style={{ position: 'relative', zIndex: 2 }}
        >
          🎂 Celebrando a Tía Doris 🎂
        </div>

        <h1 className="hero-title glow-text" style={{ position: 'relative', zIndex: 2 }}>
          ¡Feliz Cumple,<br />Tía Doris! 🎂
        </h1>

        <p className="hero-subtitle" style={{ position: 'relative', zIndex: 2 }}>
          Una celebración llena de fuegos artificiales, amor y magia,
          porque mereces que el cielo entero brille solo para ti. 🌸🎆✨
        </p>

        <div className="hero-buttons" style={{ position: 'relative', zIndex: 2 }}>
          <button
            className="btn btn-primary"
            onClick={() => scrollTo('fuegos')}
            id="hero-fireworks-btn"
          >
            🎆 Ver Fuegos Artificiales
          </button>
          <button
            className="btn btn-secondary"
            onClick={togglePetals}
            id="hero-petals-btn"
          >
            {petalsActive ? '🌸 Detener Pétalos' : '🌸 Lluvia de Pétalos'}
          </button>
          <button
            className="btn btn-outline"
            onClick={() => scrollTo('juegos')}
            id="hero-games-btn"
          >
            🎮 Jugar
          </button>
        </div>

        {/* Hero stats */}
        <div style={{
          display: 'flex', gap: 32, flexWrap: 'wrap', justifyContent: 'center',
          marginTop: 16, position: 'relative', zIndex: 2
        }}>
          {[
            { v: '🎂', l: 'Cumpleaños Doris' },
            { v: '🎆', l: 'Fuegos Wow' },
            { v: '🎮', l: '2 Juegos' },
            { v: '💖', l: 'Con Mucho Amor' },
          ].map(item => (
            <div key={item.l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem' }}>{item.v}</div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginTop: 4, letterSpacing: '0.08em' }}>{item.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FIREWORKS ── */}
      <section id="section-fuegos" className="fireworks-section">
        <h2 className="section-title glow-text" style={{ color: 'var(--color-secondary)' }}>
          🎆 Fuegos Artificiales
        </h2>
        <p className="section-sub">
          ¡Presiona el botón para lanzar cohetes o haz clic en el lienzo para explotar fuegos donde quieras!
        </p>

        <div className="fireworks-canvas-wrapper">
          <FireworksCanvas
            running={fireworksRunning}
            onCount={setFireworkCount}
          />
          <div style={{
            position: 'absolute',
            top: 12, right: 16,
            background: 'rgba(0,0,0,0.5)',
            borderRadius: 50,
            padding: '6px 14px',
            fontSize: '0.85rem',
            color: 'var(--color-secondary)',
            backdropFilter: 'blur(4px)',
          }}>
            🎆 {fireworkCount} lanzados
          </div>
        </div>

        <div className="fireworks-controls">
          <button
            className={`btn ${fireworksRunning ? 'btn-outline' : 'btn-primary'}`}
            onClick={() => setFireworksRunning(r => !r)}
            id="fireworks-toggle-btn"
            style={{ minWidth: 180 }}
          >
            {fireworksRunning ? '⏹ Detener' : '▶ Auto Lanzar'}
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setFireworksRunning(true);
              setTimeout(() => setFireworksRunning(false), 8000);
            }}
            id="fireworks-show-btn"
          >
            🎆 Show Completo (8s)
          </button>
          <button
            className="btn"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
            onClick={togglePetals}
            id="fireworks-petals-btn"
          >
            {petalsActive ? '🌸 Parar Pétalos' : '🌸 Pétalos'}
          </button>
        </div>
      </section>

      {/* ── WISHES ── */}
      <section id="section-mensajes" className="wishes-section">
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 className="section-title">💌 Mensajes de Amor</h2>
          <p className="section-sub">Haz clic en cada tarjeta para leer un mensaje especial</p>
        </div>

        <div className="wishes-grid">
          {WISHES.map((w, i) => (
            <div
              key={i}
              className="wish-card glass"
              style={{ '--card-color1': w.c1, '--card-color2': w.c2 }}
              onClick={() => setSelectedWish(w)}
              id={`wish-card-${i}`}
              role="button"
              tabIndex={0}
              aria-label={`Mensaje: ${w.title}`}
            >
              <span className="wish-card-icon">{w.icon}</span>
              <h3 className="wish-card-title">{w.title}</h3>
              <p className="wish-card-text">{w.text.substring(0, 80)}…</p>
              <div style={{ marginTop: 16, color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>
                Toca para leer completo →
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── GAMES ── */}
      <section id="section-juegos" className="game-section">
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 className="section-title">🎮 Juegos Divertidos</h2>
          <p className="section-sub">¡Juega y celebra de manera interactiva!</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16 }}>
            <button
              className={`btn ${activeGame === 'cake' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveGame('cake')}
              id="game-tab-cake"
            >
              🎂 Pastel Mágico
            </button>
            <button
              className={`btn ${activeGame === 'memory' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveGame('memory')}
              id="game-tab-memory"
            >
              🧩 Memoria
            </button>
          </div>
        </div>

        {activeGame === 'cake' ? (
          <div className="glass" style={{ padding: '40px 24px', maxWidth: 700, margin: '0 auto' }}>
            <h3 style={{ textAlign: 'center', fontFamily: 'var(--font-display)', color: 'var(--color-secondary)', fontSize: '1.8rem', marginBottom: 8 }}>
              🎂 Pastel Mágico
            </h3>
            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.6)', marginBottom: 24, fontSize: '0.9rem' }}>
              ¡Haz clic en el pastel para celebrar! Sube todos los niveles 🎆
            </p>
            <CakeClickGame onBurst={() => { }} />
          </div>
        ) : (
          <div className="glass" style={{ padding: '40px 24px', maxWidth: 560, margin: '0 auto' }}>
            <h3 style={{ textAlign: 'center', fontFamily: 'var(--font-display)', color: 'var(--color-accent)', fontSize: '1.8rem', marginBottom: 8 }}>
              🧩 Juego de Memoria
            </h3>
            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.6)', marginBottom: 24, fontSize: '0.9rem' }}>
              Encuentra todas las parejas de emojis. ¡Intenta hacerlo en pocos movimientos!
            </p>
            <MemoryGame onWin={handleWin} />
          </div>
        )}
      </section>

      {/* ── COUNTDOWN ── */}
      <section id="section-contador" className="countdown-section">
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 className="section-title" style={{ color: 'var(--color-teal)' }}>
            ⏳ Cuenta Regresiva
          </h2>
          <p className="section-sub">
            Personaliza y cuenta los días para la celebración especial
          </p>
        </div>
        <div className="glass" style={{ padding: '48px 24px', maxWidth: 700, margin: '0 auto' }}>
          <Countdown />
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <p style={{ fontSize: '2.5rem', marginBottom: 12 }}>🎂🎆🎂</p>
        <p>Hecho con <span>💖</span> para la persona más especial de la familia</p>
        <p style={{ marginTop: 6, fontSize: '1.1rem', color: 'rgba(255,255,255,0.55)' }}>¡Feliz Cumpleaños, Tía Doris! 🌹✨</p>
        <p style={{ marginTop: 4 }}>Que todos tus sueños se hagan realidad este año 🌟</p>
      </footer>

      {/* ── Wish Modal ── */}
      <WishModal wish={selectedWish} onClose={() => setSelectedWish(null)} />

      {/* ── Win Modal ── */}
      {showWinModal && (
        <div className="modal-overlay" onClick={() => setShowWinModal(false)} id="win-modal-overlay">
          <div className="modal-box" onClick={e => e.stopPropagation()} id="win-modal">
            <span className="modal-emoji">🏆🎆</span>
            <h2 className="modal-title">¡Increíble!</h2>
            <p className="modal-text">
              ¡Completaste el juego de memoria! Eres tan inteligente y especial como tú, Tía Doris. ¡Este logro es para celebrarte en tu cumpleaños! 🎂💖
            </p>
            <button
              className="btn btn-primary"
              onClick={() => setShowWinModal(false)}
              id="win-modal-close"
            >
              🎉 ¡Gracias!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
