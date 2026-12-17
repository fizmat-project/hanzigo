import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { LESSONS, WORDS, WORD_BY_ID } from './data/lessons.js';

const KEY = 'hanzigo.v1';

export const dayKey = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const parseDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

export const freshState = () => ({
  v: 1,
  onboarded: false,
  name: '',
  level: 'Complete Beginner',
  dailyGoal: 10,
  goal: 'Everyday Conversation',
  avatar: 0,
  createdAt: dayKey(),
  settings: { audio: true, effects: true, slow: false, autoplay: false, reminders: true, reminderTime: '19:00' },
  lessons: {},
  lastLesson: null,
  learned: {},
  favorites: [],
  wordStats: {},
  quizzes: [],
  activity: {},
  chars: {},
  pron: 0,
  achievements: {},
  longestStreak: 0,
  updatedAt: 0,
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch (e) { /* storage unavailable */ }
  return freshState();
}

export function migrate(s) {
  const f = freshState();
  return { ...f, ...s, settings: { ...f.settings, ...(s.settings || {}) } };
}

// ---------- derived helpers ----------
export function streakInfo(s) {
  const active = (k) => (s.activity[k]?.sec || 0) > 0 || (s.activity[k]?.words || 0) > 0 || (s.activity[k]?.quizzes || 0) > 0;
  let d = new Date();
  if (!active(dayKey(d))) d = addDays(d, -1);
  let n = 0;
  while (active(dayKey(d))) { n++; d = addDays(d, -1); }
  return { current: n, longest: Math.max(n, s.longestStreak || 0), today: active(dayKey()) };
}

export const todayMinutes = (s) => Math.floor((s.activity[dayKey()]?.sec || 0) / 60);
export const totalMinutes = (s) => Math.floor(Object.values(s.activity).reduce((a, d) => a + (d.sec || 0), 0) / 60);
export const learnedCount = (s) => Object.keys(s.learned).length;
export const completedLessons = (s) => LESSONS.filter((l) => s.lessons[l.id]?.done).length;
export const quizAverage = (s) => (s.quizzes.length ? Math.round(s.quizzes.reduce((a, q) => a + q.pct, 0) / s.quizzes.length) : 0);

export function isUnlocked(s, lesson) {
  if (lesson.index === 0 || s.lessons[lesson.id]?.done || s.lessons[lesson.id]?.started) return true;
  if (s.level === 'Elementary' && lesson.categoryId === 'basics') return true;
  return !!s.lessons[LESSONS[lesson.index - 1].id]?.done;
}

export function nextLesson(s) {
  if (s.lastLesson && !s.lessons[s.lastLesson]?.done) return LESSONS.find((l) => l.id === s.lastLesson);
  return LESSONS.find((l) => !s.lessons[l.id]?.done && isUnlocked(s, l)) || LESSONS[LESSONS.length - 1];
}

// Words to review: learned words, weakest first (wrong answers weigh most, then time since last seen).
export function reviewWords(s, n = 10) {
  const now = Date.now();
  const pool = Object.keys(s.learned).map((id) => WORD_BY_ID[id]).filter(Boolean);
  const score = (w) => {
    const st = s.wordStats[w.id] || { c: 0, w: 0, last: 0 };
    const days = st.last ? (now - st.last) / 864e5 : 7;
    return st.w * 3 - st.c + Math.min(days, 14) * 0.5;
  };
  return pool.sort((a, b) => score(b) - score(a)).slice(0, n);
}
export const weakWords = (s) => Object.entries(s.wordStats).filter(([id, st]) => st.w > st.c && WORD_BY_ID[id]).map(([id]) => WORD_BY_ID[id]);

export const dailyWord = () => {
  const d = new Date();
  const n = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5);
  const pool = WORDS.filter((w) => w.hanzi.length <= 3 && !/[()]/.test(w.english));
  return pool[(n * 37) % pool.length];
};

// ---------- achievements ----------
export const ACHIEVEMENTS = [
  { id: 'first-steps', title: 'First Steps', desc: 'Complete your first lesson', icon: '一', need: 1, val: (s) => completedLessons(s) },
  { id: 'vocab-starter', title: 'Vocabulary Starter', desc: 'Learn 25 words', icon: '字', need: 25, val: (s) => learnedCount(s) },
  { id: 'quiz-master', title: 'Quiz Master', desc: 'Score 100% on a quiz', icon: '百', need: 1, val: (s) => (s.quizzes.some((q) => q.pct === 100) ? 1 : 0) },
  { id: 'week-strong', title: 'One Week Strong', desc: 'Study for 7 consecutive days', icon: '七', need: 7, val: (s) => streakInfo(s).longest },
  { id: 'char-explorer', title: 'Character Explorer', desc: 'Learn 20 Chinese characters', icon: '笔', need: 20, val: (s) => Object.keys(s.chars).length },
  { id: 'word-collector', title: 'Word Collector', desc: 'Learn 100 words', icon: '书', need: 100, val: (s) => learnedCount(s) },
  { id: 'basics-done', title: 'Solid Basics', desc: 'Finish every Basics lesson', icon: '基', need: 5, val: (s) => LESSONS.filter((l) => l.categoryId === 'basics' && s.lessons[l.id]?.done).length },
  { id: 'tone-tuner', title: 'Tone Tuner', desc: 'Do 10 pronunciation practices', icon: '声', need: 10, val: (s) => s.pron },
];

function checkAchievements(s) {
  const unlocked = [];
  for (const a of ACHIEVEMENTS) {
    if (!s.achievements[a.id] && a.val(s) >= a.need) { s.achievements[a.id] = dayKey(); unlocked.push(a); }
  }
  const st = streakInfo(s);
  if (st.current > (s.longestStreak || 0)) s.longestStreak = st.current;
  return unlocked;
}

// ---------- persistence: localStorage, plus a private per-user copy when the host offers one ----------
let remote = null; // { save(state) }
async function connectRemote(getState, replaceState) {
  try {
    const c = window.claude;
    if (!c?.use) return;
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    const ref = db.doc(`data/users/${id}/state/main`);
    const snap = await ref.get();
    if (snap.exists) {
      const data = snap.data();
      const remoteState = data?.json ? JSON.parse(data.json) : null;
      if (remoteState && (remoteState.updatedAt || 0) > (getState().updatedAt || 0)) replaceState(migrate(remoteState));
    }
    let timer = null; let last = '';
    remote = {
      save(state) {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const json = JSON.stringify(state);
          if (json === last) return;
          last = json;
          ref.set({ json, updatedAt: state.updatedAt }).catch(() => {});
        }, 1500);
      },
    };
  } catch (e) { remote = null; }
}

const Ctx = createContext(null);

export function useStoreProvider() {
  const [state, setState] = useState(load);
  const [toasts, setToasts] = useState([]);
  const ref = useRef(state);
  ref.current = state;

  const toast = useCallback((t) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((x) => [...x, { id, ...t }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), t.ms || 3200);
  }, []);

  const update = useCallback((fn) => {
    const next = structuredClone(ref.current);
    fn(next);
    next.updatedAt = Date.now();
    const unlocked = checkAchievements(next);
    ref.current = next;
    setState(next);
    unlocked.forEach((a) => toast({ kind: 'badge', title: 'Achievement unlocked!', text: a.title, icon: a.icon, ms: 4200 }));
  }, [toast]);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    remote?.save(state);
  }, [state]);

  useEffect(() => {
    connectRemote(() => ref.current, (s) => { ref.current = s; setState(s); });
  }, []);

  const replace = useCallback((s) => { const m = migrate(s); m.updatedAt = Date.now(); ref.current = m; setState(m); }, []);

  return { state, update, replace, toast, toasts };
}

export const StoreContext = Ctx;
export const useStore = () => useContext(Ctx);

// ---------- actions (mutate a draft) ----------
export const act = {
  activity(s, field, n = 1) {
    const k = dayKey();
    const a = (s.activity[k] = s.activity[k] || { sec: 0, words: 0, quizzes: 0, lessons: 0 });
    a[field] = (a[field] || 0) + n;
  },
  learn(s, wordId) {
    if (s.learned[wordId]) return;
    s.learned[wordId] = dayKey();
    act.activity(s, 'words');
  },
  unlearn(s, wordId) { delete s.learned[wordId]; },
  toggleFav(s, id) {
    const i = s.favorites.indexOf(id);
    if (i >= 0) s.favorites.splice(i, 1); else s.favorites.unshift(id);
  },
  answer(s, wordId, ok) {
    if (!wordId) return;
    const st = (s.wordStats[wordId] = s.wordStats[wordId] || { c: 0, w: 0, last: 0 });
    if (ok) st.c++; else st.w++;
    st.last = Date.now();
  },
};

export function encodeBackup(s) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(s))));
}
export function decodeBackup(code) {
  const s = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
  if (!s || typeof s !== 'object' || !('lessons' in s)) throw new Error('bad');
  return migrate(s);
}
