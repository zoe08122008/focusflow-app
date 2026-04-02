import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, ACTIONS } from '../context/AppContext';
import Confetti from '../components/Confetti';
import { playTone } from '../services/audio';

function CheckItem({ item, onToggle }) {
  return (
    <div
      style={{ ...styles.item, ...(item.done ? styles.itemDone : {}) }}
      onClick={() => onToggle(item.id)}
    >
      <div style={{ ...styles.checkCircle, ...(item.done ? styles.checkCircleDone : {}) }}>
        {item.done ? '✓' : ''}
      </div>
      <span style={styles.itemEmoji}>{item.emoji}</span>
      <span style={{ ...styles.itemLabel, textDecoration: item.done ? 'line-through' : 'none', color: item.done ? '#9e9e9e' : '#333' }}>
        {item.label}
      </span>
      {item.done && (
        <div style={styles.starPop}>⭐</div>
      )}
    </div>
  );
}

function SleepQuiz({ onSave }) {
  const [q1, setQ1] = useState(null); // hours: peu/bien/beaucoup
  const [q2, setQ2] = useState(null); // quality: mal/moyen/bien
  const [q3, setQ3] = useState(null); // restful: non/oui

  const ready = q1 !== null && q2 !== null && q3 !== null;

  return (
    <div style={styles.sleepCard}>
      <div style={styles.sleepTitle}>🌙 Comment tu as dormi ?</div>

      <div style={styles.sleepRow}>
        <div style={styles.sleepLabel}>Durée :</div>
        <div style={styles.sleepOptions}>
          {[{ v:1, label:'Peu', emoji:'😴' }, { v:2, label:'Bien', emoji:'😊' }, { v:3, label:'Long', emoji:'🌟' }].map(o => (
            <div key={o.v} style={{ ...styles.sleepOpt, ...(q1 === o.v ? styles.sleepOptActive : {}) }} onClick={() => setQ1(o.v)}>
              <span>{o.emoji}</span><span>{o.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.sleepRow}>
        <div style={styles.sleepLabel}>Qualité :</div>
        <div style={styles.sleepOptions}>
          {[{ v:1, label:'Mal', emoji:'😫' }, { v:2, label:'Moyen', emoji:'😐' }, { v:3, label:'Bien', emoji:'😁' }].map(o => (
            <div key={o.v} style={{ ...styles.sleepOpt, ...(q2 === o.v ? styles.sleepOptActive : {}) }} onClick={() => setQ2(o.v)}>
              <span>{o.emoji}</span><span>{o.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.sleepRow}>
        <div style={styles.sleepLabel}>Reposé ?</div>
        <div style={styles.sleepOptions}>
          {[{ v: false, label:'Non', emoji:'😪' }, { v: true, label:'Oui', emoji:'💪' }].map(o => (
            <div key={String(o.v)} style={{ ...styles.sleepOpt, ...(q3 === o.v ? styles.sleepOptActive : {}) }} onClick={() => setQ3(o.v)}>
              <span>{o.emoji}</span><span>{o.label}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        style={{ ...styles.sleepSaveBtn, opacity: ready ? 1 : 0.5 }}
        disabled={!ready}
        onClick={() => onSave({ quality: q2, hours: q1, restful: q3 })}
      >
        Enregistrer ✓
      </button>
    </div>
  );
}

export default function Checklist() {
  const { state, dispatch, focusScore } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('matin');
  const [confetti, setConfetti] = useState(false);
  const [showSleep, setShowSleep] = useState(false);

  const morningDone   = state.morningItems.filter(i => i.done).length;
  const eveningDone   = state.eveningItems.filter(i => i.done).length;
  const morningTotal  = state.morningItems.length;
  const eveningTotal  = state.eveningItems.length;

  const handleToggleMorning = (id) => {
    const item = state.morningItems.find(i => i.id === id);
    dispatch({ type: ACTIONS.TOGGLE_MORNING_ITEM, payload: id });
    if (!item.done) {
      playTone({ frequency: 880, duration: 0.3, volume: 0.2 });
      // Check if all done
      const newDone = state.morningItems.filter(i => i.done).length + 1;
      if (newDone === morningTotal) setConfetti(true);
    }
  };

  const handleToggleEvening = (id) => {
    const item = state.eveningItems.find(i => i.id === id);
    dispatch({ type: ACTIONS.TOGGLE_EVENING_ITEM, payload: id });
    if (!item.done) {
      const newDone = state.eveningItems.filter(i => i.done).length + 1;
      if (newDone === eveningTotal) setConfetti(true);
    }
  };

  const handleSleepSave = (data) => {
    dispatch({ type: ACTIONS.SET_SLEEP, payload: data });
    setShowSleep(false);
  };

  const morningPercent = Math.round((morningDone / morningTotal) * 100);
  const eveningPercent = Math.round((eveningDone / eveningTotal) * 100);

  return (
    <div style={styles.screen}>
      <Confetti active={confetti} onDone={() => setConfetti(false)} />

      {/* Header */}
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate('/home')}>←</button>
        <div>
          <h1 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 900, margin: 0 }}>✅ Mes Tâches</h1>
          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem' }}>Score focus : {focusScore}/100</div>
        </div>
        <div style={styles.focusBadge}>{focusScore} 🎯</div>
      </div>

      {/* Tabs */}
      <div style={styles.tabRow}>
        {[
          { id: 'matin', label: '🌅 Matin', done: morningDone, total: morningTotal },
          { id: 'soir',  label: '🌙 Soir',  done: eveningDone, total: eveningTotal },
        ].map(t => (
          <button
            key={t.id}
            style={{ ...styles.tabBtn, ...(tab === t.id ? styles.tabBtnActive : {}) }}
            onClick={() => setTab(t.id)}
          >
            <span>{t.label}</span>
            <span style={styles.tabCount}>{t.done}/{t.total}</span>
          </button>
        ))}
      </div>

      {/* Progress */}
      <div style={styles.progressSection}>
        <div style={styles.progressRow}>
          <span style={styles.progressLabel}>
            {tab === 'matin' ? morningDone : eveningDone} / {tab === 'matin' ? morningTotal : eveningTotal} tâches
          </span>
          <span style={styles.progressPct}>
            {tab === 'matin' ? morningPercent : eveningPercent}%
          </span>
        </div>
        <div style={styles.progressBar}>
          <div style={{
            ...styles.progressFill,
            width: `${tab === 'matin' ? morningPercent : eveningPercent}%`,
            background: tab === 'matin' ? 'linear-gradient(90deg, #ff9800, #4caf50)' : 'linear-gradient(90deg, #7e57c2, #2196f3)',
          }} />
        </div>
      </div>

      {/* Items */}
      <div style={styles.listSection}>
        {tab === 'matin'
          ? state.morningItems.map(item => (
              <CheckItem key={item.id} item={item} onToggle={handleToggleMorning} />
            ))
          : state.eveningItems.map(item => (
              <CheckItem key={item.id} item={item} onToggle={handleToggleEvening} />
            ))
        }
      </div>

      {/* Congrats if all done */}
      {((tab === 'matin' && morningDone === morningTotal) || (tab === 'soir' && eveningDone === eveningTotal)) && (
        <div style={styles.allDone} className="anim-slideup">
          <div style={{ fontSize: '3rem' }}>🎉</div>
          <div style={{ fontWeight: 900, fontSize: '1.2rem' }}>Toutes les tâches faites !</div>
          <div style={{ color: '#546e7a', fontSize: '0.9rem' }}>Tu es fantastique !</div>
        </div>
      )}

      {/* Evening: sleep quiz */}
      {tab === 'soir' && !state.todaySleep && !showSleep && (
        <div style={styles.sleepBanner}>
          <div>🌙 Avant de dormir, évalue ton sommeil de la nuit passée.</div>
          <button style={styles.sleepOpenBtn} onClick={() => setShowSleep(true)}>
            Remplir →
          </button>
        </div>
      )}
      {showSleep && <SleepQuiz onSave={handleSleepSave} />}
      {state.todaySleep && tab === 'soir' && (
        <div style={styles.sleepSaved}>
          ✅ Sommeil enregistré : {['', '😫 Mauvais', '😐 Moyen', '😁 Bon'][state.todaySleep.quality]}
        </div>
      )}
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
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    padding: '48px 16px 20px',
    background: 'linear-gradient(135deg, #ffeb3b, #ff9800)',
    color: '#fff',
  },
  backBtn: {
    background: 'rgba(255,255,255,0.3)',
    border: 'none',
    borderRadius: '50%',
    width: 40, height: 40,
    fontSize: '1.2rem',
    cursor: 'pointer',
    color: '#fff',
  },
  focusBadge: {
    background: 'rgba(255,255,255,0.3)',
    borderRadius: 999,
    padding: '6px 14px',
    fontWeight: 800,
    fontSize: '0.9rem',
    color: '#fff',
  },
  tabRow: {
    display: 'flex',
    padding: '12px 16px 0',
    gap: 10,
  },
  tabBtn: {
    flex: 1,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    background: '#fff',
    border: '2px solid #e0e0e0',
    borderRadius: 16,
    fontWeight: 700,
    fontSize: '0.9rem',
    cursor: 'pointer',
    color: '#9e9e9e',
  },
  tabBtnActive: {
    background: '#fffde7',
    border: '2px solid #ff9800',
    color: '#e65100',
  },
  tabCount: {
    background: '#ff9800',
    color: '#fff',
    borderRadius: 999,
    padding: '2px 8px',
    fontSize: '0.75rem',
    fontWeight: 800,
  },
  progressSection: {
    padding: '12px 16px 0',
  },
  progressRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 6,
    fontSize: '0.85rem',
    fontWeight: 700,
    color: '#546e7a',
  },
  progressLabel: {},
  progressPct: { color: '#4caf50' },
  progressBar: {
    height: 10,
    background: '#e0e0e0',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    transition: 'width 0.5s ease',
  },
  listSection: {
    padding: '12px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '16px 14px',
    background: '#fff',
    borderRadius: 18,
    marginBottom: 8,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    cursor: 'pointer',
    transition: 'all 0.2s',
    position: 'relative',
  },
  itemDone: {
    background: '#f1f8e9',
    boxShadow: '0 2px 8px rgba(76,175,80,0.1)',
  },
  checkCircle: {
    width: 32, height: 32,
    borderRadius: '50%',
    border: '2.5px solid #e0e0e0',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 900,
    color: '#fff',
    fontSize: '0.9rem',
    flexShrink: 0,
    transition: 'all 0.3s',
  },
  checkCircleDone: {
    background: '#4caf50',
    border: '2.5px solid #4caf50',
  },
  itemEmoji: { fontSize: '1.4rem', flexShrink: 0 },
  itemLabel: {
    flex: 1,
    fontWeight: 600,
    fontSize: '0.95rem',
    transition: 'all 0.3s',
  },
  starPop: {
    position: 'absolute',
    right: 12,
    fontSize: '1.1rem',
    animation: 'starPop 0.4s ease both',
  },
  allDone: {
    margin: '16px',
    background: 'linear-gradient(135deg, #e8f5e9, #f1f8e9)',
    borderRadius: 20,
    padding: '24px',
    textAlign: 'center',
    boxShadow: '0 4px 16px rgba(76,175,80,0.2)',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    alignItems: 'center',
    border: '2px solid #a5d6a7',
  },
  sleepBanner: {
    margin: '0 16px',
    background: '#ede7f6',
    borderRadius: 16,
    padding: '14px 16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#4527a0',
  },
  sleepOpenBtn: {
    background: '#7e57c2',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    padding: '8px 14px',
    fontWeight: 700,
    cursor: 'pointer',
    flexShrink: 0,
  },
  sleepCard: {
    margin: '12px 16px 0',
    background: '#fff',
    borderRadius: 20,
    padding: '16px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
    border: '2px solid #ede7f6',
  },
  sleepTitle: { fontWeight: 800, marginBottom: 14, fontSize: '1rem' },
  sleepRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 },
  sleepLabel: { width: 60, fontSize: '0.85rem', fontWeight: 700, color: '#546e7a', flexShrink: 0 },
  sleepOptions: { display: 'flex', gap: 8, flex: 1 },
  sleepOpt: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 3,
    padding: '8px 4px',
    border: '2px solid #e0e0e0',
    borderRadius: 12,
    cursor: 'pointer',
    fontSize: '0.75rem',
    fontWeight: 600,
    transition: 'all 0.2s',
  },
  sleepOptActive: {
    border: '2px solid #7e57c2',
    background: '#ede7f6',
    color: '#4527a0',
  },
  sleepSaveBtn: {
    width: '100%',
    padding: '12px',
    background: '#7e57c2',
    color: '#fff',
    border: 'none',
    borderRadius: 14,
    fontWeight: 700,
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: 8,
  },
  sleepSaved: {
    margin: '12px 16px 0',
    padding: '12px 16px',
    background: '#e8f5e9',
    borderRadius: 14,
    fontSize: '0.9rem',
    fontWeight: 700,
    color: '#388e3c',
    textAlign: 'center',
  },
};
