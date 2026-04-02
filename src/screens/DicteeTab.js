// DicteeTab: renders inside the Pronunciation tabs – links to the full Dictee screen
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function DicteeTab() {
  const navigate = useNavigate();
  const { state } = useApp();
  const totalAttempts = state.pronunciationScores.reduce((s, p) => s + p.attempts, 0);
  const avgScore = state.pronunciationScores.length
    ? Math.round(state.pronunciationScores.reduce((s, p) => s + p.score, 0) / state.pronunciationScores.length)
    : 0;

  return (
    <div style={styles.wrap}>
      <div style={styles.hero}>
        <div style={styles.heroEmoji}>📝</div>
        <h2 style={styles.heroTitle}>Dictées Interactives</h2>
        <p style={styles.heroSub}>500+ mots avec sons colorés<br />Enregistre et analyse ta prononciation</p>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={styles.statNum}>{totalAttempts}</div>
          <div style={styles.statLbl}>Essais</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNum}>{state.pronunciationScores.length}</div>
          <div style={styles.statLbl}>Mots</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statNum, color: avgScore >= 70 ? '#4caf50' : '#ff9800' }}>{avgScore}%</div>
          <div style={styles.statLbl}>Moy.</div>
        </div>
      </div>

      {/* Features list */}
      {[
        ['🎨', '5 couleurs pour différencier les sons'],
        ['🔊', 'Écoute le mot à vitesse normale ou lente'],
        ['🎤', 'Enregistre et compare ta prononciation'],
        ['⭐', 'Score 0-100 + replay automatique'],
      ].map(([icon, text]) => (
        <div key={text} style={styles.featureRow}>
          <span style={{ fontSize: '1.4rem' }}>{icon}</span>
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{text}</span>
        </div>
      ))}

      <button style={styles.startBtn} onClick={() => navigate('/dictee')}>
        🚀 Commencer les dictées
      </button>

      {/* Recent scores */}
      {state.pronunciationScores.length > 0 && (
        <div style={styles.recentSection}>
          <div style={styles.recentTitle}>Derniers mots :</div>
          {state.pronunciationScores.slice(-5).reverse().map(p => (
            <div key={p.wordId} style={styles.recentRow}>
              <span style={styles.recentWord}>{p.word}</span>
              <div style={styles.miniBar}>
                <div style={{ ...styles.miniBarFill, width: `${p.score}%`, background: p.score >= 70 ? '#4caf50' : '#ff9800' }} />
              </div>
              <span style={styles.recentScore}>{p.score}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: { padding: '16px' },
  hero: { textAlign: 'center', marginBottom: 20, padding: '20px 0' },
  heroEmoji: { fontSize: '4rem', marginBottom: 8 },
  heroTitle: { fontSize: '1.5rem', fontWeight: 900, marginBottom: 6 },
  heroSub: { fontSize: '0.9rem', color: '#546e7a', lineHeight: 1.6 },
  statsRow: { display: 'flex', gap: 10, marginBottom: 16 },
  statCard: { flex: 1, background: '#fff', borderRadius: 16, padding: '14px 8px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
  statNum: { fontSize: '1.8rem', fontWeight: 900, color: '#2196f3' },
  statLbl: { fontSize: '0.7rem', color: '#9e9e9e', fontWeight: 700 },
  featureRow: { display: 'flex', alignItems: 'center', gap: 12, background: '#fff', borderRadius: 14, padding: '12px 16px', marginBottom: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' },
  startBtn: { width: '100%', padding: '18px', background: '#2196f3', color: '#fff', border: 'none', borderRadius: 24, fontSize: '1.1rem', fontWeight: 800, cursor: 'pointer', marginTop: 8, marginBottom: 16, boxShadow: '0 4px 16px rgba(33,150,243,0.4)' },
  recentSection: { background: '#fff', borderRadius: 16, padding: '14px' },
  recentTitle: { fontWeight: 800, marginBottom: 10, fontSize: '0.9rem' },
  recentRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 },
  recentWord: { width: 80, fontWeight: 700, fontSize: '0.9rem' },
  miniBar: { flex: 1, height: 8, background: '#e0e0e0', borderRadius: 999, overflow: 'hidden' },
  miniBarFill: { height: '100%', borderRadius: 999, transition: 'width 0.5s' },
  recentScore: { width: 36, textAlign: 'right', fontWeight: 700, fontSize: '0.85rem', color: '#546e7a' },
};
