import React, { createContext, useContext, useReducer, useEffect, useMemo, useState } from 'react';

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

const ACCOUNTS_KEY = 'focusflow_accounts_v1';
const ACTIVE_ACCOUNT_KEY = 'focusflow_active_account_v1';
const accountStateKey = (accountId) => `focusflow_state_${accountId}`;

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
  const [accounts, setAccounts] = useState([]);
  const [activeAccountId, setActiveAccountId] = useState(null);
  const [ready, setReady] = useState(false);

  const loadAccountState = (accountId) => {
    try {
      const raw = localStorage.getItem(accountStateKey(accountId));
      if (raw) return JSON.parse(raw);
    } catch {}
    return initialState;
  };

  const persistAccounts = (nextAccounts) => {
    setAccounts(nextAccounts);
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(nextAccounts));
    } catch {}
  };

  const createAccount = (label) => {
    const now = new Date().toISOString();
    const account = {
      id: `acc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: (label || '').trim() || `Profil ${accounts.length + 1}`,
      createdAt: now,
      lastUsedAt: now,
    };

    const nextAccounts = [...accounts, account];
    persistAccounts(nextAccounts);
    setActiveAccountId(account.id);
    try {
      localStorage.setItem(ACTIVE_ACCOUNT_KEY, account.id);
      localStorage.setItem(accountStateKey(account.id), JSON.stringify(initialState));
    } catch {}
    dispatch({ type: ACTIONS.LOAD_STATE, payload: initialState });
    return account;
  };

  const switchAccount = (accountId) => {
    if (!accountId) {
      setActiveAccountId(null);
      try {
        localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
      } catch {}
      dispatch({ type: ACTIONS.LOAD_STATE, payload: initialState });
      return;
    }

    const now = new Date().toISOString();
    const nextAccounts = accounts.map((a) =>
      a.id === accountId ? { ...a, lastUsedAt: now } : a
    );
    persistAccounts(nextAccounts);
    setActiveAccountId(accountId);
    try {
      localStorage.setItem(ACTIVE_ACCOUNT_KEY, accountId);
    } catch {}
    dispatch({ type: ACTIONS.LOAD_STATE, payload: loadAccountState(accountId) });
  };

  const deleteAccount = (accountId) => {
    const nextAccounts = accounts.filter((a) => a.id !== accountId);
    persistAccounts(nextAccounts);
    try {
      localStorage.removeItem(accountStateKey(accountId));
    } catch {}

    if (accountId === activeAccountId) {
      if (nextAccounts.length) {
        switchAccount(nextAccounts[0].id);
      } else {
        switchAccount(null);
      }
    }
  };

  // Load accounts and active account at startup
  useEffect(() => {
    try {
      const savedAccounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
      const safeAccounts = Array.isArray(savedAccounts) ? savedAccounts : [];
      setAccounts(safeAccounts);

      const savedActiveId = localStorage.getItem(ACTIVE_ACCOUNT_KEY);
      const hasActive = safeAccounts.some((a) => a.id === savedActiveId);

      if (hasActive) {
        setActiveAccountId(savedActiveId);
        dispatch({ type: ACTIONS.LOAD_STATE, payload: loadAccountState(savedActiveId) });
      }
    } catch {}
    setReady(true);
  }, []);

  // Persist active account state on every change
  useEffect(() => {
    if (!ready || !activeAccountId) return;
    try {
      localStorage.setItem(accountStateKey(activeAccountId), JSON.stringify(state));
    } catch {}
  }, [state, activeAccountId, ready]);

  // Keep account display name aligned with onboarding child name
  useEffect(() => {
    if (!activeAccountId || !state.onboardingComplete || !state.childName?.trim()) return;
    const childName = state.childName.trim();
    const current = accounts.find((a) => a.id === activeAccountId);
    if (!current || current.name === childName) return;

    const nextAccounts = accounts.map((a) =>
      a.id === activeAccountId ? { ...a, name: childName, lastUsedAt: new Date().toISOString() } : a
    );
    persistAccounts(nextAccounts);
  }, [accounts, activeAccountId, state.childName, state.onboardingComplete]);

  // Auto-reset checklist at new day
  useEffect(() => {
    if (!activeAccountId) return;
    if (state.lastChecklistDate && state.lastChecklistDate !== today()) {
      dispatch({ type: ACTIONS.RESET_CHECKLIST });
    }
  }, [activeAccountId, state.lastChecklistDate]);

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

  const contextValue = useMemo(
    () => ({
      state,
      dispatch,
      focusScore,
      todayHistory,
      last7Days,
      bestDay,
      accounts,
      activeAccountId,
      ready,
      createAccount,
      switchAccount,
      deleteAccount,
    }),
    [
      state,
      focusScore,
      todayHistory,
      last7Days,
      bestDay,
      accounts,
      activeAccountId,
      ready,
    ]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
