import React, { useState } from 'react';
import { useApp, ACTIONS } from '../context/AppContext';

const STEPS = ['Bienvenue', 'Enfant', 'Profil', 'Terminé'];

const ADHD_TYPES = [
  { value: 'inattentif',  label: 'Inattentif',    emoji: '🌙', desc: 'Difficultés de concentration' },
  { value: 'hyperactif',  label: 'Hyperactif',    emoji: '⚡', desc: 'Agitation, impulsivité' },
  { value: 'mixte',       label: 'Mixte',         emoji: '🌀', desc: 'Les deux à la fois' },
  { value: null,          label: 'Pas de TDAH',   emoji: '✨', desc: 'Pas de diagnostic TDAH' },
];
const DYS_TYPES = [
  { value: 'dyslexie',        label: 'Dyslexie',        emoji: '📖', desc: 'Difficulté lecture' },
  { value: 'dysorthographie', label: 'Dysorthographie', emoji: '✍️', desc: 'Difficulté orthographe' },
  { value: 'dyscalculie',     label: 'Dyscalculie',     emoji: '🔢', desc: 'Difficulté calcul' },
  { value: 'mixte',           label: 'Plusieurs',       emoji: '🌈', desc: 'Plusieurs troubles dys' },
  { value: null,              label: 'Pas de dys',      emoji: '✨', desc: 'Pas de diagnostic dys' },
];

export default function Onboarding() {
  const { dispatch } = useApp();
  const [step,      setStep]      = useState(0);
  const [childName, setChildName] = useState('');
  const [childAge,  setChildAge]  = useState(7);
  const [adhdType,  setAdhdType]  = useState(undefined);
  const [dysType,   setDysType]   = useState(undefined);

  const handleFinish = () => {
    dispatch({
      type: ACTIONS.COMPLETE_ONBOARDING,
      payload: { childName, childAge, adhdType, dysType },
    });
  };

  return (
    <div style={styles.screen}>
      {/* Progress dots */}
      <div style={styles.dots}>
        {STEPS.map((_, i) => (
          <div key={i} style={{ ...styles.dot, ...(i <= step ? styles.dotActive : {}) }} />
        ))}
      </div>

      {/* Step 0: Welcome */}
      {step === 0 && (
        <div style={styles.stepWrap} className="anim-fadein">
          <div style={styles.bigEmoji}>🌟</div>
          <h1 style={styles.title}>Bienvenue sur<br /><span style={{ color: '#4caf50' }}>FocusFlow</span></h1>
          <p style={styles.subtitle}>
            L'application pour aider votre enfant à mieux se concentrer, lire et s'organiser chaque jour.
          </p>
          <div style={styles.featureList}>
            {[
              ['⏱️', 'Pomodoro adapté enfants (8min)'],
              ['🗣️', 'Dictées interactives colorées'],
              ['✅', 'Checklist matin/soir gamifiée'],
              ['📊', 'Suivi focus quotidien & reports'],
            ].map(([icon, text]) => (
              <div key={text} style={styles.featItem}>
                <span style={styles.featIcon}>{icon}</span>
                <span style={styles.featText}>{text}</span>
              </div>
            ))}
          </div>
          <button style={styles.btnGreen} onClick={() => setStep(1)}>
            Commencer 🚀
          </button>
        </div>
      )}

      {/* Step 1: Child info */}
      {step === 1 && (
        <div style={styles.stepWrap} className="anim-fadein">
          <div style={styles.bigEmoji}>👦</div>
          <h2 style={styles.title}>Votre enfant</h2>
          <p style={styles.subtitle}>Comment s'appelle votre enfant ?</p>

          <div style={styles.inputWrap}>
            <input
              style={styles.input}
              type="text"
              placeholder="Prénom de l'enfant"
              value={childName}
              onChange={e => setChildName(e.target.value)}
              maxLength={30}
              autoFocus
            />
          </div>

          <p style={styles.subtitle}>Quel âge a-t-il/elle ?</p>
          <div style={styles.ageRow}>
            <button style={styles.ageBtn} onClick={() => setChildAge(a => Math.max(4, a - 1))}>−</button>
            <div style={styles.ageDisplay}>
              <span style={styles.ageNum}>{childAge}</span>
              <span style={styles.ageLabel}>ans</span>
            </div>
            <button style={styles.ageBtn} onClick={() => setChildAge(a => Math.min(16, a + 1))}>+</button>
          </div>

          <div style={styles.btnRow}>
            <button style={styles.btnGhost} onClick={() => setStep(0)}>← Retour</button>
            <button
              style={{ ...styles.btnGreen, opacity: childName.trim() ? 1 : 0.5 }}
              disabled={!childName.trim()}
              onClick={() => setStep(2)}
            >
              Suivant →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: TDAH + Dys profile */}
      {step === 2 && (
        <div style={styles.stepWrap} className="anim-fadein">
          <div style={styles.bigEmoji}>🧠</div>
          <h2 style={styles.title}>Profil de {childName}</h2>

          <p style={styles.label}>Type de TDAH (si diagnostiqué) :</p>
          <div style={styles.choiceGrid}>
            {ADHD_TYPES.map(opt => (
              <div
                key={String(opt.value)}
                style={{ ...styles.choiceCard, ...(adhdType === opt.value ? styles.choiceActive : {}) }}
                onClick={() => setAdhdType(opt.value)}
              >
                <span style={styles.choiceEmoji}>{opt.emoji}</span>
                <span style={styles.choiceLabel}>{opt.label}</span>
                <span style={styles.choiceDesc}>{opt.desc}</span>
              </div>
            ))}
          </div>

          <p style={{ ...styles.label, marginTop: 20 }}>Type de Dys (si diagnostiqué) :</p>
          <div style={styles.choiceGrid}>
            {DYS_TYPES.map(opt => (
              <div
                key={String(opt.value)}
                style={{ ...styles.choiceCard, ...(dysType === opt.value ? styles.choiceActive : {}) }}
                onClick={() => setDysType(opt.value)}
              >
                <span style={styles.choiceEmoji}>{opt.emoji}</span>
                <span style={styles.choiceLabel}>{opt.label}</span>
                <span style={styles.choiceDesc}>{opt.desc}</span>
              </div>
            ))}
          </div>

          <div style={styles.btnRow}>
            <button style={styles.btnGhost} onClick={() => setStep(1)}>← Retour</button>
            <button
              style={{ ...styles.btnGreen, opacity: adhdType !== undefined && dysType !== undefined ? 1 : 0.5 }}
              disabled={adhdType === undefined || dysType === undefined}
              onClick={() => setStep(3)}
            >
              Suivant →
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Ready */}
      {step === 3 && (
        <div style={styles.stepWrap} className="anim-fadein">
          <div style={{ ...styles.bigEmoji, animation: 'bounce 1.2s ease-in-out infinite' }}>🎉</div>
          <h2 style={styles.title}>Prêt{childAge >= 10 ? 'e' : ''} à décoller,<br /><span style={{ color: '#4caf50' }}>{childName} !</span></h2>
          <p style={styles.subtitle}>
            Votre espace personnalisé est configuré. Commençons par regarder le tableau de bord !
          </p>
          <div style={styles.summaryCard}>
            <div style={styles.summaryRow}><span>👤 Prénom</span><strong>{childName}</strong></div>
            <div style={styles.summaryRow}><span>🎂 Âge</span><strong>{childAge} ans</strong></div>
            <div style={styles.summaryRow}><span>⚡ TDAH</span><strong>{adhdType ?? 'Non'}</strong></div>
            <div style={styles.summaryRow}><span>📖 Dys</span><strong>{dysType ?? 'Non'}</strong></div>
          </div>
          <button style={styles.btnGreen} onClick={handleFinish}>
            C'est parti ! 🌟
          </button>
          <button style={{ ...styles.btnGhost, marginTop: 12 }} onClick={() => setStep(2)}>
            ← Modifier
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  screen: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg, #e8f5e9 0%, #e3f2fd 100%)',
    padding: '20px 0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  dots: {
    display: 'flex',
    gap: 8,
    marginBottom: 24,
    marginTop: 8,
  },
  dot: {
    width: 10, height: 10,
    borderRadius: '50%',
    background: '#c8e6c9',
    transition: 'all 0.3s',
  },
  dotActive: {
    background: '#4caf50',
    transform: 'scale(1.2)',
  },
  stepWrap: {
    width: '100%',
    maxWidth: 420,
    padding: '0 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 0,
  },
  bigEmoji: {
    fontSize: '5rem',
    marginBottom: 16,
  },
  title: {
    fontSize: '2rem',
    fontWeight: 900,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 1.2,
  },
  subtitle: {
    fontSize: '1rem',
    color: '#546e7a',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 1.6,
  },
  label: {
    alignSelf: 'flex-start',
    fontWeight: 700,
    fontSize: '0.9rem',
    color: '#333',
    marginBottom: 8,
  },
  featureList: {
    width: '100%',
    marginBottom: 28,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  featItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    background: '#fff',
    padding: '12px 16px',
    borderRadius: 14,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  featIcon: { fontSize: '1.5rem' },
  featText: { fontSize: '0.95rem', fontWeight: 600 },
  btnGreen: {
    width: '100%',
    padding: '18px',
    background: '#4caf50',
    color: '#fff',
    border: 'none',
    borderRadius: 32,
    fontSize: '1.1rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(76,175,80,0.4)',
    transition: 'transform 0.15s',
    marginTop: 8,
  },
  btnGhost: {
    padding: '14px 24px',
    background: 'transparent',
    color: '#546e7a',
    border: '2px solid #cfd8dc',
    borderRadius: 32,
    fontSize: '1rem',
    fontWeight: 700,
    cursor: 'pointer',
    marginTop: 8,
  },
  btnRow: {
    display: 'flex',
    gap: 12,
    width: '100%',
    marginTop: 16,
  },
  inputWrap: {
    width: '100%',
    marginBottom: 20,
  },
  input: {
    width: '100%',
    padding: '16px 20px',
    fontSize: '1.2rem',
    fontWeight: 700,
    border: '2.5px solid #c8e6c9',
    borderRadius: 20,
    outline: 'none',
    background: '#fff',
    color: '#333',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  ageRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 20,
    marginBottom: 24,
  },
  ageBtn: {
    width: 52, height: 52,
    borderRadius: '50%',
    background: '#e8f5e9',
    border: '2px solid #a5d6a7',
    fontSize: '1.5rem',
    fontWeight: 900,
    cursor: 'pointer',
    color: '#388e3c',
  },
  ageDisplay: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  ageNum: {
    fontSize: '3rem',
    fontWeight: 900,
    color: '#4caf50',
    lineHeight: 1,
  },
  ageLabel: {
    fontSize: '0.85rem',
    color: '#78909c',
    fontWeight: 600,
  },
  choiceGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 10,
    width: '100%',
  },
  choiceCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '12px 8px',
    background: '#fff',
    border: '2.5px solid #e0e0e0',
    borderRadius: 16,
    cursor: 'pointer',
    gap: 4,
    transition: 'all 0.2s',
  },
  choiceActive: {
    border: '2.5px solid #4caf50',
    background: '#f1f8e9',
    boxShadow: '0 2px 12px rgba(76,175,80,0.2)',
  },
  choiceEmoji: { fontSize: '1.5rem' },
  choiceLabel: { fontSize: '0.85rem', fontWeight: 700 },
  choiceDesc:  { fontSize: '0.7rem', color: '#78909c', textAlign: 'center' },
  summaryCard: {
    width: '100%',
    background: '#fff',
    borderRadius: 20,
    padding: '16px 20px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
    marginBottom: 24,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.95rem',
    borderBottom: '1px solid #f5f5f5',
    paddingBottom: 8,
  },
};
