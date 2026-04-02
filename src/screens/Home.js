import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, ACTIONS } from '../context/AppContext';
import Confetti from '../components/Confetti';

function FocusRing({ score }) {
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const dash = (score / 100) * circumference;
  const color = score >= 70 ? '#4caf50' : score >= 40 ? '#ff9800' : '#f44336';

  return (
    <svg width={180} height={180} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={90} cy={90} r={radius} fill="none" stroke="#e0e0e0" strokeWidth={14} />
      <circle
        cx={90} cy={90} r={radius}
        fill="none"
        stroke={color}
        strokeWidth={14}
        strokeDasharray={`${dash} ${circumference}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
    </svg>
  );
}

const MOTIVATIONAL = [
  '🌟 Super, continue !',
  '💪 Tu es incroyable !',
  '🌈 Belle journée !',
  '🚀 En route !',
  '🦁 Fort comme un lion !',
  '⭐ Tu brilles !',
];

export default function Home() {
  const { state, dispatch, focusScore, last7Days, bestDay } = useApp();
  const navigate = useNavigate();
  const [confetti, setConfetti] = useState(false);
  const [motivation] = useState(() => MOTIVATIONAL[Math.floor(Math.random() * MOTIVATIONAL.length)]);
  const [agitation, setAgitation] = useState(state.todayAgitation);
  const [showAgitation, setShowAgitation] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  // Auto-save focus score every time these values change
  useEffect(() => {
    dispatch({ type: ACTIONS.ADD_FOCUS_SCORE });
  }, [state.pomodoroToday, state.todayTasks, state.todayAgitation, state.todaySleep]); // eslint-disable-line

  const handleAgitationSave = () => {
    dispatch({ type: ACTIONS.SET_AGITATION, payload: agitation });
    setShowAgitation(false);
    setSavedMsg('Niveau enregistré ✓');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  const color = focusScore >= 70 ? '#4caf50' : focusScore >= 40 ? '#ff9800' : '#f44336';
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Bonjour';
    if (h < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  return (
    <div style={styles.screen}>
      <Confetti active={confetti} onDone={() => setConfetti(false)} />

      {/* Header */}
      <div style={{ ...styles.header, background: `linear-gradient(135deg, ${color}, #2196f3)` }}>
        <div>
          <div style={styles.greet}>{greeting()},</div>
          <div style={styles.childName}>{state.childName} 👋</div>
        </div>
        <div style={styles.streakBadge}>
          🔥 {state.currentStreak}j
        </div>
      </div>

      {/* Focus score ring */}
      <div style={styles.ringSection}>
        <div style={styles.ringWrapper}>
          <FocusRing score={focusScore} />
          <div style={styles.ringCenter}>
            <div style={{ fontSize: '2.8rem', fontWeight: 900, color, lineHeight: 1 }}>{focusScore}</div>
            <div style={styles.ringLabel}>FOCUS</div>
          </div>
        </div>
        <div style={styles.motivation}>{motivation}</div>
        <div style={styles.scoreSub}>Score du jour • 0-100</div>
      </div>

      {/* Quick stats */}
      <div style={styles.statsRow}>
        <div style={styles.statCard} onClick={() => navigate('/pomodoro')}>
          <div style={styles.statEmoji}>⏱️</div>
          <div style={styles.statValue}>{state.pomodoroToday}</div>
          <div style={styles.statLabel}>Pomodoros</div>
        </div>
        <div style={styles.statCard} onClick={() => navigate('/checklist')}>
          <div style={styles.statEmoji}>✅</div>
          <div style={styles.statValue}>{state.todayTasks.filter(t => t.done).length}</div>
          <div style={styles.statLabel}>Tâches</div>
        </div>
        <div style={styles.statCard} onClick={() => setShowAgitation(!showAgitation)}>
          <div style={styles.statEmoji}>😶</div>
          <div style={styles.statValue}>{state.todayAgitation}/5</div>
          <div style={styles.statLabel}>Agitation</div>
        </div>
      </div>

      {/* Agitation panel */}
      {showAgitation && (
        <div style={styles.agitPanel} className="anim-slideup">
          <div style={styles.agitTitle}>Niveau d'agitation aujourd'hui :</div>
          <div style={styles.agitEmojis}>
            {[
              { v:1, emoji:'😌', label:'Très calme' },
              { v:2, emoji:'🙂', label:'Calme' },
              { v:3, emoji:'😶', label:'Normal' },
              { v:4, emoji:'😤', label:'Agité' },
              { v:5, emoji:'😵', label:'Très agité' },
            ].map(opt => (
              <div
                key={opt.v}
                style={{ ...styles.agitOpt, ...(agitation === opt.v ? styles.agitOptActive : {}) }}
                onClick={() => setAgitation(opt.v)}
              >
                <span style={{ fontSize: '1.8rem' }}>{opt.emoji}</span>
                <span style={{ fontSize: '0.65rem', marginTop: 2 }}>{opt.label}</span>
              </div>
            ))}
          </div>
          <button style={styles.saveBtn} onClick={handleAgitationSave}>Enregistrer ✓</button>
        </div>
      )}
      {savedMsg && <div style={styles.savedMsg}>{savedMsg}</div>}

      {/* 3 Big action buttons */}
      <div style={styles.bigButtons}>
        <button style={styles.bigBtn1} onClick={() => navigate('/pomodoro')}>
          <span style={styles.bigBtnIcon}>⏱️</span>
          <span style={styles.bigBtnLabel}>Démarrer</span>
          <span style={styles.bigBtnSub}>Timer Pomodoro</span>
        </button>
        <button style={styles.bigBtn2} onClick={() => navigate('/pronunciation')}>
          <span style={styles.bigBtnIcon}>🗣️</span>
          <span style={styles.bigBtnLabel}>Parler</span>
          <span style={styles.bigBtnSub}>Prononciation</span>
        </button>
        <button style={styles.bigBtn3} onClick={() => navigate('/checklist')}>
          <span style={styles.bigBtnIcon}>📚</span>
          <span style={styles.bigBtnLabel}>Devoirs</span>
          <span style={styles.bigBtnSub}>Mes tâches</span>
        </button>
      </div>

      {/* Week chart */}
      <div style={styles.weekSection}>
        <div style={styles.weekHeader}>
          <span style={styles.weekTitle}>⭐ Cette semaine</span>
          <span style={styles.weekBest}>Meilleur : {bestDay.day} ({bestDay.score})</span>
        </div>
        <div style={styles.weekBars}>
          {last7Days.map(d => (
            <div key={d.date} style={styles.dayCol}>
              <div style={{ ...styles.bar, height: Math.max(4, d.score * 0.7), background: d.score >= 70 ? '#4caf50' : d.score >= 40 ? '#ff9800' : d.score > 0 ? '#f44336' : '#e0e0e0' }} />
              <div style={styles.dayLabel}>{d.day}</div>
              {d.score > 0 && <div style={styles.dayScore}>{d.score}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Extra actions */}
      <div style={styles.extraRow}>
        <button style={styles.extraBtn} onClick={() => navigate('/calm')}>
          🧘 Zone calme
        </button>
        <button style={styles.extraBtn} onClick={() => navigate('/parents')}>
          📊 Rapport
        </button>
        <button style={{ ...styles.extraBtn, background: '#ffe0e0', color: '#c62828' }} onClick={() => { if (focusScore >= 80) setConfetti(true); }}>
          🎉 Célébrer
        </button>
      </div>
    </div>
  );
}

const styles = {
  screen: {
    minHeight: '100vh',
    background: '#f9fbe7',
    paddingBottom: 90,
  },
  header: {
    padding: '48px 20px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: '#fff',
  },
  greet: { fontSize: '1rem', opacity: 0.85, fontWeight: 600 },
  childName: { fontSize: '1.8rem', fontWeight: 900, marginTop: 2 },
  streakBadge: {
    background: 'rgba(255,255,255,0.25)',
    borderRadius: 999,
    padding: '8px 16px',
    fontWeight: 800,
    fontSize: '1rem',
    backdropFilter: 'blur(4px)',
  },
  ringSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px 0 12px',
    background: '#fff',
    margin: '0 16px',
    borderRadius: 24,
    marginTop: -20,
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
  },
  ringWrapper: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  ringLabel: { fontSize: '0.7rem', fontWeight: 800, color: '#9e9e9e', letterSpacing: '0.1em' },
  motivation: { fontSize: '1.1rem', fontWeight: 700, marginTop: 4, color: '#333' },
  scoreSub: { fontSize: '0.75rem', color: '#9e9e9e', marginTop: 2 },
  statsRow: {
    display: 'flex',
    gap: 10,
    padding: '16px 16px 0',
  },
  statCard: {
    flex: 1,
    background: '#fff',
    borderRadius: 18,
    padding: '14px 8px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
    boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
    cursor: 'pointer',
  },
  statEmoji: { fontSize: '1.4rem' },
  statValue: { fontSize: '1.4rem', fontWeight: 900, lineHeight: 1 },
  statLabel: { fontSize: '0.65rem', color: '#9e9e9e', fontWeight: 600 },
  agitPanel: {
    margin: '12px 16px 0',
    background: '#fff',
    borderRadius: 20,
    padding: '16px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
  },
  agitTitle: { fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' },
  agitEmojis: { display: 'flex', justifyContent: 'space-around', marginBottom: 12 },
  agitOpt: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '8px',
    borderRadius: 12,
    cursor: 'pointer',
    border: '2px solid transparent',
    transition: 'all 0.2s',
  },
  agitOptActive: {
    border: '2px solid #4caf50',
    background: '#f1f8e9',
  },
  saveBtn: {
    width: '100%',
    padding: '12px',
    background: '#4caf50',
    color: '#fff',
    border: 'none',
    borderRadius: 16,
    fontWeight: 700,
    cursor: 'pointer',
  },
  savedMsg: {
    textAlign: 'center',
    color: '#4caf50',
    fontWeight: 700,
    fontSize: '0.9rem',
    padding: '8px 0',
  },
  bigButtons: {
    display: 'flex',
    gap: 12,
    padding: '16px',
  },
  bigBtn1: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px 8px',
    background: '#4caf50',
    border: 'none',
    borderRadius: 24,
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(76,175,80,0.4)',
    color: '#fff',
    gap: 4,
  },
  bigBtn2: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px 8px',
    background: '#2196f3',
    border: 'none',
    borderRadius: 24,
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(33,150,243,0.4)',
    color: '#fff',
    gap: 4,
  },
  bigBtn3: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px 8px',
    background: '#ffeb3b',
    border: 'none',
    borderRadius: 24,
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(255,235,59,0.4)',
    color: '#333',
    gap: 4,
  },
  bigBtnIcon: { fontSize: '2rem' },
  bigBtnLabel: { fontSize: '1rem', fontWeight: 900 },
  bigBtnSub: { fontSize: '0.65rem', opacity: 0.8, fontWeight: 600 },
  weekSection: {
    margin: '0 16px 12px',
    background: '#fff',
    borderRadius: 20,
    padding: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
  },
  weekHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: 12 },
  weekTitle: { fontWeight: 800, fontSize: '0.95rem' },
  weekBest: { fontSize: '0.75rem', color: '#ff9800', fontWeight: 700 },
  weekBars: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: 80 },
  dayCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 },
  bar: { width: '60%', borderRadius: '4px 4px 0 0', transition: 'height 0.8s ease' },
  dayLabel: { fontSize: '0.65rem', color: '#9e9e9e', fontWeight: 600 },
  dayScore: { fontSize: '0.6rem', color: '#546e7a', fontWeight: 700 },
  extraRow: { display: 'flex', gap: 10, padding: '4px 16px 8px' },
  extraBtn: {
    flex: 1,
    padding: '12px 4px',
    background: '#e8f5e9',
    border: 'none',
    borderRadius: 16,
    fontWeight: 700,
    fontSize: '0.8rem',
    cursor: 'pointer',
    color: '#388e3c',
  },
};
