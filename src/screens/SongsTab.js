import React, { useState, useEffect, useRef } from 'react';
import SONGS from '../data/songs';
import { speak, startRecording, stopRecording, isSpeechRecognitionSupported } from '../services/speech';

export default function SongsTab() {
  const [songIndex, setSongIndex] = useState(0);
  const [playing,   setPlaying]   = useState(false);
  const [elapsed,   setElapsed]   = useState(0);
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const timerRef = useRef(null);
  const song = SONGS[songIndex];

  // Current lyric line based on elapsed time
  const currentLineIndex = song.lyrics.reduce((idx, line, i) => {
    if (elapsed >= line.time) return i;
    return idx;
  }, 0);

  // Auto-advance timer while playing
  useEffect(() => {
    if (!playing) { clearInterval(timerRef.current); return; }
    timerRef.current = setInterval(() => {
      setElapsed(e => {
        const max = song.lyrics[song.lyrics.length - 1].time + 4;
        if (e >= max) { setPlaying(false); return 0; }
        return e + 0.2;
      });
    }, 200);
    return () => clearInterval(timerRef.current);
  }, [playing, song]);

  const handlePlay = async () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    setElapsed(0);
    setPlaying(true);
    // Speak each line with timing
    try {
      for (const line of song.lyrics) {
        await speak(line.line.replace(/[\u{1F600}-\u{1F6FF}]/gu, ''), { rate: 0.85 });
      }
    } catch {}
    setPlaying(false);
  };

  const handleRecord = async () => {
    if (recording) { stopRecording(); setRecording(false); return; }
    setRecording(true);
    setTranscript('');
    try {
      const result = await startRecording({ maxSeconds: 8 });
      setRecording(false);
      setTranscript(result.transcript || '');
    } catch { setRecording(false); }
  };

  return (
    <div style={{ padding: '16px', paddingBottom: 90 }}>
      {/* Song selector */}
      <div style={styles.songScroll}>
        {SONGS.map((s, i) => (
          <div
            key={s.id}
            style={{ ...styles.songChip, ...(songIndex === i ? styles.songChipActive : {}) }}
            onClick={() => { setSongIndex(i); setPlaying(false); setElapsed(0); setTranscript(''); }}
          >
            {s.emoji} {s.title.length > 18 ? s.title.slice(0, 18) + '…' : s.title}
          </div>
        ))}
      </div>

      {/* Song header */}
      <div style={styles.songHeader}>
        <div style={styles.songEmoji}>{song.emoji}</div>
        <div>
          <div style={styles.songTitle}>{song.title}</div>
          <div style={styles.songMeta}>Cible : {song.targetSounds.join(', ')} • ⭐{''.repeat(song.difficulty)}</div>
        </div>
      </div>

      {/* Karaoke display */}
      <div style={styles.karaokeBox}>
        {song.lyrics.map((line, i) => {
          const isCurrent = i === currentLineIndex;
          const isPast    = i < currentLineIndex;
          return (
            <div key={i} style={{
              ...styles.lyricLine,
              ...(isCurrent ? styles.lyricCurrent : {}),
              ...(isPast ? styles.lyricPast : {}),
            }}>
              {line.highlightWords.length > 0
                ? line.line.split(' ').map((word, j) => {
                    const clean = word.replace(/[.,!?]/g, '');
                    const isHl  = line.highlightWords.includes(clean);
                    return (
                      <span key={j} style={isHl ? styles.hlWord : {}}>
                        {word}{' '}
                      </span>
                    );
                  })
                : line.line
              }
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <button
          style={{ ...styles.controlBtn, background: playing ? '#ff9800' : '#4caf50' }}
          onClick={handlePlay}
        >
          {playing ? '⏸ Pause' : '▶ Jouer'}
        </button>
        <button
          style={{ ...styles.controlBtn, background: recording ? '#ef9a9a' : '#f44336' }}
          onClick={handleRecord}
          disabled={!isSpeechRecognitionSupported()}
        >
          {recording ? '⏹ Stop' : '🎤 Chanter'}
        </button>
      </div>

      {transcript && (
        <div style={styles.transcriptBox}>
          <strong>Tu as chanté :</strong><br />"{transcript}"
        </div>
      )}

      {/* Song navigation */}
      <div style={styles.songNav}>
        <button style={styles.navBtn} onClick={() => setSongIndex(i => Math.max(0, i - 1))}>← Précédente</button>
        <span style={styles.navCount}>{songIndex + 1} / {SONGS.length}</span>
        <button style={styles.navBtn} onClick={() => setSongIndex(i => Math.min(SONGS.length - 1, i + 1))}>Suivante →</button>
      </div>
    </div>
  );
}

const styles = {
  songScroll: { display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 14, scrollbarWidth: 'none' },
  songChip: {
    flexShrink: 0,
    padding: '8px 14px',
    borderRadius: 999,
    fontSize: '0.78rem',
    fontWeight: 700,
    background: '#fff',
    color: '#546e7a',
    border: '2px solid #e0e0e0',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  songChipActive: { background: '#e8f5e9', color: '#388e3c', border: '2px solid #4caf50' },
  songHeader: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 },
  songEmoji: { fontSize: '3rem' },
  songTitle: { fontSize: '1.2rem', fontWeight: 900 },
  songMeta:  { fontSize: '0.75rem', color: '#7e57c2', fontWeight: 700 },
  karaokeBox: {
    background: '#1a1a2e',
    borderRadius: 20,
    padding: '20px 16px',
    marginBottom: 14,
    minHeight: 200,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  lyricLine: {
    fontSize: '1rem',
    fontWeight: 600,
    color: 'rgba(255,255,255,0.35)',
    lineHeight: 1.8,
    transition: 'all 0.3s',
  },
  lyricCurrent: {
    color: '#ffffff',
    fontSize: '1.2rem',
    fontWeight: 900,
    textShadow: '0 0 12px rgba(255,235,59,0.8)',
  },
  lyricPast: { color: 'rgba(255,255,255,0.5)' },
  hlWord: {
    color: '#ffeb3b',
    fontWeight: 900,
  },
  controls: { display: 'flex', gap: 12, marginBottom: 12 },
  controlBtn: {
    flex: 1,
    padding: '14px',
    border: 'none',
    borderRadius: 20,
    color: '#fff',
    fontWeight: 800,
    fontSize: '1rem',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  },
  transcriptBox: {
    background: '#fff',
    borderRadius: 14,
    padding: '12px 16px',
    fontSize: '0.9rem',
    marginBottom: 12,
    border: '1px solid #e0e0e0',
    lineHeight: 1.6,
  },
  songNav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  navBtn: { padding: '10px 16px', background: '#e8f5e9', border: 'none', borderRadius: 14, fontWeight: 700, cursor: 'pointer', color: '#388e3c' },
  navCount: { fontSize: '0.85rem', color: '#9e9e9e', fontWeight: 700 },
};
