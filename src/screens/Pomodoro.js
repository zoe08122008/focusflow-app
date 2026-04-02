import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, ACTIONS } from '../context/AppContext';
import Confetti from '../components/Confetti';
import { playTone as safePlayTone } from '../services/audio';

const WORK_SEC  = 8 * 60;   // 8 minutes
const PAUSE_SEC = 2 * 60;   // 2 minutes

function useSound(frequency, type = 'sine') {
  const playTone = useCallback((freq = frequency, dur = 0.8, vol = 0.3) => {
    safePlayTone({ frequency: freq, duration: dur, volume: vol, type });
  }, [frequency, type]);
  return playTone;
}

// SVG circle timer
function CircleTimer({ remaining, total, isWork }) {
  const radius = 100;
  const circumference = 2 * Math.PI * radius;
  const progress = remaining / total;
  const dash = progress * circumference;
  const color = isWork ? '#4caf50' : '#ff9800';
  const mins  = Math.floor(remaining / 60);
  const secs  = remaining % 60;

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={240} height={240} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={120} cy={120} r={radius} fill="none" stroke="#e0e0e0" strokeWidth={18} />
        <circle
          cx={120} cy={120} r={radius}
          fill="none"
          stroke={color}
          strokeWidth={18}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          style={{ transition: 'stroke-dasharray 0.5s linear, stroke 0.5s' }}
        />
      </svg>
      {/* Inner content */}
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div style={{ fontSize: '3.2rem', fontWeight: 900, color, lineHeight: 1 }}>
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#9e9e9e', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          {isWork ? 'Concentration' : 'Pause 🌟'}
        </div>
      </div>
      {/* Hourglass emoji floating */}
      <div style={{
        position: 'absolute',
        top: 8,
        right: 8,
        fontSize: '1.8rem',
        animation: isWork ? 'spin 8s linear infinite' : 'bounce 1.5s ease-in-out infinite',
      }}>
        {isWork ? '⏳' : '☕'}
      </div>
    </div>
  );
}

export default function Pomodoro() {
  const { dispatch, state } = useApp();
  const navigate = useNavigate();

  const [isWork,    setIsWork]    = useState(true);
  const [remaining, setRemaining] = useState(WORK_SEC);
  const [running,   setRunning]   = useState(false);
  const [sessions,  setSessions]  = useState(0);
  const [confetti,  setConfetti]  = useState(false);
  const [taskInput, setTaskInput] = useState('');
  const timerRef = useRef(null);
  const playTone = useSound(440);

  const total = isWork ? WORK_SEC : PAUSE_SEC;

  useEffect(() => {
    if (!running) { clearInterval(timerRef.current); return; }
    timerRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          handlePhaseEnd();
          return 0;
        }
        if (r === 30) playTone(660, 0.4); // 30s warning
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [running, isWork]); // eslint-disable-line

  const handlePhaseEnd = () => {
    setRunning(false);
    clearInterval(timerRef.current);
    if (isWork) {
      // Work session complete!
      playTone(880, 1.2);
      setTimeout(() => playTone(660, 0.8), 400);
      const newCount = sessions + 1;
      setSessions(newCount);
      dispatch({ type: ACTIONS.INCREMENT_POMODORO });
      setConfetti(true);
      setIsWork(false);
      setRemaining(PAUSE_SEC);
    } else {
      // Pause done
      playTone(440, 0.6);
      setIsWork(true);
      setRemaining(WORK_SEC);
    }
  };

  const handleStartStop = () => {
    if (remaining === 0) {
      setIsWork(true);
      setRemaining(WORK_SEC);
    }
    setRunning(r => !r);
    if (!running) playTone(520, 0.4);
  };

  const handleReset = () => {
    setRunning(false);
    setIsWork(true);
    setRemaining(WORK_SEC);
  };

  const handleSkip = () => {
    setRunning(false);
    if (isWork) {
      handlePhaseEnd();
    } else {
      setIsWork(true);
      setRemaining(WORK_SEC);
    }
  };

  const handleAddTask = () => {
    if (!taskInput.trim()) return;
    dispatch({ type: ACTIONS.ADD_TASK, payload: taskInput.trim() });
    setTaskInput('');
  };

  const color   = isWork ? '#4caf50' : '#ff9800';
  const bgColor = isWork ? '#f1f8e9' : '#fff3e0';

  return (
    <div style={{ ...styles.screen, background: bgColor }}>
      <Confetti active={confetti} onDone={() => setConfetti(false)} />

      {/* Header */}
      <div style={{ ...styles.header, background: `linear-gradient(135deg, ${color}, ${isWork ? '#2196f3' : '#f44336'})` }}>
        <button style={styles.backBtn} onClick={() => navigate('/home')}>←</button>
        <div>
          <h1 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 900, margin: 0 }}>
            ⏱️ Pomodoro Enfant
          </h1>
          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem', marginTop: 2 }}>
            8 min travail · 2 min pause
          </div>
        </div>
        <div style={styles.sessionBadge}>
          {sessions} 🍅
        </div>
      </div>

      {/* Timer face */}
      <div style={styles.timerSection}>
        <CircleTimer remaining={remaining} total={total} isWork={isWork} />
        <div style={styles.phaseLabel}>
          {isWork ? '🧠 C\'est l\'heure de se concentrer !' : '🎉 Super ! Tu as mérité une pause !'}
        </div>
      </div>

      {/* Control buttons */}
      <div style={styles.controlRow}>
        <button style={{ ...styles.ctrlBtn, background: '#eceff1', color: '#546e7a' }} onClick={handleReset}>
          🔄
        </button>
        <button style={{ ...styles.ctrlBtn, ...styles.ctrlBtnMain, background: color }} onClick={handleStartStop}>
          {running ? '⏸ Pause' : remaining === total ? '▶ Démarrer' : '▶ Reprendre'}
        </button>
        <button style={{ ...styles.ctrlBtn, background: '#eceff1', color: '#546e7a' }} onClick={handleSkip}>
          ⏭
        </button>
      </div>

      {/* Session dots */}
      <div style={styles.sessionDots}>
        {Array.from({ length: Math.max(4, sessions + 2) }, (_, i) => (
          <div
            key={i}
            style={{
              ...styles.dot,
              background: i < sessions ? color : '#e0e0e0',
              transform: i < sessions ? 'scale(1.2)' : 'scale(1)',
            }}
          />
        ))}
      </div>

      {/* Task for this session */}
      <div style={styles.taskSection}>
        <div style={styles.taskTitle}>📚 Sur quoi tu travailles ?</div>
        <div style={styles.taskInputRow}>
          <input
            style={styles.taskInput}
            placeholder="Ex: Exercices de maths…"
            value={taskInput}
            onChange={e => setTaskInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddTask()}
          />
          <button style={styles.taskAddBtn} onClick={handleAddTask}>+</button>
        </div>
        {/* Today's tasks */}
        {state.todayTasks.length > 0 && (
          <div style={styles.taskList}>
            {state.todayTasks.slice(-5).map(t => (
              <div
                key={t.id}
                style={{ ...styles.taskItem, ...(t.done ? styles.taskItemDone : {}) }}
                onClick={() => dispatch({ type: ACTIONS.TOGGLE_TASK, payload: t.id })}
              >
                <div style={{ ...styles.taskCheck, ...(t.done ? styles.taskCheckDone : {}) }}>
                  {t.done ? '✓' : ''}
                </div>
                <span style={{ flex: 1, fontSize: '0.9rem', textDecoration: t.done ? 'line-through' : 'none', color: t.done ? '#9e9e9e' : '#333' }}>
                  {t.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tips */}
      <div style={styles.tipBox}>
        <div style={styles.tipIcon}>💡</div>
        <div style={styles.tipText}>
          {isWork
            ? 'Pose ton téléphone, garde juste cette app. Concentre-toi sur une seule tâche !'
            : 'Lève-toi, bois de l\'eau, fais quelques sauts. Tu reprends bientôt !'}
        </div>
      </div>
    </div>
  );
}

const styles = {
  screen: {
    minHeight: '100vh',
    paddingBottom: 90,
    transition: 'background 0.5s',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    padding: '48px 16px 20px',
    color: '#fff',
  },
  backBtn: {
    background: 'rgba(255,255,255,0.25)',
    border: 'none',
    borderRadius: '50%',
    width: 40, height: 40,
    fontSize: '1.3rem',
    cursor: 'pointer',
    color: '#fff',
  },
  sessionBadge: {
    background: 'rgba(255,255,255,0.25)',
    borderRadius: 999,
    padding: '6px 14px',
    fontWeight: 800,
    fontSize: '0.9rem',
    color: '#fff',
  },
  timerSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '24px 16px 8px',
    gap: 16,
  },
  phaseLabel: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#333',
    textAlign: 'center',
  },
  controlRow: {
    display: 'flex',
    gap: 12,
    justifyContent: 'center',
    padding: '16px',
  },
  ctrlBtn: {
    width: 56, height: 56,
    borderRadius: '50%',
    border: 'none',
    fontSize: '1.4rem',
    cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
    fontWeight: 700,
    transition: 'transform 0.15s',
  },
  ctrlBtnMain: {
    width: 120, height: 56,
    borderRadius: 28,
    color: '#fff',
    fontSize: '1.1rem',
    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
  },
  sessionDots: {
    display: 'flex',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 8,
  },
  dot: {
    width: 12, height: 12,
    borderRadius: '50%',
    transition: 'all 0.3s',
  },
  taskSection: {
    margin: '0 16px 12px',
    background: '#fff',
    borderRadius: 20,
    padding: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
  },
  taskTitle: {
    fontWeight: 800,
    marginBottom: 10,
    fontSize: '0.95rem',
  },
  taskInputRow: {
    display: 'flex',
    gap: 8,
    marginBottom: 10,
  },
  taskInput: {
    flex: 1,
    padding: '10px 14px',
    border: '2px solid #e0e0e0',
    borderRadius: 14,
    fontSize: '0.9rem',
    outline: 'none',
  },
  taskAddBtn: {
    width: 42, height: 42,
    background: '#4caf50',
    color: '#fff',
    border: 'none',
    borderRadius: 14,
    fontSize: '1.4rem',
    cursor: 'pointer',
    fontWeight: 700,
  },
  taskList: { display: 'flex', flexDirection: 'column', gap: 6 },
  taskItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '8px',
    borderRadius: 10,
    cursor: 'pointer',
  },
  taskItemDone: { background: '#f1f8e9' },
  taskCheck: {
    width: 24, height: 24,
    borderRadius: '50%',
    border: '2px solid #9e9e9e',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.75rem',
    fontWeight: 900,
    color: '#fff',
    flexShrink: 0,
  },
  taskCheckDone: {
    background: '#4caf50',
    border: '2px solid #4caf50',
  },
  tipBox: {
    display: 'flex',
    gap: 12,
    alignItems: 'flex-start',
    margin: '0 16px',
    background: 'rgba(255,255,255,0.6)',
    borderRadius: 16,
    padding: '14px',
    border: '1px solid rgba(0,0,0,0.05)',
  },
  tipIcon: { fontSize: '1.4rem', flexShrink: 0 },
  tipText: { fontSize: '0.85rem', color: '#546e7a', lineHeight: 1.6, fontWeight: 600 },
};
