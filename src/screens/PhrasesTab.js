import React, { useState } from 'react';
import PHRASES from '../data/phrases';
import { speak } from '../services/speech';
import Confetti from '../components/Confetti';

function ColoredPhraseLine({ text, coloredWords }) {
  // Split text into parts and apply colors to target words
  let result = text;
  const parts = [];
  const remaining = text;
  const wordMap = {};
  coloredWords.forEach(cw => { wordMap[cw.word] = cw.color; });

  // Tokenize
  const tokens = remaining.split(/(\s+|\.)/);
  tokens.forEach((token, i) => {
    const cleanToken = token.trim().replace(/[.,!?]/g, '');
    if (wordMap[cleanToken]) {
      parts.push(
        <span key={i} style={{ color: wordMap[cleanToken], fontWeight: 900, fontSize: '1.1em' }}>
          {token}
        </span>
      );
    } else {
      parts.push(<span key={i}>{token}</span>);
    }
  });
  return <span>{parts}</span>;
}

export default function PhrasesTab() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [confetti, setConfetti] = useState(false);

  const phrase = PHRASES[phraseIndex];

  const handlePlay = async () => {
    if (playing) return;
    setPlaying(true);
    try { await speak(phrase.audioText); } catch {}
    setPlaying(false);
  };

  const handleAnswer = (opt) => {
    setQuizAnswer(opt);
    if (opt === phrase.quiz.correct) setConfetti(true);
  };

  const handleNext = () => {
    setPhraseIndex(i => (i + 1) % PHRASES.length);
    setQuizAnswer(null);
    setConfetti(false);
  };

  return (
    <div style={{ padding: 16 }}>
      <Confetti active={confetti} onDone={() => setConfetti(false)} />

      <div style={styles.progress}>
        {phraseIndex + 1} / {PHRASES.length}
      </div>

      {/* Phrase card */}
      <div style={styles.phraseCard}>
        <div style={styles.phraseText}>
          <ColoredPhraseLine text={phrase.text} coloredWords={phrase.coloredWords} />
        </div>

        {/* Color legend */}
        <div style={styles.legend}>
          {phrase.coloredWords.map(cw => (
            <div key={cw.word} style={styles.legendItem}>
              <div style={{ ...styles.legendDot, background: cw.color }} />
              <span style={{ color: cw.color, fontWeight: 800 }}>{cw.word}</span>
              <span style={styles.legendSound}>son {cw.sound || '?'}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Playback */}
      <div style={styles.playRow}>
        <button style={styles.playBtn} onClick={handlePlay} disabled={playing}>
          {playing ? '🔊 Lecture…' : '🔊 Écouter la phrase'}
        </button>
      </div>

      {/* Quiz */}
      <div style={styles.quizCard}>
        <div style={styles.quizQuestion}>{phrase.quiz.question}</div>
        <div style={styles.quizOptions}>
          {phrase.quiz.options.map(opt => {
            const isCorrect = opt === phrase.quiz.correct;
            const isSelected = opt === quizAnswer;
            let bg = '#f5f5f5';
            if (quizAnswer && isCorrect) bg = '#e8f5e9';
            if (quizAnswer && isSelected && !isCorrect) bg = '#ffebee';
            return (
              <button
                key={opt}
                style={{ ...styles.quizOpt, background: bg,
                  border: `2.5px solid ${quizAnswer && isCorrect ? '#4caf50' : quizAnswer && isSelected ? '#f44336' : '#e0e0e0'}`,
                }}
                onClick={() => !quizAnswer && handleAnswer(opt)}
                disabled={!!quizAnswer}
              >
                {quizAnswer && isCorrect && '✅ '}{quizAnswer && isSelected && !isCorrect && '❌ '}{opt}
              </button>
            );
          })}
        </div>
        {quizAnswer && (
          <div style={{ textAlign: 'center', marginTop: 8, fontWeight: 700, fontSize: '1rem',
            color: quizAnswer === phrase.quiz.correct ? '#4caf50' : '#f44336' }}>
            {quizAnswer === phrase.quiz.correct ? '🌟 Correct !' : `La bonne réponse : ${phrase.quiz.correct}`}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div style={styles.navRow}>
        <button style={styles.prevBtn} onClick={() => { setPhraseIndex(i => Math.max(0, i - 1)); setQuizAnswer(null); }}>←</button>
        <button style={styles.nextBtn} onClick={handleNext}>Phrase suivante →</button>
      </div>
    </div>
  );
}

const styles = {
  progress: { textAlign: 'center', color: '#9e9e9e', fontSize: '0.85rem', fontWeight: 700, marginBottom: 12 },
  phraseCard: {
    background: '#fff',
    borderRadius: 24,
    padding: '24px 20px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    marginBottom: 14,
  },
  phraseText: {
    fontSize: '1.5rem',
    fontWeight: 700,
    lineHeight: 1.8,
    marginBottom: 16,
    letterSpacing: '0.02em',
  },
  legend: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: '50%' },
  legendSound: { fontSize: '0.7rem', color: '#9e9e9e' },
  playRow: { marginBottom: 14 },
  playBtn: { width: '100%', padding: '14px', background: '#e3f2fd', color: '#1565c0', border: 'none', borderRadius: 20, fontWeight: 700, fontSize: '1rem', cursor: 'pointer' },
  quizCard: {
    background: '#fffde7',
    borderRadius: 20,
    padding: '16px',
    border: '2px solid #ffeb3b',
    marginBottom: 14,
  },
  quizQuestion: { fontWeight: 800, fontSize: '1rem', marginBottom: 12, textAlign: 'center' },
  quizOptions: { display: 'flex', flexDirection: 'column', gap: 8 },
  quizOpt: {
    padding: '14px',
    borderRadius: 14,
    fontWeight: 700,
    fontSize: '1rem',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'all 0.2s',
  },
  navRow: { display: 'flex', gap: 12, justifyContent: 'center' },
  prevBtn: { padding: '12px 20px', background: '#eceff1', border: 'none', borderRadius: 16, fontWeight: 700, cursor: 'pointer', color: '#546e7a' },
  nextBtn: { padding: '12px 28px', background: '#7e57c2', color: '#fff', border: 'none', borderRadius: 16, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(126,87,194,0.4)' },
};
