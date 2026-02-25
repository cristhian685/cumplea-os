// ══════════════════════════════════════════════════════════════════════════════
//  REALISTIC FIREWORKS SOUND ENGINE  –  Web Audio API (no audio files needed)
// ══════════════════════════════════════════════════════════════════════════════

let ctx = null;
let masterGain = null;
let musicInterval = null;
let musicPlaying = false;

// ── Audio Context (lazy init) ─────────────────────────────────────────────────
function getCtx() {
    if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.7;
        masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
}

// ── Helper: White noise buffer ────────────────────────────────────────────────
function createNoiseBuffer(c, seconds) {
    const len = Math.ceil(c.sampleRate * seconds);
    const buffer = c.createBuffer(1, len, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
}

// ── Helper: schedule a simple tone ───────────────────────────────────────────
function tone({ frequency = 440, type = 'sine', start = 0,
    gainStart = 0.3, gainEnd = 0.0001,
    duration = 0.3, detune = 0 } = {}) {
    const c = getCtx();
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    osc.detune.value = detune;
    g.gain.setValueAtTime(gainStart, now + start);
    g.gain.exponentialRampToValueAtTime(
        Math.max(gainEnd, 0.00001), now + start + duration
    );
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now + start);
    osc.stop(now + start + duration + 0.05);
}

// ── Helper: schedule a noise burst with optional bandpass ─────────────────────
function noise({ start = 0, duration = 0.2, gainStart = 0.5, gainEnd = 0.0001,
    filterType = 'lowpass', filterFreq = 800, filterQ = 1,
    rate = 1 } = {}) {
    const c = getCtx();
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, duration + 0.1);
    src.playbackRate.value = rate;

    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;
    filter.Q.value = filterQ;

    const g = c.createGain();
    g.gain.setValueAtTime(gainStart, now + start);
    g.gain.exponentialRampToValueAtTime(
        Math.max(gainEnd, 0.00001), now + start + duration
    );

    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(now + start);
    src.stop(now + start + duration + 0.1);
}

// ══════════════════════════════════════════════════════════════════════════════
//  🚀  ROCKET LAUNCH  –  Rising hiss + vibration
// ══════════════════════════════════════════════════════════════════════════════
export function soundFireworkLaunch() {
    const c = getCtx();

    // 1. Whoosh — rising bandpass noise
    {
        const src = c.createBufferSource();
        src.buffer = createNoiseBuffer(c, 0.7);
        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(300, c.currentTime);
        filter.frequency.exponentialRampToValueAtTime(3000, c.currentTime + 0.6);
        filter.Q.value = 2;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, c.currentTime);
        g.gain.linearRampToValueAtTime(0.22, c.currentTime + 0.25);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.65);
        src.connect(filter); filter.connect(g); g.connect(masterGain);
        src.start(c.currentTime); src.stop(c.currentTime + 0.75);
    }

    // 2. High-pass tail — thin jet sound
    noise({
        start: 0.05, duration: 0.5,
        gainStart: 0.06, gainEnd: 0.0001,
        filterType: 'highpass', filterFreq: 2000, filterQ: 0.5,
    });

    // 3. Subtle low rumble at launch
    tone({
        frequency: 120, type: 'sawtooth', start: 0, duration: 0.18,
        gainStart: 0.08, gainEnd: 0.0001
    });
}

// ══════════════════════════════════════════════════════════════════════════════
//  💥  FIREWORK EXPLOSION  –  Real layered boom + crackle + sparkle
// ══════════════════════════════════════════════════════════════════════════════
export function soundFireworkExplosion() {
    const c = getCtx();

    // ─── Layer 1: INITIAL THUD (low-frequency impact) ────────────────────────
    {
        const src = c.createBufferSource();
        src.buffer = createNoiseBuffer(c, 0.12);
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 180;
        lp.Q.value = 0.7;
        const g = c.createGain();
        g.gain.setValueAtTime(1.2, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.00001, c.currentTime + 0.35);
        src.connect(lp); lp.connect(g); g.connect(masterGain);
        src.start(c.currentTime); src.stop(c.currentTime + 0.4);

        // Low sine punch to reinforce thud
        tone({
            frequency: 55, type: 'sine', start: 0, duration: 0.3,
            gainStart: 0.8, gainEnd: 0.0001
        });
        tone({
            frequency: 90, type: 'sine', start: 0, duration: 0.2,
            gainStart: 0.5, gainEnd: 0.0001
        });
    }

    // ─── Layer 2: MID-RANGE BANG (body of explosion) ─────────────────────────
    noise({
        start: 0, duration: 0.6,
        gainStart: 0.55, gainEnd: 0.0001,
        filterType: 'bandpass', filterFreq: 600, filterQ: 0.4,
    });

    // ─── Layer 3: HIGH CRACK (sharp attack) ──────────────────────────────────
    noise({
        start: 0, duration: 0.04,
        gainStart: 0.9, gainEnd: 0.0001,
        filterType: 'highpass', filterFreq: 3000, filterQ: 0.5,
    });

    // ─── Layer 4: CRACKLE (random pops scattered in time) ────────────────────
    const crackleCount = 18 + Math.floor(Math.random() * 14);
    for (let i = 0; i < crackleCount; i++) {
        const delay = 0.05 + Math.random() * 0.9;
        const fHi = 4000 + Math.random() * 8000;
        const dur = 0.015 + Math.random() * 0.04;
        const gStart = 0.06 + Math.random() * 0.18;
        noise({
            start: delay, duration: dur,
            gainStart: gStart, gainEnd: 0.0001,
            filterType: 'bandpass', filterFreq: fHi, filterQ: 3,
        });
    }

    // ─── Layer 5: SPARKLE SHIMMER (high-frequency sizzle while fading) ────────
    {
        const src = c.createBufferSource();
        src.buffer = createNoiseBuffer(c, 1.4);
        src.playbackRate.value = 1;
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 5000;
        hp.Q.value = 0.3;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, c.currentTime + 0.05);
        g.gain.linearRampToValueAtTime(0.12, c.currentTime + 0.15);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.4);
        src.connect(hp); hp.connect(g); g.connect(masterGain);
        src.start(c.currentTime + 0.03);
        src.stop(c.currentTime + 1.5);
    }

    // ─── Layer 6: DISTANT ECHO (simulates reverb tail) ────────────────────────
    {
        const delay = c.createDelay(2.0);
        delay.delayTime.value = 0.22;
        const echoBuf = createNoiseBuffer(c, 0.3);
        const src = c.createBufferSource();
        src.buffer = echoBuf;
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 400;
        const g = c.createGain();
        g.gain.setValueAtTime(0.18, c.currentTime + 0.2);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.8);
        const echoGain = c.createGain();
        echoGain.gain.value = 0.35;
        src.connect(lp);
        lp.connect(delay);
        delay.connect(echoGain);
        echoGain.connect(g);
        g.connect(masterGain);
        src.start(c.currentTime + 0.15);
        src.stop(c.currentTime + 1.0);
    }
}

// ══════════════════════════════════════════════════════════════════════════════
//  🎂  CAKE CLICK  –  fun pop
// ══════════════════════════════════════════════════════════════════════════════
export function soundCakeClick(level = 1) {
    const f = 350 + level * 55;
    tone({ frequency: f, type: 'triangle', duration: 0.12, gainStart: 0.35 });
    tone({ frequency: f * 1.5, type: 'sine', duration: 0.08, gainStart: 0.18, start: 0.04 });
}

// ══════════════════════════════════════════════════════════════════════════════
//  🧩  MEMORY GAME SOUNDS
// ══════════════════════════════════════════════════════════════════════════════
export function soundCardFlip() {
    noise({
        duration: 0.06, gainStart: 0.18, gainEnd: 0.0001,
        filterType: 'bandpass', filterFreq: 1200, filterQ: 2
    });
    tone({ frequency: 700, type: 'triangle', duration: 0.07, gainStart: 0.15 });
}

export function soundCardMatch() {
    [523, 659, 784, 1047].forEach((f, i) => {
        tone({
            frequency: f, type: 'sine', duration: 0.4,
            gainStart: 0.22, start: i * 0.1
        });
    });
}

export function soundMismatch() {
    tone({ frequency: 200, type: 'sawtooth', duration: 0.18, gainStart: 0.2 });
    tone({ frequency: 160, type: 'sawtooth', duration: 0.18, gainStart: 0.15, start: 0.1 });
}

// ══════════════════════════════════════════════════════════════════════════════
//  🏆  WIN FANFARE
// ══════════════════════════════════════════════════════════════════════════════
export function soundWinFanfare() {
    const melody = [
        { f: 523, t: 0 }, { f: 659, t: 0.12 }, { f: 784, t: 0.24 },
        { f: 1047, t: 0.36 }, { f: 1319, t: 0.5 }, { f: 1047, t: 0.64 },
        { f: 1319, t: 0.76 }, { f: 1568, t: 0.9 },
    ];
    melody.forEach(({ f, t }) => {
        tone({ frequency: f, type: 'sine', duration: 0.22, gainStart: 0.28, start: t });
        tone({ frequency: f, type: 'triangle', duration: 0.3, gainStart: 0.1, start: t, detune: 7 });
    });
    [523, 659, 784, 1047].forEach(f => {
        tone({ frequency: f, type: 'sine', duration: 0.9, gainStart: 0.18, start: 1.1 });
    });
    // Mini firework for fanfare
    setTimeout(soundFireworkExplosion, 600);
    setTimeout(soundFireworkExplosion, 1200);
}

// ══════════════════════════════════════════════════════════════════════════════
//  ⬆️  LEVEL UP JINGLE
// ══════════════════════════════════════════════════════════════════════════════
export function soundLevelUp() {
    [400, 500, 630, 850].forEach((f, i) => {
        tone({ frequency: f, type: 'square', duration: 0.14, gainStart: 0.18, start: i * 0.1 });
    });
}

// ══════════════════════════════════════════════════════════════════════════════
//  🎵  BIRTHDAY BACKGROUND MELODY
// ══════════════════════════════════════════════════════════════════════════════
const MELODY = [
    { f: 392, d: 0.22 }, { f: 392, d: 0.11 }, { f: 440, d: 0.33 },
    { f: 392, d: 0.33 }, { f: 523, d: 0.33 }, { f: 494, d: 0.66 },
    { f: 392, d: 0.22 }, { f: 392, d: 0.11 }, { f: 440, d: 0.33 },
    { f: 392, d: 0.33 }, { f: 587, d: 0.33 }, { f: 523, d: 0.66 },
    { f: 392, d: 0.22 }, { f: 392, d: 0.11 }, { f: 784, d: 0.33 },
    { f: 659, d: 0.33 }, { f: 523, d: 0.33 }, { f: 494, d: 0.33 },
    { f: 440, d: 0.33 },
    { f: 698, d: 0.22 }, { f: 698, d: 0.11 }, { f: 659, d: 0.33 },
    { f: 523, d: 0.33 }, { f: 587, d: 0.33 }, { f: 523, d: 0.66 },
    { f: 0, d: 0.5 },
];

export function startBirthdayMusic() {
    if (musicPlaying) return;
    musicPlaying = true;
    getCtx();

    let step = 0;
    let nextTime = ctx.currentTime + 0.1;

    function scheduleNote() {
        if (!musicPlaying) return;
        const c = getCtx();
        const note = MELODY[step % MELODY.length];
        step++;

        if (note.f > 0) {
            tone({
                frequency: note.f, type: 'triangle', start: Math.max(0, nextTime - c.currentTime),
                gainStart: 0.11, gainEnd: 0.001, duration: note.d * 0.82
            });
            tone({
                frequency: note.f * 0.75, type: 'sine', start: Math.max(0, nextTime - c.currentTime),
                gainStart: 0.045, gainEnd: 0.001, duration: note.d * 0.82
            });
        }

        nextTime += note.d;
        const delay = Math.max(10, (nextTime - c.currentTime - 0.08) * 1000);
        musicInterval = setTimeout(scheduleNote, delay);
    }

    scheduleNote();
}

export function stopBirthdayMusic() {
    musicPlaying = false;
    clearTimeout(musicInterval);
}

export function isMusicPlaying() { return musicPlaying; }

export function setMasterVolume(v) {
    if (masterGain) masterGain.gain.value = Math.max(0, Math.min(1.2, v));
}
