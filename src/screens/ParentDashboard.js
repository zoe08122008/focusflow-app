import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend
} from 'recharts';

// --- Helper: get initials ---
const DAYS_FR = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

function ScoreBadge({ score }) {
  const bg = score >= 70 ? '#e8f5e9' : score >= 40 ? '#fff3e0' : '#ffebee';
  const color = score >= 70 ? '#388e3c' : score >= 40 ? '#e65100' : '#c62828';
  return (
    <span style={{ background: bg, color, borderRadius: 10, padding: '3px 10px', fontWeight: 800, fontSize: '0.8rem' }}>
      {score}/100
    </span>
  );
}

function StatCard({ label, value, emoji, color }) {
  return (
    <div style={{ background: '#fff', borderRadius: 16, padding: '14px 12px', textAlign: 'center', flex: 1, minWidth: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{emoji}</div>
      <div style={{ fontWeight: 900, fontSize: '1.2rem', color }}>{value}</div>
      <div style={{ fontSize: '0.7rem', color: '#9e9e9e', fontWeight: 600 }}>{label}</div>
    </div>
  );
}

function AlertCard({ title, body, color }) {
  return (
    <div style={{ background: color + '22', border: `2px solid ${color}44`, borderRadius: 16, padding: '14px 16px', marginBottom: 12 }}>
      <div style={{ fontWeight: 800, color, marginBottom: 4, fontSize: '0.95rem' }}>{title}</div>
      <div style={{ fontSize: '0.85rem', color: '#546e7a', lineHeight: 1.5 }}>{body}</div>
    </div>
  );
}

// Custom Tooltip for charts
function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 10, padding: '8px 12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#333' }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, fontWeight: 600, fontSize: '0.8rem' }}>
            {p.name}: {p.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
}

// Build PDF content using window.print()
function printDashboard() {
  window.print();
}

export default function ParentDashboard() {
  const navigate = useNavigate();
  const { state, last7Days, focusScore } = useApp();
  const [tab, setTab] = useState('apercu');
  const printRef = useRef(null);

  // --- Data processing ---
  const weekData = last7Days.map((d, i) => ({
    day: d.dayLabel || DAYS_FR[new Date(d.date || Date.now() - (6 - i) * 86400000).getDay()],
    score: d.score || 0,
    pomodoros: d.pomodoros || 0,
    taches: d.tasks || 0,
  }));

  const avgScore = weekData.length > 0
    ? Math.round(weekData.reduce((s, d) => s + d.score, 0) / weekData.length)
    : 0;

  const bestDay = weekData.reduce((best, d) => d.score > best.score ? d : best, { score: 0 });

  // Alert logic: 3 consecutive days < 30
  const last3 = weekData.slice(-3);
  const lowStreak = last3.every(d => d.score < 30);

  // Pronunciation summary
  const pScores = state.pronunciationScores || [];
  const avgPron = pScores.length > 0
    ? Math.round(pScores.reduce((s, p) => s + p.score, 0) / pScores.length)
    : null;

  const topWords = [...pScores]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  const hardWords = [...pScores]
    .sort((a, b) => a.score - b.score)
    .filter(p => p.score < 60)
    .slice(0, 5);

  // Agitation history (from focusHistory)
  const agitationData = (state.focusHistory || []).slice(-7).map((h, i) => ({
    day: DAYS_FR[new Date(h.date || Date.now()).getDay()],
    agitation: h.agitation || 1,
    sommeil: h.sleep || 0,
  }));

  const totalPomodoros = (state.pomodoroSessions || []).length + (state.pomodoroToday || 0);
  const totalTasks = [...(state.todayTasks || []).filter(t => t.done)].length;

  return (
    <div style={styles.screen} ref={printRef}>
      {/* Header */}
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate('/home')}>←</button>
        <div>
          <h1 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 900, margin: 0 }}>📊 Dashboard Parents</h1>
          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.75rem' }}>{state.childName || 'Mon enfant'} · Suivi TDAH/Dys</div>
        </div>
        <button style={styles.pdfBtn} onClick={printDashboard}>📄 PDF</button>
      </div>

      {/* Quick stats */}
      <div style={styles.statsRow}>
        <StatCard label="Score aujourd'hui" value={focusScore} emoji="🎯" color="#4caf50" />
        <StatCard label="Série en cours" value={`${state.currentStreak || 0}j`} emoji="🔥" color="#ff9800" />
        <StatCard label="Meilleure série" value={`${state.bestStreak || 0}j`} emoji="🏆" color="#ff9800" />
      </div>
      <div style={{ ...styles.statsRow, marginTop: 8 }}>
        <StatCard label="Pomodoros total" value={totalPomodoros} emoji="🍅" color="#ef5350" />
        <StatCard label="Tâches finies" value={totalTasks} emoji="✅" color="#4caf50" />
        <StatCard label="Moy. prononciation" value={avgPron !== null ? `${avgPron}%` : '—'} emoji="🗣️" color="#2196f3" />
      </div>

      {/* Tabs */}
      <div style={styles.tabRow}>
        {[
          { id: 'apercu',     label: '📈 Aperçu' },
          { id: 'prono',      label: '🗣️ Pronon.' },
          { id: 'Conseils',   label: '💡 Conseils' },
        ].map(t => (
          <button
            key={t.id}
            style={{ ...styles.tabBtn, ...(tab === t.id ? styles.tabBtnActive : {}) }}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Apercu tab */}
      {tab === 'apercu' && (
        <div style={styles.tabContent}>
          {/* Alerts */}
          {lowStreak && (
            <AlertCard
              title="⚠️ Attention - Focus bas 3 jours de suite"
              body="Le score focus est inférieur à 30 depuis 3 jours. Pensez à ajuster les horaires ou consulter un professionnel."
              color="#ef5350"
            />
          )}

          <div style={styles.chartCard}>
            <div style={styles.chartTitle}>
              Score Focus — 7 derniers jours
              <ScoreBadge score={avgScore} />
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weekData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="score" name="Score" fill="#4caf50" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={styles.chartCard}>
            <div style={styles.chartTitle}>Pomodoros & Tâches — 7 jours</div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={weekData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="pomodoros" name="Pomodoros" fill="#ff7043" radius={[4, 4, 0, 0]} />
                <Bar dataKey="taches" name="Tâches" fill="#42a5f5" radius={[4, 4, 0, 0]} />
                <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {agitationData.length > 0 && (
            <div style={styles.chartCard}>
              <div style={styles.chartTitle}>Agitation & Sommeil — 7 jours</div>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={agitationData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="agitation" name="Agitation" stroke="#ef5350" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="sommeil" name="Sommeil" stroke="#7e57c2" strokeWidth={2} dot={{ r: 4 }} />
                  <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          <div style={styles.summaryRow}>
            <div style={styles.summaryCard}>
              <div>🌟 Meilleur jour</div>
              <div style={{ fontWeight: 900, color: '#ff9800', fontSize: '1.1rem' }}>{bestDay.day || '—'}</div>
              <div style={{ fontSize: '0.75rem', color: '#9e9e9e' }}>{bestDay.score}/100</div>
            </div>
            <div style={styles.summaryCard}>
              <div>📊 Moyenne hebdo</div>
              <div style={{ fontWeight: 900, color: '#4caf50', fontSize: '1.1rem' }}>{avgScore}/100</div>
              <div style={{ fontSize: '0.75rem', color: '#9e9e9e' }}>cette semaine</div>
            </div>
          </div>
        </div>
      )}

      {/* Pronunciation tab */}
      {tab === 'prono' && (
        <div style={styles.tabContent}>
          {pScores.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: '3rem' }}>🗣️</div>
              <div style={{ fontWeight: 700, color: '#546e7a' }}>Pas encore de données de prononciation.</div>
              <div style={{ fontSize: '0.85rem', color: '#9e9e9e' }}>Encourage ton enfant à pratiquer les dictées !</div>
            </div>
          ) : (
            <>
              <div style={styles.chartCard}>
                <div style={styles.chartTitle}>⭐ Meilleurs mots ({topWords.length})</div>
                {topWords.map(p => (
                  <div key={p.wordId} style={styles.wordRow}>
                    <span style={styles.wordText}>{p.word || p.wordId}</span>
                    <div style={styles.miniBar}>
                      <div style={{ height: '100%', width: `${p.score}%`, background: '#4caf50', borderRadius: 999 }} />
                    </div>
                    <span style={{ fontWeight: 700, color: '#4caf50', minWidth: 36, textAlign: 'right' }}>{p.score}%</span>
                  </div>
                ))}
              </div>

              {hardWords.length > 0 && (
                <div style={styles.chartCard}>
                  <div style={styles.chartTitle}>⚠️ Mots difficiles ({hardWords.length})</div>
                  {hardWords.map(p => (
                    <div key={p.wordId} style={styles.wordRow}>
                      <span style={styles.wordText}>{p.word || p.wordId}</span>
                      <div style={styles.miniBar}>
                        <div style={{ height: '100%', width: `${p.score}%`, background: '#ef5350', borderRadius: 999 }} />
                      </div>
                      <span style={{ fontWeight: 700, color: '#ef5350', minWidth: 36, textAlign: 'right' }}>{p.score}%</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={styles.chartCard}>
                <div style={styles.chartTitle}>📈 Évolution prononciation</div>
                <ResponsiveContainer width="100%" height={140}>
                  <LineChart
                    data={pScores.slice(-10).map((p, i) => ({ n: i + 1, score: p.score }))}
                    margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="n" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="score" name="Score" stroke="#2196f3" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </div>
      )}

      {/* Conseils tab */}
      {tab === 'Conseils' && (
        <div style={styles.tabContent}>
          <div style={styles.tipCard}>
            <div style={styles.tipTitle}>🧠 TDAH — Conseils généraux</div>
            <ul style={styles.tipList}>
              <li>Utilisez des minuteries visuelles (Pomodoro 8/2 min) pour structurer les tâches.</li>
              <li>Récompensez immédiatement les comportements positifs.</li>
              <li>Alternez activité physique et travail cognitif.</li>
              <li>Réduisez les distractions pendant le travail (téléphone, TV).</li>
              <li>Utilisez des listes visuelles et colorées pour les tâches.</li>
            </ul>
          </div>
          <div style={styles.tipCard}>
            <div style={styles.tipTitle}>📖 Dyslexie — Conseils généraux</div>
            <ul style={styles.tipList}>
              <li>Lisez à voix haute avec l'enfant chaque soir (10–15 min).</li>
              <li>Utilisez une police adaptée dyslexie (OpenDyslexic).</li>
              <li>Pratiquez les sons confondus (b/d, p/q) avec des couleurs.</li>
              <li>Dictées courtes et fréquentes plutôt que longues et rares.</li>
              <li>Valorisez les progrès plutôt que les erreurs.</li>
            </ul>
          </div>
          <div style={styles.tipCard}>
            <div style={styles.tipTitle}>🌙 Sommeil & concentration</div>
            <ul style={styles.tipList}>
              <li>Un enfant de 6–12 ans a besoin de 9–11h de sommeil.</li>
              <li>Pas d'écrans 1h avant le coucher.</li>
              <li>Une routine régulière du coucher améliore la concentration le lendemain.</li>
            </ul>
          </div>
          <div style={styles.tipCard}>
            <div style={styles.tipTitle}>📞 Ressources professionnelles</div>
            <ul style={styles.tipList}>
              <li>Orthophoniste : pour la dyslexie et les troubles du langage.</li>
              <li>Psychomotricien : pour l'agitation et les troubles moteurs.</li>
              <li>Neuropsychologue : pour le bilan TDAH complet.</li>
              <li>Association HPI-TDAH France : <strong>tdah-france.fr</strong></li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  screen: {
    minHeight: '100vh',
    background: '#f3e5f5',
    paddingBottom: 90,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    padding: '48px 16px 20px',
    background: 'linear-gradient(135deg, #4a148c, #7e57c2)',
  },
  backBtn: {
    background: 'rgba(255,255,255,0.2)',
    border: 'none',
    borderRadius: '50%',
    width: 40, height: 40,
    fontSize: '1.2rem',
    cursor: 'pointer',
    color: '#fff',
  },
  pdfBtn: {
    background: 'rgba(255,255,255,0.2)',
    border: '1px solid rgba(255,255,255,0.4)',
    borderRadius: 12,
    padding: '8px 14px',
    color: '#fff',
    fontWeight: 700,
    fontSize: '0.8rem',
    cursor: 'pointer',
  },
  statsRow: {
    display: 'flex',
    gap: 8,
    padding: '12px 16px 0',
  },
  tabRow: {
    display: 'flex',
    padding: '12px 16px 0',
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    padding: '10px 6px',
    background: '#fff',
    border: '2px solid #e0e0e0',
    borderRadius: 14,
    fontWeight: 700,
    fontSize: '0.78rem',
    cursor: 'pointer',
    color: '#9e9e9e',
  },
  tabBtnActive: {
    background: '#ede7f6',
    border: '2px solid #7e57c2',
    color: '#4a148c',
  },
  tabContent: {
    padding: '12px 16px',
  },
  chartCard: {
    background: '#fff',
    borderRadius: 18,
    padding: '16px',
    marginBottom: 12,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  chartTitle: {
    fontWeight: 800,
    fontSize: '0.9rem',
    color: '#333',
    marginBottom: 10,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  summaryRow: {
    display: 'flex',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    background: '#fff',
    borderRadius: 16,
    padding: '16px',
    textAlign: 'center',
    fontSize: '0.85rem',
    color: '#546e7a',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  wordRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  wordText: {
    width: 80,
    fontWeight: 600,
    fontSize: '0.85rem',
    color: '#333',
  },
  miniBar: {
    flex: 1,
    height: 8,
    background: '#f0f0f0',
    borderRadius: 999,
    overflow: 'hidden',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    alignItems: 'center',
  },
  tipCard: {
    background: '#fff',
    borderRadius: 16,
    padding: '16px',
    marginBottom: 12,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  tipTitle: {
    fontWeight: 800,
    fontSize: '0.95rem',
    color: '#4a148c',
    marginBottom: 10,
  },
  tipList: {
    margin: 0,
    paddingLeft: 20,
    fontSize: '0.85rem',
    color: '#546e7a',
    lineHeight: 1.8,
  },
};
