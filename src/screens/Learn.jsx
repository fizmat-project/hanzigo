import { useEffect, useState } from 'react';
import { CATEGORIES, LESSON_BY_ID } from '../data/lessons.js';
import { Icon, Bar, PlayButton, FavButton, TopBar, useStudyTime, useSay, Confetti, capFirst } from '../components/ui.jsx';
import { useStore, act, isUnlocked, nextLesson } from '../store.js';
import { sfx } from '../audio.js';

export function Learn({ nav, cat: initialCat }) {
  const { state, toast } = useStore();
  const [cat, setCat] = useState(initialCat || nextLesson(state).categoryId);
  const c = CATEGORIES.find((x) => x.id === cat);
  const done = c.lessons.filter((l) => state.lessons[l.id]?.done).length;
  const current = nextLesson(state);

  return (
    <div className="screen with-nav">
      <TopBar title="Learn" right={<button className="icon-btn" onClick={() => nav.push('favorites')} aria-label="Favorites"><Icon name="heart" /></button>} />
      <div className="cat-tabs" role="tablist">
        {CATEGORIES.map((x) => <button key={x.id} role="tab" aria-selected={x.id === cat} className={x.id === cat ? 'on' : ''} onClick={() => { setCat(x.id); nav.setParam?.({ cat: x.id }); }}>{x.title}</button>)}
      </div>
      <div className="cat-head" style={{ background: c.color, color: c.id === 'talk' ? 'var(--navy)' : '#fff' }}>
        <span className="glyph zh-d">{c.icon}</span>
        <h2>{c.title}</h2>
        <p>{c.blurb} · {c.lessons.length} lessons</p>
        <Bar value={(done / c.lessons.length) * 100} />
        <div className="small" style={{ marginTop: 8, opacity: .85 }}>{done} of {c.lessons.length} completed</div>
      </div>
      {c.lessons.map((l) => {
        const ls = state.lessons[l.id];
        const unlocked = isUnlocked(state, l);
        const learned = l.words.filter((w) => state.learned[w.id]).length;
        const cls = ls?.done ? 'done' : !unlocked ? 'locked' : l.id === current.id ? 'current' : '';
        const pct = ls?.done ? 100 : Math.round(((ls?.card || 0) / l.words.length) * 100);
        return (
          <button key={l.id} className={`lesson ${cls}`} onClick={() => (unlocked ? nav.push('lesson', { id: l.id }) : toast({ title: 'Lesson locked', text: `Finish Lesson ${l.number - 1} to unlock "${l.title}".` }))}>
            <span className="num">{ls?.done ? <Icon name="check" stroke={3} /> : !unlocked ? <Icon name="lock" size={20} /> : l.number}</span>
            <span className="grow">
              <b>Lesson {l.number} — {l.title}</b>
              <span className="meta"><span>{l.words.length} words</span><span>~{l.minutes} min</span><span>{ls?.done ? 'Completed' : !unlocked ? 'Locked' : ls?.started ? 'In progress' : 'Not started'}</span></span>
              {unlocked && <span style={{ display: 'block', marginTop: 8 }}><Bar className={`thin ${ls?.done ? 'ok' : ''}`} value={ls?.done ? 100 : Math.max(pct, (learned / l.words.length) * 100)} /></span>}
            </span>
            <Icon name="right" size={18} style={{ color: 'var(--muted)' }} />
          </button>
        );
      })}
    </div>
  );
}

export function Lesson({ nav, id }) {
  const lesson = LESSON_BY_ID[id];
  const { state, update } = useStore();
  const say = useSay();
  useStudyTime();
  const saved = state.lessons[id]?.card || 0;
  const [i, setI] = useState(state.lessons[id]?.done ? 0 : Math.min(saved, lesson.words.length - 1));
  const [intro, setIntro] = useState(!state.lessons[id]?.started);
  const w = lesson.words[i];
  const learned = !!state.learned[w.id];

  useEffect(() => {
    update((s) => {
      s.lastLesson = id;
      const l = (s.lessons[id] = s.lessons[id] || {});
      l.started = true;
      if (!l.done) l.card = Math.max(l.card || 0, i);
    });
    if (!intro && state.settings.autoplay) say(w.hanzi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, intro]);

  useEffect(() => {
    const k = (e) => { if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft' && i > 0) setI(i - 1); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const next = () => {
    if (i < lesson.words.length - 1) { setI(i + 1); return; }
    const newWords = lesson.words.filter((x) => !state.learned[x.id]).length;
    const already = state.lessons[id]?.done;
    update((s) => {
      lesson.words.forEach((x) => act.learn(s, x.id));
      const l = s.lessons[id];
      if (!l.done) { l.done = true; l.completedAt = Date.now(); act.activity(s, 'lessons'); }
      l.card = lesson.words.length;
    });
    nav.replace('lessonDone', { id, newWords, already });
  };

  if (intro) {
    return (
      <div className="screen">
        <TopBar title={`Lesson ${lesson.number}`} onBack={nav.back} backIcon="close" />
        <div className="done-hero" style={{ paddingTop: 10 }}>
          <div className="seal">{lesson.words[0].hanzi.charAt(0)}</div>
          <h1>{lesson.title}</h1>
          <p>{lesson.words.length} words · about {lesson.minutes} minutes</p>
        </div>
        <div className="note" style={{ marginTop: 18 }}><Icon name="bulb" /><span>{lesson.tip}</span></div>
        <div className="card" style={{ marginTop: 14 }}>
          <b style={{ color: 'var(--navy)' }}>In this lesson</b>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>{lesson.words.map((x) => <span key={x.id} className="chip zh" style={{ fontSize: 15 }}>{x.hanzi}</span>)}</div>
        </div>
        <div className="muted small" style={{ marginTop: 14 }}>Tap the speaker to hear each word. Mark words as learned when you know them, or save tricky ones to Favorites.</div>
        <button className="btn gold" style={{ marginTop: 20 }} onClick={() => setIntro(false)}>Start Lesson</button>
      </div>
    );
  }

  return (
    <div className="screen">
      <TopBar title={lesson.title} onBack={nav.back} backIcon="close" right={<span className="chip">{i + 1} / {lesson.words.length}</span>} />
      <Bar value={((i + 1) / lesson.words.length) * 100} className="thin" />
      <div key={w.id} className="vcard" style={{ marginTop: 16 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className={`chip ${learned ? 'ok' : ''}`}>{learned ? <><Icon name="check" size={14} stroke={3} /> Learned</> : 'New word'}</span>
          <FavButton id={w.id} />
        </div>
        <div className={`hz ${w.hanzi.length > 3 ? 'long' : ''}`}>{w.hanzi}</div>
        <div className="py">{capFirst(w.pinyin)}</div>
        <div className="en">{w.english}</div>
        <PlayButton text={w.hanzi} />
        <div className="muted small">Listen</div>
        <div className="example">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <div className="grow">
              <div className="small muted" style={{ fontWeight: 700, marginBottom: 4 }}>Example</div>
              <div className="zh">{w.ex}</div>
              <div className="p">{w.exPinyin}</div>
              <div className="t">{w.exEnglish}</div>
            </div>
            <PlayButton text={w.ex} size="sm" className="navy" label="Listen to example" />
          </div>
        </div>
        {w.note && <div className="note"><Icon name="bulb" size={18} /><span>{w.note}</span></div>}
      </div>
      <div className="dots">{lesson.words.map((x, j) => <i key={x.id} className={`${j === i ? 'on' : ''} ${state.learned[x.id] && j !== i ? 'l' : ''}`} />)}</div>
      <button className={`btn ${learned ? 'ghost' : 'ok'}`} style={{ marginBottom: 10 }} onClick={() => { update((s) => (learned ? act.unlearn(s, w.id) : act.learn(s, w.id))); if (!learned && state.settings.effects) sfx('ok'); }}>
        <Icon name="check" stroke={3} /> {learned ? 'Learned · tap to undo' : 'Mark as Learned'}
      </button>
      <div className="vnav">
        <button className="icon-btn" disabled={i === 0} style={{ opacity: i === 0 ? 0.4 : 1 }} onClick={() => setI(i - 1)} aria-label="Previous word"><Icon name="left" /></button>
        <button className="btn" onClick={next}>{i === lesson.words.length - 1 ? 'Finish Lesson' : 'Next'}</button>
        <button className="icon-btn" onClick={next} aria-label="Next word"><Icon name="right" /></button>
      </div>
    </div>
  );
}

export function LessonDone({ nav, id, newWords, already }) {
  const lesson = LESSON_BY_ID[id];
  const { state } = useStore();
  useEffect(() => { if (state.settings.effects) sfx('done'); /* eslint-disable-next-line */ }, []);
  const nextL = nextLesson(state);
  return (
    <div className="screen" style={{ position: 'relative' }}>
      <Confetti />
      <div className="done-hero" style={{ paddingTop: 50 }}>
        <div className="seal">棒</div>
        <h1>Lesson Completed!</h1>
        <p>Lesson {lesson.number} — {lesson.title}</p>
      </div>
      <div className="grid2" style={{ marginTop: 18 }}>
        <div className="stat"><b>{lesson.words.length}</b><span>Words learned in this lesson</span></div>
        <div className="stat"><b>{already ? 0 : newWords}</b><span>New words added today</span></div>
      </div>
      <p className="muted" style={{ textAlign: 'center' }}>Great progress! Check what stuck with a quick quiz.</p>
      <button className="btn gold" onClick={() => nav.replace('quiz', { mode: 'lesson', lessonId: id })}>Take a Quiz</button>
      {nextL.id !== id && !state.lessons[nextL.id]?.done && (
        <button className="btn ghost" style={{ marginTop: 10 }} onClick={() => nav.replace('lesson', { id: nextL.id })}>Next: {nextL.title}</button>
      )}
      <button className="btn link" style={{ marginTop: 4 }} onClick={() => nav.tab('home')}>Back to Home</button>
    </div>
  );
}
