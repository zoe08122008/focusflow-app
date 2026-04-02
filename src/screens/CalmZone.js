import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ensureAudioReady } from '../services/audio';

// --- Robust ambient noise generators (buffer-based, browser-safe) ---
function createNoiseSource(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

const SOUNDS = [
  { id: 'white',  label: 'Blanc',  emoji: '🤍', color: '#eceff1', textColor: '#455a64' },
  { id: 'rain',   label: 'Pluie',  emoji: '🌧️', color: '#e3f2fd', textColor: '#1565c0' },
  { id: 'ocean',  label: 'Vagues', emoji: '🌊', color: '#e0f7fa', textColor: '#006064' },
  { id: 'none',   label: 'Silence', emoji: '🔇', color: '#f3e5f5', textColor: '#6a1b9a' },
];

const BREATHING_PROGRAMS = [
  {
    id: 'calm',
    label: 'Retour au calme',
    emoji: '😌',
    color: '#a5d6a7',
    steps: [
      { phase: 'Inspire', duration: 4, color: '#4caf50', scale: 1.4, emoji: '👃' },
      { phase: 'Retiens', duration: 2, color: '#ff9800', scale: 1.4, emoji: '⏸️' },
      { phase: 'Expire',  duration: 6, color: '#2196f3', scale: 1.0, emoji: '💨' },
    ],
  },
  {
    id: 'box',
    label: 'Cohérence 4-4-4',
    emoji: '🔲',
    color: '#90caf9',
    steps: [
      { phase: 'Inspire', duration: 4, color: '#4caf50', scale: 1.4, emoji: '👃' },
      { phase: 'Retiens', duration: 4, color: '#ff9800', scale: 1.4, emoji: '⏸️' },
      { phase: 'Expire',  duration: 4, color: '#2196f3', scale: 1.0, emoji: '💨' },
      { phase: 'Retiens', duration: 4, color: '#9c27b0', scale: 1.0, emoji: '⏸️' },
    ],
  },
  {
    id: 'belly',
    label: 'Ventre doux',
    emoji: '🫁',
    color: '#ffcc80',
    steps: [
      { phase: 'Gonfle le ventre', duration: 5, color: '#4caf50', scale: 1.5, emoji: '🟢' },
      { phase: 'Retiens',          duration: 2, color: '#ff9800', scale: 1.5, emoji: '⏸️' },
      { phase: 'Vide le ventre',   duration: 5, color: '#2196f3', scale: 1.0, emoji: '🔵' },
    ],
  },
];

const TOTAL_CYCLES = 5; // cycles per session

export default function CalmZone() {
  const navigate = useNavigate();
  const [sound, setSound] = useState('white');
  const [program, setProgram] = useState(null);
  const [running, setRunning] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [cycleCount, setCycleCount] = useState(0);
  const [done, setDone] = useState(false);

  const audioCtxRef = useRef(null);
  const gainRef = useRef(null);
  const sourceRef = useRef(null);
  const fxNodeRef = useRef(null);
  const lfoRef = useRef(null);
  const lfoGainRef = useRef(null);
  const swellGainRef = useRef(null);
  const timerRef = useRef(null);
  const intervalRef = useRef(null);

  // --- Audio ---
  const startAudio = useCallback(async (soundId) => {
    stopAudio();
    if (soundId === 'none') return;

    const ctx = await ensureAudioReady();
    if (!ctx) return;
    audioCtxRef.current = ctx;

    const source = createNoiseSource(ctx);
    sourceRef.current = source;

    let fxNode = null;
    let targetGain = 0.22;
    if (soundId === 'rain') {
      // Rain: softer highs
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(1800, ctx.currentTime);
      lowpass.Q.setValueAtTime(0.7, ctx.currentTime);
      fxNode = lowpass;
    } else if (soundId === 'ocean') {
      // Ocean: filtered noise + gentle swell in volume
      targetGain = 0.34;
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(80, ctx.currentTime);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(1200, ctx.currentTime);
      lowpass.Q.setValueAtTime(0.8, ctx.currentTime);

      const swellGain = ctx.createGain();
      swellGain.gain.setValueAtTime(0.2, ctx.currentTime);
      swellGainRef.current = swellGain;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.12, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(swellGain.gain);
      lfo.start();
      lfoRef.current = lfo;
      lfoGainRef.current = lfoGain;

      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(swellGain);
      fxNode = swellGain;
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 0.6);
    gain.connect(ctx.destination);
    gainRef.current = gain;

    if (fxNode && soundId !== 'ocean') {
      fxNodeRef.current = fxNode;
      source.connect(fxNode);
      fxNode.connect(gain);
    } else if (fxNode && soundId === 'ocean') {
      fxNodeRef.current = fxNode;
      fxNode.connect(gain);
    } else {
      source.connect(gain);
    }

    source.start();
  }, []);

  const stopAudio = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    try {
      if (gainRef.current) {
        gainRef.current.gain.cancelScheduledValues(ctx.currentTime);
        gainRef.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.25);
      }
      if (sourceRef.current) {
        sourceRef.current.stop(ctx.currentTime + 0.26);
      }
      if (lfoRef.current) {
        lfoRef.current.stop(ctx.currentTime + 0.26);
      }
    } catch {}

    setTimeout(() => {
      try { sourceRef.current?.disconnect(); } catch {}
      try { fxNodeRef.current?.disconnect(); } catch {}
      try { swellGainRef.current?.disconnect(); } catch {}
      try { lfoGainRef.current?.disconnect(); } catch {}
      try { gainRef.current?.disconnect(); } catch {}
      try { lfoRef.current?.disconnect(); } catch {}
      sourceRef.current = null;
      fxNodeRef.current = null;
      swellGainRef.current = null;
      lfoGainRef.current = null;
      gainRef.current = null;
      lfoRef.current = null;
      audioCtxRef.current = null;
    }, 300);
  }, []);

  useEffect(() => {
    return () => { stopAudio(); clearInterval(intervalRef.current); };
  }, [stopAudio]);

  // --- Breathing logic ---
  const startBreathing = useCallback(() => {
    if (!program) return;
    startAudio(sound);
    setRunning(true);
    setStepIdx(0);
    setCycleCount(0);
    setDone(false);
    const steps = program.steps;
    let sIdx = 0;
    let cIdx = 0;
    let remaining = steps[0].duration;
    setCountdown(remaining);

    intervalRef.current = setInterval(() => {
      remaining--;
      setCountdown(remaining);
      if (remaining <= 0) {
        sIdx = (sIdx + 1) % steps.length;
        if (sIdx === 0) {
          cIdx++;
          setCycleCount(cIdx);
          if (cIdx >= TOTAL_CYCLES) {
            clearInterval(intervalRef.current);
            setRunning(false);
            setDone(true);
            stopAudio();
            return;
          }
        }
        remaining = steps[sIdx].duration;
        setStepIdx(sIdx);
        setCountdown(remaining);
      }
    }, 1000);
  }, [program, sound, startAudio, stopAudio]);

  const stopBreathing = useCallback(() => {
    clearInterval(intervalRef.current);
    setRunning(false);
    stopAudio();
  }, [stopAudio]);

  const currentStep = program ? program.steps[stepIdx] : null;
  const progressPct = program && currentStep
    ? ((currentStep.duration - countdown) / currentStep.duration) * 100
    : 0;
  const cycleProgress = Math.min((cycleCount / TOTAL_CYCLES) * 100, 100);

  return (
    <div style={{ ...styles.screen, background: program ? program.color + '55' : '#e8f5e9' }}>
      {/* Header */}
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => { stopBreathing(); navigate('/home'); }}>←</button>
        <div>
          <h1 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 900, margin: 0 }}>🌿 Zone Calme</h1>
          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem' }}>Respiration · Sons doux</div>
        </div>
        <div style={styles.cycleBadge}>{cycleCount}/{TOTAL_CYCLES} 🔄</div>
      </div>

      {/* Done screen */}
      {done && (
        <div style={styles.doneCard}>
          <div style={{ fontSize: '3.5rem' }}>🌟</div>
          <div style={{ fontWeight: 900, fontSize: '1.4rem', color: '#1b5e20' }}>Bravo ! Session terminée !</div>
          <div style={{ color: '#2e7d32', fontSize: '0.9rem' }}>Tu as fait {TOTAL_CYCLES} cycles de respiration.</div>
          <button style={styles.restartBtn} onClick={() => { setDone(false); setCycleCount(0); setStepIdx(0); }}>
            Recommencer
          </button>
          <button style={styles.homeBtn} onClick={() => navigate('/home')}>
            Retour à l'accueil →
          </button>
        </div>
      )}

      {/* Breathing circle */}
      {!done && (
        <div style={styles.circleSection}>
          <div
            style={{
              ...styles.breathCircle,
              transform: running ? `scale(${currentStep?.scale ?? 1})` : 'scale(1)',
              background: running
                ? `radial-gradient(circle, ${currentStep?.color ?? '#4caf50'}55, ${currentStep?.color ?? '#4caf50'}22)`
                : 'radial-gradient(circle, #a5d6a755, #c8e6c922)',
              boxShadow: running
                ? `0 0 60px ${currentStep?.color ?? '#4caf50'}44`
                : '0 0 30px rgba(76,175,80,0.2)',
              transition: running ? `transform ${currentStep?.duration ?? 1}s ease-in-out` : 'all 0.5s ease',
            }}
          >
            {running ? (
              <>
                <div style={{ fontSize: '2rem' }}>{currentStep?.emoji}</div>
                <div style={{ fontWeight: 900, fontSize: '1.1rem', color: currentStep?.color }}>{currentStep?.phase}</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: currentStep?.color }}>{countdown}</div>
              </>
            ) : (
              <>
                <div style={{ fontSize: '2.5rem' }}>🌿</div>
                <div style={{ fontWeight: 700, color: '#388e3c', textAlign: 'center', fontSize: '0.9rem' }}>
                  {program ? 'Prêt !\nAppuie sur Démarrer' : 'Choisis un exercice'}
                </div>
              </>
            )}
          </div>

          {/* Cycle progress */}
          {running && (
            <div style={styles.cycleBar}>
              <div style={{ ...styles.cycleFill, width: `${cycleProgress}%` }} />
            </div>
          )}
        </div>
      )}

      {/* Program selector */}
      {!running && !done && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>🫁 Exercice de respiration</div>
          <div style={styles.programGrid}>
            {BREATHING_PROGRAMS.map(p => (
              <button
                key={p.id}
                style={{
                  ...styles.programBtn,
                  background: program?.id === p.id ? p.color : '#fff',
                  border: `2px solid ${program?.id === p.id ? '#388e3c' : '#e0e0e0'}`,
                }}
                onClick={() => setProgram(p)}
              >
                <span style={{ fontSize: '1.4rem' }}>{p.emoji}</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{p.label}</span>
                <span style={{ fontSize: '0.7rem', color: '#9e9e9e' }}>
                  {p.steps.map(s => s.duration).join('-')}s
                </span>
              </button>
            ))}
          </div>

          {program && (
            <button style={styles.startBtn} onClick={startBreathing}>
              Démarrer 🌿
            </button>
          )}
        </div>
      )}

      {running && (
        <div style={{ padding: '0 16px', textAlign: 'center' }}>
          <button style={styles.stopBtn} onClick={stopBreathing}>⏹ Arrêter</button>
        </div>
      )}

      {/* Sound selector */}
      {!running && !done && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>🔊 Son ambiant</div>
          <div style={styles.soundGrid}>
            {SOUNDS.map(s => (
              <button
                key={s.id}
                style={{
                  ...styles.soundBtn,
                  background: sound === s.id ? s.color : '#fff',
                  border: `2px solid ${sound === s.id ? s.textColor : '#e0e0e0'}`,
                  color: sound === s.id ? s.textColor : '#9e9e9e',
                }}
                onClick={() => {
                  setSound(s.id);
                  if (!running) { startAudio(s.id); /* preview */ setTimeout(stopAudio, 3000); }
                }}
              >
                <span style={{ fontSize: '1.4rem' }}>{s.emoji}</span>
                <span style={{ fontWeight: 700, fontSize: '0.8rem' }}>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tips */}
      {!running && !done && (
        <div style={styles.tipCard}>
          <div style={{ fontWeight: 800, marginBottom: 4, color: '#1b5e20' }}>💡 Astuce</div>
          <div style={{ fontSize: '0.85rem', color: '#2e7d32', lineHeight: 1.5 }}>
            La respiration profonde active le système nerveux parasympathique qui calme l'agitation.
            Fais l'exercice {TOTAL_CYCLES} fois pour un effet optimal.
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  screen: {
    minHeight: '100vh',
    paddingBottom: 30,
    transition: 'background 0.5s ease',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    padding: '48px 16px 20px',
    background: 'linear-gradient(135deg, #2e7d32, #4caf50)',
  },
  backBtn: {
    background: 'rgba(255,255,255,0.25)',
    border: 'none',
    borderRadius: '50%',
    width: 40, height: 40,
    fontSize: '1.2rem',
    cursor: 'pointer',
    color: '#fff',
  },
  cycleBadge: {
    background: 'rgba(255,255,255,0.25)',
    borderRadius: 999,
    padding: '6px 14px',
    fontWeight: 800,
    fontSize: '0.85rem',
    color: '#fff',
  },
  circleSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '30px 16px 10px',
    gap: 16,
  },
  breathCircle: {
    width: 200, height: 200,
    borderRadius: '50%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    boxSizing: 'border-box',
  },
  cycleBar: {
    width: '80%',
    height: 8,
    background: 'rgba(0,0,0,0.1)',
    borderRadius: 999,
    overflow: 'hidden',
  },
  cycleFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #4caf50, #a5d6a7)',
    borderRadius: 999,
    transition: 'width 0.5s ease',
  },
  section: {
    padding: '0 16px 16px',
  },
  sectionTitle: {
    fontWeight: 800,
    fontSize: '0.95rem',
    color: '#2e7d32',
    marginBottom: 10,
    marginTop: 16,
  },
  programGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 10,
  },
  programBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    padding: '14px 8px',
    borderRadius: 16,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  startBtn: {
    marginTop: 16,
    width: '100%',
    padding: '16px',
    background: 'linear-gradient(135deg, #2e7d32, #4caf50)',
    color: '#fff',
    border: 'none',
    borderRadius: 18,
    fontWeight: 800,
    fontSize: '1.1rem',
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(76,175,80,0.4)',
  },
  stopBtn: {
    padding: '12px 40px',
    background: '#ef5350',
    color: '#fff',
    border: 'none',
    borderRadius: 14,
    fontWeight: 700,
    fontSize: '0.95rem',
    cursor: 'pointer',
  },
  soundGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 8,
  },
  soundBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    padding: '12px 4px',
    borderRadius: 14,
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontSize: '0.75rem',
  },
  tipCard: {
    margin: '0 16px',
    background: 'rgba(255,255,255,0.7)',
    borderRadius: 16,
    padding: '14px',
    border: '1px solid rgba(76,175,80,0.3)',
  },
  doneCard: {
    margin: '24px 16px',
    background: '#fff',
    borderRadius: 24,
    padding: '32px 20px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    alignItems: 'center',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
  },
  restartBtn: {
    padding: '12px 28px',
    background: '#4caf50',
    color: '#fff',
    border: 'none',
    borderRadius: 14,
    fontWeight: 700,
    cursor: 'pointer',
    marginTop: 8,
  },
  homeBtn: {
    padding: '12px 28px',
    background: '#f5f5f5',
    color: '#546e7a',
    border: 'none',
    borderRadius: 14,
    fontWeight: 700,
    cursor: 'pointer',
  },
};
