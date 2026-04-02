/*
 * Speech service – Web Speech API (SpeechRecognition + SpeechSynthesis)
 * Pronunciation scoring via phoneme comparison heuristic
 * Google Speech-to-Text can replace this with an API call when backend is ready.
 */

// ── Speech Recognition ────────────────────────────────────────────
export function isSpeechRecognitionSupported() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

let recognitionInstance = null;

/**
 * Start recording and resolve with { transcript, confidence }
 * @param {Object} options
 * @param {number} options.maxSeconds - max recording duration
 * @param {function} options.onInterim - called with interim transcript
 */
export function startRecording({ maxSeconds = 6, onInterim = null } = {}) {
  return new Promise((resolve, reject) => {
    if (!isSpeechRecognitionSupported()) {
      reject(new Error('SpeechRecognition non supporté dans ce navigateur.'));
      return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionInstance = new SR();
    recognitionInstance.lang               = 'fr-FR';
    recognitionInstance.interimResults     = !!onInterim;
    recognitionInstance.continuous         = false;
    recognitionInstance.maxAlternatives    = 3;

    const timeout = setTimeout(() => {
      recognitionInstance.stop();
    }, maxSeconds * 1000);

    recognitionInstance.onresult = (event) => {
      clearTimeout(timeout);
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
          if (onInterim) onInterim(interimTranscript);
        }
      }
      const confidence = event.results[event.results.length - 1]?.[0]?.confidence ?? 0.5;
      resolve({ transcript: finalTranscript || interimTranscript, confidence });
    };

    recognitionInstance.onerror = (event) => {
      clearTimeout(timeout);
      if (event.error === 'no-speech') {
        resolve({ transcript: '', confidence: 0 });
      } else {
        reject(new Error('Erreur microphone : ' + event.error));
      }
    };

    recognitionInstance.onend = () => {
      clearTimeout(timeout);
    };

    try {
      recognitionInstance.start();
    } catch (e) {
      reject(e);
    }
  });
}

export function stopRecording() {
  if (recognitionInstance) {
    recognitionInstance.stop();
    recognitionInstance = null;
  }
}

// ── Pronunciation Scoring ─────────────────────────────────────────
/**
 * Compare what was said to the target word and return a 0-100 score.
 * Uses normalized Levenshtein distance on simplified phonetic representation.
 */
export function scorePronunciation(targetWord, spokenTranscript) {
  if (!spokenTranscript || spokenTranscript.trim() === '') return 0;

  const normalize = (s) =>
    s.toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // remove accents
      .replace(/[^a-z\s]/g, '');        // keep only letters

  const target = normalize(targetWord);
  const spoken = normalize(spokenTranscript);

  // Check for exact match first
  if (spoken === target || spoken.includes(target) || target.includes(spoken)) {
    return 100;
  }

  // Levenshtein distance
  const dist = levenshtein(target, spoken);
  const maxLen = Math.max(target.length, spoken.length);
  const similarity = 1 - dist / maxLen;

  // Scale to 0-100, minimum 10 for any attempt
  return Math.max(10, Math.round(similarity * 100));
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }
  return dp[m][n];
}

/**
 * Returns feedback message based on score
 */
export function getScoreFeedback(score) {
  if (score >= 90) return { emoji: '🌟', message: 'Bravo ! Parfait !', color: '#4caf50' };
  if (score >= 70) return { emoji: '😊', message: 'Très bien !', color: '#8bc34a' };
  if (score >= 50) return { emoji: '🙂', message: 'Bien, continue !', color: '#ffeb3b' };
  if (score >= 30) return { emoji: '🤔', message: 'Réessaie !', color: '#ff9800' };
  return { emoji: '💪', message: 'Pas grave, on réessaie !', color: '#f44336' };
}

// ── Text-to-Speech ────────────────────────────────────────────────
export function isTTSSupported() {
  return 'speechSynthesis' in window;
}

/**
 * Read text aloud in French
 * @param {string} text
 * @param {Object} options - rate (0.5-2), pitch (0-2), volume (0-1)
 */
export function speak(text, { rate = 1, pitch = 1.1, volume = 1 } = {}) {
  return new Promise((resolve, reject) => {
    if (!isTTSSupported()) {
      reject(new Error('TTS non supporté'));
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang   = 'fr-FR';
    utterance.rate   = rate;
    utterance.pitch  = pitch;
    utterance.volume = volume;

    // Prefer a French female voice
    const voices = window.speechSynthesis.getVoices();
    const frVoice = voices.find(v => v.lang === 'fr-FR' && v.name.includes('Female'))
                 || voices.find(v => v.lang.startsWith('fr'));
    if (frVoice) utterance.voice = frVoice;

    utterance.onend   = () => resolve();
    utterance.onerror = (e) => reject(e);
    window.speechSynthesis.speak(utterance);
  });
}

export function speakSlow(text) {
  return speak(text, { rate: 0.6, pitch: 1.1 });
}

export function stopSpeaking() {
  if (isTTSSupported()) window.speechSynthesis.cancel();
}

// Ensure voices are loaded
if (isTTSSupported()) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
