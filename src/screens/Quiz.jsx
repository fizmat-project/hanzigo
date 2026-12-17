import { useMemo, useState, useEffect } from 'react';
import { WORDS, LESSON_BY_ID, LESSONS, WORD_BY_ID } from '../data/lessons.js';
import { buildQuiz, shuffle } from '../quiz.js';
import { Icon, Bar, Ring, TopBar, useStudyTime, useSay, Confetti, capFirst } from '../components/ui.jsx';
import { useStore, act, reviewWords, isUnlocked, dayKey } from '../store.js';
import { sfx, zhVoice } from '../audio.js';

function poolFor(state, mode, lessonId, wordIds) {
  if (mode === 'lesson') return { words: LESSON_BY_ID[lessonId].words, title: `${LESSON_BY_ID[lessonId].title} Quiz`, lessons: [lessonId] };
  if (mode === 'review') return { words: reviewWords(state, 10), title: 'Review Quiz' };
  if (mode === 'favorites') return { words: state.favorites.map((f) => WORD_BY_ID[f]).filter(Boolean), title: 'Favorites Quiz' };
  if (mode === 'words') return { words: wordIds.map((x) => WORD_BY_ID[x]).filter(Boolean), title: 'Mistakes Practice' };
  const learned = Object.keys(state.learned).map((x) => WORD_BY_ID[x]).filter(Boolean);
  if (learned.length >= 6) return { words: learned, title: 'Daily Quiz' };
  const open = LESSONS.filter((l) => isUnlocked(state, l)).slice(0, 2).flatMap((l) => l.words);
  return { words: [...new Set([...learned, ...open])], title: 'Daily Quiz' };
}

const TYPE_LABEL = { meaning: 'Multiple choice', reverse: 'Multiple choice', pinyin: 'Pinyin recognition', listen: 'Listening', match: 'Match the words', cloze: 'Complete the sentence' };

export function Quiz({ nav, mode = 'daily', lessonId, wordIds }) {
  const { state, update } = useStore();
  const say = useSay();
  useStudyTime();
  const fx = (k) => state.settings.effects && sfx(k);
  const [seed, setSeed] = useState(0);
  const { words, title, lessons } = useMemo(() => poolFor(state, mode, lessonId, wordIds), [seed]); // eslint-disable-line
  const questions = useMemo(() => buildQuiz(words, { n: mode === 'lesson' ? 7 : 8, lessonIds: lessons, audio: state.settings.audio && !!zhVoice() }), [seed]); // eslint-disable-line
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState([]);
  const [finished, setFinished] = useState(false);
  // match state
  const [mLeft, setMLeft] = useState(null);
  const [mDone, setMDone] = useState([]);
  const [mErr, setMErr] = useState(null);
  const [mMiss, setMMiss] = useState(0);

  const q = questions[qi];

  useEffect(() => { if (q?.type === 'listen' && state.settings.audio && zhVoice()) say(q.word.hanzi); /* eslint-disable-next-line */ }, [qi, seed]);

  const record = (ok, extra = {}) => {
    setResults((r) => [...r, { q, ok, ...extra }]);
    setChecked(true);
    fx(ok ? 'ok' : 'bad');
    const ids = q.type === 'match' ? q.pairs.map((p) => p.id) : q.word ? [q.word.id] : [];
    update((s) => ids.forEach((id) => act.answer(s, id, q.type === 'match' ? ok : ok)));
  };

  const submit = () => {
    const opt = q.options[sel];
    record(opt.ok, { picked: opt.label });
  };

  const tapMatch = (side, w) => {
    if (checked || mDone.includes(w.id)) return;
    if (side === 'L') { setMLeft(w); return; }
    if (!mLeft) return;
    if (mLeft.id === w.id) {
      const done = [...mDone, w.id];
      setMDone(done); setMLeft(null);
      if (state.settings.effects) sfx('ok');
      if (done.length === q.pairs.length) setTimeout(() => record(mMiss === 0, { misses: mMiss }), 250);
    } else {
      setMErr(w.id); setMMiss((m) => m + 1); setTimeout(() => setMErr(null), 400);
      if (state.settings.effects) sfx('bad');
    }
  };

  const next = () => {
    if (qi === questions.length - 1) {
      const correct = results.filter((r) => r.ok).length;
      const pct = Math.round((correct / questions.length) * 100);
      update((s) => {
        s.quizzes.push({ date: dayKey(), at: Date.now(), title, mode, score: correct, total: questions.length, pct });
        if (s.quizzes.length > 200) s.quizzes.splice(0, s.quizzes.length - 200);
        act.activity(s, 'quizzes');
      });
      setFinished(true);
      fx('done');
      return;
    }
    setQi(qi + 1); setSel(null); setChecked(false); setMLeft(null); setMDone([]); setMMiss(0);
  };

  const restart = () => { setSeed((x) => x + 1); setQi(0); setSel(null); setChecked(false); setResults([]); setFinished(false); setMLeft(null); setMDone([]); setMMiss(0); };

  if (finished) return <QuizResult nav={nav} results={results} total={questions.length} title={title} onRetry={restart} />;

  const last = results[results.length - 1];
  const answerText = q.type === 'match' ? '' : q.type === 'cloze' ? `${q.cloze.s.replace(/\s*___\s*/, q.cloze.a)} — ${q.cloze.p} ${q.cloze.e}` : (() => {
    const w = q.word; return `${w.hanzi} · ${w.pinyin} · ${w.english}`;
  })();

  return (
    <div className="screen">
      <div className="qhead">
        <button className="icon-btn" onClick={nav.back} aria-label="Quit quiz"><Icon name="close" /></button>
        <Bar value={((qi + (checked ? 1 : 0)) / questions.length) * 100} />
        <span className="qcount">{qi + 1}/{questions.length}</span>
      </div>
      <div key={`${seed}-${qi}`} style={{ animation: 'in .3s' }}>
        <div className="qtype" style={{ marginTop: 12 }}>{title} · {TYPE_LABEL[q.type]}</div>
        <div className="qprompt">{q.prompt}</div>

        {q.type === 'listen' && (
          <div style={{ textAlign: 'center', marginTop: 10 }}>
            <button className="play" onClick={() => say(q.word.hanzi)} aria-label="Play the word"><Icon name="sound" size={28} /></button>
            <button className="btn link sm" onClick={() => say(q.word.hanzi, true)}><Icon name="turtle" size={18} /> Play slowly</button>
          </div>
        )}
        {q.type === 'cloze' && (
          <div className="cloze zh">{q.cloze.s.split('___').map((part, k, arr) => <span key={k}>{part}{k < arr.length - 1 && <span className="blank">{checked ? q.cloze.a : sel != null ? q.options[sel].label : '\u00a0'}</span>}</span>)}</div>
        )}
        {q.type === 'cloze' && <div className="muted small" style={{ textAlign: 'center', marginTop: 8 }}>“{q.cloze.e}”</div>}

        {q.type === 'match' ? (
          <>
            <div className="muted small" style={{ marginTop: 6 }}>Tap a Chinese word, then its English meaning.</div>
            <div className="match">
              <div style={{ display: 'grid', gap: 10 }}>{q.left.map((w) => <button key={w.id} className={`zh ${mLeft?.id === w.id ? 'sel' : ''} ${mDone.includes(w.id) ? 'done' : ''}`} onClick={() => tapMatch('L', w)}>{w.hanzi}</button>)}</div>
              <div style={{ display: 'grid', gap: 10 }}>{q.right.map((w) => <button key={w.id} className={`${mDone.includes(w.id) ? 'done' : ''} ${mErr === w.id ? 'err' : ''}`} onClick={() => tapMatch('R', w)}>{w.english}</button>)}</div>
            </div>
          </>
        ) : (
          <div style={{ marginTop: 14 }}>
            {q.options.map((o, k) => {
              const cls = checked ? (o.ok ? 'right' : k === sel ? 'wrong' : '') : k === sel ? 'sel' : '';
              const isZh = q.type === 'reverse' || q.type === 'listen' || q.type === 'cloze';
              return (
                <button key={k} className={`opt ${cls}`} disabled={checked} onClick={() => setSel(k)} aria-pressed={k === sel}>
                  <span className="k">{'ABCD'[k]}</span>
                  <span className="grow"><span className={isZh ? 'zh' : ''}>{o.label}</span>{checked && q.type === 'reverse' && o.sub && <small> · {o.sub}</small>}</span>
                  {checked && o.ok && <Icon name="check" stroke={3} style={{ color: 'var(--ok)' }} />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!checked && q.type !== 'match' && (
        <div className="quiz-actions"><button className="btn" disabled={sel == null} onClick={submit}>Submit</button></div>
      )}
      {checked && (
        <div className={`feedback ${last.ok ? 'ok' : 'bad'}`}>
          <h3>{last.ok ? ['Correct!', 'Great job!', 'Nice work!', 'You got it!'][qi % 4] : q.type === 'match' ? 'All matched!' : 'Not quite'}</h3>
          <p>{q.type === 'match' ? (last.ok ? 'Perfect matching, no mistakes.' : `You made ${last.misses} ${last.misses === 1 ? 'mistake' : 'mistakes'}. Keep going!`) : last.ok ? answerText : `Correct answer: ${answerText}`}</p>
          <button className={`btn ${last.ok ? 'ok' : 'bad'}`} onClick={next}>{qi === questions.length - 1 ? 'See Results' : 'Continue'}</button>
        </div>
      )}
    </div>
  );
}

function QuizResult({ nav, results, total, title, onRetry }) {
  const [review, setReview] = useState(false);
  const correct = results.filter((r) => r.ok).length;
  const pct = Math.round((correct / total) * 100);
  const wrong = results.filter((r) => !r.ok);
  const msg = pct === 100 ? 'Perfect score!' : pct >= 80 ? 'Great progress!' : pct >= 50 ? "You're getting better!" : 'Keep going! Practice makes perfect.';
  const mistakeWords = [...new Set(wrong.flatMap((r) => (r.q.type === 'match' ? r.q.pairs.map((p) => p.id) : r.q.word ? [r.q.word.id] : [])))];

  if (review) {
    return (
      <div className="screen">
        <TopBar title="Review Mistakes" onBack={() => setReview(false)} />
        {wrong.length === 0 ? <div className="empty"><span className="zh-d">好</span>No mistakes to review. Well done!</div> : (
          <div className="card">
            {wrong.map((r, k) => (
              <div className="mistake" key={k}>
                <span className="chip" style={{ background: 'var(--bad-soft)', color: '#A23F3F' }}><Icon name="close" size={14} stroke={3} /></span>
                <div className="grow">
                  <b style={{ color: 'var(--navy)' }}>{r.q.prompt}</b>
                  {r.q.type === 'match' ? (
                    <div className="small">{r.q.pairs.map((p) => <div key={p.id}><span className="zh">{p.hanzi}</span> · {p.pinyin} — {p.english}</div>)}</div>
                  ) : r.q.type === 'cloze' ? (
                    <div className="small"><div>Your answer: <span className="zh">{r.picked}</span></div><div style={{ color: 'var(--ok)', fontWeight: 700 }}>Correct: <span className="zh">{r.q.cloze.s.replace(/\s*___\s*/, r.q.cloze.a)}</span></div><div className="muted">{r.q.cloze.p} · {r.q.cloze.e}</div></div>
                  ) : (
                    <div className="small"><div>Your answer: <span className="zh">{r.picked}</span></div><div style={{ color: 'var(--ok)', fontWeight: 700 }}>Correct: <span className="zh">{r.q.word.hanzi}</span> · {capFirst(r.q.word.pinyin)} — {r.q.word.english}</div></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {mistakeWords.length > 0 && <button className="btn gold" style={{ marginTop: 16 }} onClick={() => nav.replace('quiz', { mode: 'words', wordIds: mistakeWords })}>Practice These Words</button>}
        <button className="btn ghost" style={{ marginTop: 10 }} onClick={() => setReview(false)}>Back to Results</button>
      </div>
    );
  }

  return (
    <div className="screen" style={{ position: 'relative' }}>
      {pct >= 80 && <Confetti />}
      <div className="done-hero" style={{ paddingTop: 30 }}>
        <div className="result-ring"><Ring value={pct} size={170} stroke={14} track="#EEF1F8" color={pct >= 50 ? '#45A879' : '#E66B6B'}>{pct}%</Ring></div>
        <h1>{msg}</h1>
        <p>{title}</p>
      </div>
      <div className="stats" style={{ marginTop: 18 }}>
        <div className="stat"><b>{correct}/{total}</b><span>Final score</span></div>
        <div className="stat"><b style={{ color: 'var(--ok)' }}>{correct}</b><span>Correct</span></div>
        <div className="stat"><b style={{ color: 'var(--bad)' }}>{total - correct}</b><span>Incorrect</span></div>
      </div>
      <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
        <button className="btn ghost" disabled={!wrong.length} onClick={() => setReview(true)}><Icon name="search" /> Review Mistakes</button>
        <button className="btn" onClick={onRetry}><Icon name="refresh" /> Try Again</button>
        <button className="btn gold" onClick={() => nav.tab('home')}><Icon name="home" /> Return Home</button>
      </div>
    </div>
  );
}

export { shuffle, WORDS };
