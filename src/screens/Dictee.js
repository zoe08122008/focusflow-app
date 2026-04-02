import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ALL_WORDS, WORD_CATEGORIES, getWordsByCategory, getRandomWords } from '../data/words';
import { startRecording, stopRecording, scorePronunciation, getScoreFeedback, speak, speakSlow, isSpeechRecognitionSupported } from '../services/speech';
import { useApp, ACTIONS } from '../context/AppContext';
import Confetti from '../components/Confetti';

// Color chip for a word with highlighted phoneme colours
function ColoredWord({ word }) {
  const colorMappings = {
    'b': '#f44336', 'd': '#2196f3', 'p': '#9c27b0', 't': '#ff9800',
    'oi': '#4caf50', 'ou': '#f9a825', 'on': '#00bcd4', 'an': '#ff5722', 'en': '#3f51b5',
  };

  // Naive highlight: find known bigrams/phonemes in order
  const highlights = ['oi', 'ou', 'on', 'an', 'en'];
  const parts = [];
  let remaining = word;

  while (remaining.length > 0) {
    let found = false;
    for (const ph of highlights) {
      if (remaining.toLowerCase().startsWith(ph)) {
        parts.push({ text: remaining.slice(0, ph.length), color: colorMappings[ph] });
        remaining = remaining.slice(ph.length);
        found = true;
        break;
      }
    }
    if (!found) {
      const ch = remaining[0].toLowerCase();
      const color = colorMappings[ch];
      parts.push({ text: remaining[0], color: color || '#333' });
      remaining = remaining.slice(1);
    }
  }

  return (
    <span>
      {parts.map((p, i) => (
        <span key={i} style={{ color: p.color, fontWeight: 900 }}>{p.text}</span>
      ))}
    </span>
  );
}

export default function Dictee() {
  const { dispatch } = useApp();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [wordList, setWordList] = useState(() => getRandomWords(12));
  const [wordIndex, setWordIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [score, setScore] = useState(null);
  const [confetti, setConfetti] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [speechSupported] = useState(isSpeechRecognitionSupported());
  const [error, setError] = useState('');

  const currentWord = wordList[wordIndex];

  const selectCategory = (cat) => {
    setSelectedCategory(cat);
    const words = cat ? getWordsByCategory(cat) : getRandomWords(20);
    setWordList(words.length ? words : getRandomWords(12));
    setWordIndex(0);
    setScore(null);
    setTranscript('');
    setError('');
  };

  const handleListen = useCallback(() => {
    speak(currentWord.word);
  }, [currentWord]);

  const handleListenSlow = useCallback(() => {
    speakSlow(currentWord.word);
  }, [currentWord]);

  const handleRecord = async () => {
    if (recording) {
      stopRecording();
      setRecording(false);
      return;
    }
    setError('');
    setRecording(true);
    setScore(null);
    setTranscript('');
    try {
      const result = await startRecording({ maxSeconds: 5 });
      setRecording(false);
      const spoken = result.transcript;
      setTranscript(spoken);
      if (!spoken) {
        setError('Aucune voix détectée. Réessaie !');
        return;
      }
      const s = scorePronunciation(currentWord.word, spoken);
      setScore(s);
      dispatch({ type: ACTIONS.UPDATE_PRONUNCIATION, payload: { wordId: currentWord.id, word: currentWord.word, score: s } });
      if (s >= 80) setConfetti(true);
    } catch (e) {
      setRecording(false);
      setError(e.message || 'Erreur microphone');
    }
  };

  const handleNext = () => {
    if (wordIndex < wordList.length - 1) {
      setWordIndex(i => i + 1);
    } else {
      selectCategory(selectedCategory);
    }
    setScore(null);
    setTranscript('');
    setError('');
  };

  const feedback = score !== null ? getScoreFeedback(score) : null;
  const diffColors = ['', '#4caf50', '#ff9800', '#f44336'];

  return (
    <div style={styles.screen}>
      <Confetti active={confetti} onDone={() => setConfetti(false)} />

      {/* Header */}
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate('/pronunciation')}>←</button>
        <div>
          <h1 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 900 }}>📝 Dictées Colorées</h1>
          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem' }}>
            {wordIndex + 1} / {wordList.length}
          </div>
        </div>
        <button style={styles.zoomBtn} onClick={() => setZoom(z => z === 1 ? 1.4 : 1)}>
          {zoom === 1 ? '🔍' : '🔎'}
        </button>
      </div>

      {/* Category chips */}
      <div style={styles.catScroll}>
        <div
          style={{ ...styles.catChip, ...(selectedCategory === null ? styles.catChipActive : {}) }}
          onClick={() => selectCategory(null)}
        >
          ⭐ Tout
        </div>
        {Object.entries(WORD_CATEGORIES).map(([key, cat]) => (
          <div
            key={key}
            style={{ ...styles.catChip, ...(selectedCategory === key ? styles.catChipActive : {}), borderColor: cat.color }}
            onClick={() => selectCategory(key)}
          >
            {cat.icon} {cat.label}
          </div>
        ))}
      </div>

      {/* Word display */}
      {currentWord && (
        <>
          <div style={styles.wordCard}>
            <div style={{ ...styles.wordText, fontSize: `${zoom * 3.5}rem` }}>
              <ColoredWord word={currentWord.word} />
            </div>
            <div style={styles.wordHint}>💡 {currentWord.hint}</div>
            <div style={styles.diffBadge}>
              <span style={{ background: diffColors[currentWord.difficulty], color: '#fff', padding: '3px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700 }}>
                {'⭐'.repeat(currentWord.difficulty)}
              </span>
            </div>
          </div>

          {/* Playback buttons */}
          <div style={styles.playRow}>
            <button style={styles.playBtn} onClick={handleListen}>
              🔊 Écouter
            </button>
            <button style={{ ...styles.playBtn, background: '#e3f2fd', color: '#1565c0' }} onClick={handleListenSlow}>
              🐢 Lent
            </button>
          </div>

          {/* Recording */}
          {speechSupported ? (
            <div style={styles.recordSection}>
              <div style={styles.recordWrapper}>
                {recording && <div style={styles.ripple} />}
                <button
                  style={{ ...styles.recordBtn, background: recording ? '#ef9a9a' : '#f44336' }}
                  onClick={handleRecord}
                >
                  {recording ? '⏹' : '🎤'}
                </button>
              </div>
              <div style={styles.recordLabel}>
                {recording ? 'Écoute… Parle maintenant !' : 'Appuie pour parler'}
              </div>
              {transcript && (
                <div style={styles.transcriptBox}>
                  Tu as dit : <strong>"{transcript}"</strong>
                </div>
              )}
              {error && <div style={styles.errorMsg}>{error}</div>}
            </div>
          ) : (
            <div style={styles.noMic}>
              🎤 Micro non disponible dans ce navigateur.
              <br />Utilise Chrome pour enregistrer ta voix.
            </div>
          )}

          {/* Score display */}
          {score !== null && feedback && (
            <div style={{ ...styles.scoreCard, borderColor: feedback.color }} className="anim-slideup">
              <div style={styles.scoreEmoji}>{feedback.emoji}</div>
              <div style={{ ...styles.scoreValue, color: feedback.color }}>{score} / 100</div>
              <div style={styles.scoreMsg}>{feedback.message}</div>
              <div style={styles.scoreBar}>
                <div style={{ ...styles.scoreBarFill, width: `${score}%`, background: feedback.color }} />
              </div>
            </div>
          )}

          {/* Navigation */}
          <div style={styles.navRow}>
            <button style={styles.prevBtn} onClick={() => { setWordIndex(i => Math.max(0, i - 1)); setScore(null); setTranscript(''); }}>
              ← Précédent
            </button>
            <button style={styles.nextBtn} onClick={handleNext}>
              {wordIndex < wordList.length - 1 ? 'Suivant →' : '🔄 Recommencer'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  screen: {
    minHeight: '100vh',
    background: '#e3f2fd',
    paddingBottom: 20,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    padding: '48px 16px 16px',
    background: 'linear-gradient(135deg, #2196f3, #1565c0)',
    color: '#fff',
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
  zoomBtn: {
    background: 'rgba(255,255,255,0.25)',
    border: 'none',
    borderRadius: '50%',
    width: 40, height: 40,
    fontSize: '1.2rem',
    cursor: 'pointer',
    color: '#fff',
  },
  catScroll: {
    display: 'flex',
    gap: 8,
    overflowX: 'auto',
    padding: '12px 16px',
    scrollbarWidth: 'none',
  },
  catChip: {
    flexShrink: 0,
    padding: '6px 14px',
    borderRadius: 999,
    fontSize: '0.8rem',
    fontWeight: 700,
    background: '#fff',
    color: '#546e7a',
    border: '2px solid #e0e0e0',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  catChipActive: {
    background: '#e3f2fd',
    color: '#1565c0',
    border: '2px solid #2196f3',
  },
  wordCard: {
    margin: '0 16px',
    background: 'linear-gradient(135deg, #fff, #f3f8ff)',
    border: '3px solid #bbdefb',
    borderRadius: 28,
    padding: '32px 20px 20px',
    textAlign: 'center',
    boxShadow: '0 8px 32px rgba(33,150,243,0.15)',
  },
  wordText: {
    fontWeight: 900,
    letterSpacing: '0.07em',
    lineHeight: 1.1,
    marginBottom: 12,
    transition: 'font-size 0.3s',
  },
  wordHint: {
    fontSize: '0.9rem',
    color: '#78909c',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  diffBadge: { display: 'flex', justifyContent: 'center' },
  playRow: {
    display: 'flex',
    gap: 12,
    padding: '14px 16px 0',
    justifyContent: 'center',
  },
  playBtn: {
    padding: '12px 24px',
    background: '#e8f5e9',
    color: '#388e3c',
    border: 'none',
    borderRadius: 20,
    fontWeight: 700,
    fontSize: '0.95rem',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
  },
  recordSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px 16px',
    gap: 10,
  },
  recordWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    position: 'absolute',
    inset: '-12px',
    borderRadius: '50%',
    background: 'rgba(244,67,54,0.2)',
    animation: 'ripple 1.2s ease-out infinite',
  },
  recordBtn: {
    width: 80, height: 80,
    borderRadius: '50%',
    border: 'none',
    color: '#fff',
    fontSize: '2rem',
    cursor: 'pointer',
    boxShadow: '0 6px 20px rgba(244,67,54,0.4)',
    transition: 'all 0.2s',
    zIndex: 1,
  },
  recordLabel: {
    fontSize: '0.9rem',
    color: '#546e7a',
    fontWeight: 600,
  },
  transcriptBox: {
    background: '#fff',
    borderRadius: 14,
    padding: '10px 16px',
    fontSize: '0.9rem',
    color: '#333',
    border: '1px solid #e0e0e0',
  },
  errorMsg: {
    color: '#f44336',
    fontWeight: 600,
    fontSize: '0.85rem',
  },
  noMic: {
    margin: '16px',
    padding: '16px',
    background: '#fff3e0',
    borderRadius: 16,
    textAlign: 'center',
    fontSize: '0.9rem',
    color: '#e65100',
    lineHeight: 1.6,
  },
  scoreCard: {
    margin: '0 16px',
    background: '#fff',
    borderRadius: 20,
    padding: '20px',
    border: '2px solid',
    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
  scoreEmoji: { fontSize: '3rem' },
  scoreValue: { fontSize: '2.5rem', fontWeight: 900, lineHeight: 1 },
  scoreMsg:   { fontSize: '1rem', fontWeight: 700, color: '#333' },
  scoreBar: {
    width: '100%',
    height: 10,
    background: '#e0e0e0',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 4,
  },
  scoreBarFill: {
    height: '100%',
    borderRadius: 999,
    transition: 'width 0.8s ease',
  },
  navRow: {
    display: 'flex',
    gap: 12,
    padding: '16px',
    justifyContent: 'center',
  },
  prevBtn: {
    padding: '12px 20px',
    background: '#eceff1',
    border: 'none',
    borderRadius: 20,
    fontWeight: 700,
    cursor: 'pointer',
    color: '#546e7a',
  },
  nextBtn: {
    padding: '12px 24px',
    background: '#2196f3',
    color: '#fff',
    border: 'none',
    borderRadius: 20,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(33,150,243,0.4)',
  },
};
