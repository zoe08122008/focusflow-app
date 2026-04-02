import React, { createContext, useContext, useReducer, useEffect } from 'react';

/* ─── Initial State ─── */
const initialState = {
  // Onboarding
  onboardingComplete: false,
  childName: '',
  childAge: null,
  adhdType: null,    // 'inattentif' | 'hyperactif' | 'mixte' | null
  dysType:  null,    // 'dyslexie' | 'dysorthographie' | 'dyscalculie' | 'mixte' | null

  // Daily focus scores [{date:'YYYY-MM-DD', score:0-100, pomodoroCount, tasksCompleted, agitation, sleep}]
  focusHistory: [],

  // Today's session
  todayAgitation: 3,   // 1-5
  todaySleep: null,    // {quality:1-3, hours:1-3, restful:true|false}
  todayTasks: [],      // [{id, label, done, emoji}]
  pomodoroToday: 0,

  // Pronunciation scores [{wordId, word, score, attempts, lastDate}]
  pronunciationScores: [],

  // Streak
  currentStreak: 0,
  bestStreak: 0,

  // Checklist templates
  morningItems: [
    { id: 'm1', label: 'Me laver les mains', emoji: '🧼', done: false },
    { id: 'm2', label: 'Manger mon petit-déjeuner', emoji: '🥐', done: false },
    { id: 'm3', label: 'Brosser les dents', emoji: '🦷', done: false },
    { id: 'm4', label: 'M\'habiller', emoji: '👕', done: false },
    { id: 'm5', label: 'Mettre mon cartable', emoji: '🎒', done: false },
  ],
  eveningItems: [
    { id: 'e1', label: 'Faire mes devoirs', emoji: '📚', done: false },
    { id: 'e2', label: 'Ranger mes affaires', emoji: '🗂️', done: false },
    { id: 'e3', label: 'Brosser les dents', emoji: '🦷', done: false },
    { id: 'e4', label: 'Préparer cartable demain', emoji: '🎒', done: false },
    { id: 'e5', label: 'Lecture 10 minutes', emoji: '📖', done: false },
  ],

  // last checklist reset date
  lastChecklistDate: null,
};

/* ─── Action Types ─── */
export const ACTIONS = {
  COMPLETE_ONBOARDING: 'COMPLETE_ONBOARDING',
  ADD_FOCUS_SCORE: 'ADD_FOCUS_SCORE',
  SET_AGITATION: 'SET_AGITATION',
  SET_SLEEP: 'SET_SLEEP',
  INCREMENT_POMODORO: 'INCREMENT_POMODORO',
  TOGGLE_TASK: 'TOGGLE_TASK',
  ADD_TASK: 'ADD_TASK',
  UPDATE_PRONUNCIATION: 'UPDATE_PRONUNCIATION',
  TOGGLE_MORNING_ITEM: 'TOGGLE_MORNING_ITEM',
  TOGGLE_EVENING_ITEM: 'TOGGLE_EVENING_ITEM',
  RESET_CHECKLIST: 'RESET_CHECKLIST',
  LOAD_STATE: 'LOAD_STATE',
};

/* ─── Helpers ─── */
const today = () => new Date().toISOString().split('T')[0];

const computeFocusScore = (state) => {
  // Pomodoro contribution: each session ~ 12pts, max 60pts
  const pomodoroScore = Math.min(state.pomodoroToday * 12, 60);
  // Tasks: each task ~8pts, max 24pts
  const tasksDone = state.todayTasks.filter(t => t.done).length;
  const taskScore = Math.min(tasksDone * 8, 24);
  // Sleep: good sleep +10, ok +5, bad +0
  const sleepScore = state.todaySleep
    ? (state.todaySleep.quality === 3 ? 10 : state.todaySleep.quality === 2 ? 5 : 0)
    : 0;
  // Agitation (inverted: low agitation = high score, max 6pts)
  const agitationScore = Math.max(0, (6 - state.todayAgitation));
  return Math.min(100, Math.round(pomodoroScore + taskScore + sleepScore + agitationScore));
};

const computeStreak = (history) => {
  if (!history.length) return { currentStreak: 0, bestStreak: 0 };
  const sorted = [...history].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  let best = 0;
  let prev = null;
  for (const entry of sorted) {
    if (entry.score >= 30) {
      if (!prev) { streak = 1; }
      else {
        const d1 = new Date(entry.date);
        const d2 = new Date(prev);
        const diff = Math.round((d2 - d1) / 86400000);
        if (diff === 1) streak++;
        else break;
      }
      prev = entry.date;
      best = Math.max(best, streak);
    }
  }
  return { currentStreak: streak, bestStreak: Math.max(best, streak) };
};

/* ─── Reducer ─── */
function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.LOAD_STATE:
      return { ...initialState, ...action.payload };

    case ACTIONS.COMPLETE_ONBOARDING:
      return {
        ...state,
        onboardingComplete: true,
        childName: action.payload.childName,
        childAge:  action.payload.childAge,
        adhdType:  action.payload.adhdType,
        dysType:   action.payload.dysType,
      };

    case ACTIONS.SET_AGITATION:
      return { ...state, todayAgitation: action.payload };

    case ACTIONS.SET_SLEEP:
      return { ...state, todaySleep: action.payload };

    case ACTIONS.INCREMENT_POMODORO: {
      const newCount = state.pomodoroToday + 1;
      return { ...state, pomodoroToday: newCount };
    }

    case ACTIONS.TOGGLE_TASK: {
      const tasks = state.todayTasks.map(t =>
        t.id === action.payload ? { ...t, done: !t.done } : t
      );
      return { ...state, todayTasks: tasks };
    }

    case ACTIONS.ADD_TASK: {
      const newTask = { id: Date.now().toString(), label: action.payload, done: false, emoji: '📝' };
      return { ...state, todayTasks: [...state.todayTasks, newTask] };
    }

    case ACTIONS.ADD_FOCUS_SCORE: {
      const score = computeFocusScore(state);
      const entry = {
        date: today(),
        score,
        pomodoroCount: state.pomodoroToday,
        tasksCompleted: state.todayTasks.filter(t => t.done).length,
        agitation: state.todayAgitation,
        sleep: state.todaySleep,
      };
      const filtered = state.focusHistory.filter(h => h.date !== today());
      const newHistory = [...filtered, entry];
      const { currentStreak, bestStreak } = computeStreak(newHistory);
      return { ...state, focusHistory: newHistory, currentStreak, bestStreak };
    }

    case ACTIONS.UPDATE_PRONUNCIATION: {
      const { wordId, word, score } = action.payload;
      const existing = state.pronunciationScores.find(p => p.wordId === wordId);
      let updated;
      if (existing) {
        updated = state.pronunciationScores.map(p =>
          p.wordId === wordId
            ? { ...p, score: Math.round((p.score + score) / 2), attempts: p.attempts + 1, lastDate: today() }
            : p
        );
      } else {
        updated = [...state.pronunciationScores, { wordId, word, score, attempts: 1, lastDate: today() }];
      }
      return { ...state, pronunciationScores: updated };
    }

    case ACTIONS.TOGGLE_MORNING_ITEM:
      return {
        ...state,
        morningItems: state.morningItems.map(i =>
          i.id === action.payload ? { ...i, done: !i.done } : i
        ),
      };

    case ACTIONS.TOGGLE_EVENING_ITEM:
      return {
        ...state,
        eveningItems: state.eveningItems.map(i =>
          i.id === action.payload ? { ...i, done: !i.done } : i
        ),
      };

    case ACTIONS.RESET_CHECKLIST:
      return {
        ...state,
        morningItems: state.morningItems.map(i => ({ ...i, done: false })),
        eveningItems: state.eveningItems.map(i => ({ ...i, done: false })),
        lastChecklistDate: today(),
      };

    default:
      return state;
  }
}

/* ─── Context ─── */
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load persisted state
  useEffect(() => {
    try {
      const saved = localStorage.getItem('focusflow_state');
      if (saved) {
        dispatch({ type: ACTIONS.LOAD_STATE, payload: JSON.parse(saved) });
      }
    } catch {}
  }, []);

  // Persist state on every change
  useEffect(() => {
    try {
      localStorage.setItem('focusflow_state', JSON.stringify(state));
    } catch {}
  }, [state]);

  // Auto-reset checklist at new day
  useEffect(() => {
    if (state.lastChecklistDate && state.lastChecklistDate !== today()) {
      dispatch({ type: ACTIONS.RESET_CHECKLIST });
    }
  }, [state.lastChecklistDate]);

  // Computed values
  const focusScore = computeFocusScore(state);

  const todayHistory = state.focusHistory.find(h => h.date === today());

  const last7Days = (() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const entry = state.focusHistory.find(h => h.date === dateStr);
      days.push({
        date: dateStr,
        day: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'][d.getDay()],
        score: entry ? entry.score : 0,
        exists: !!entry,
      });
    }
    return days;
  })();

  const bestDay = last7Days.reduce((best, d) => d.score > best.score ? d : best, { score: 0, day: '-' });

  return (
    <AppContext.Provider value={{ state, dispatch, focusScore, todayHistory, last7Days, bestDay }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
