import { useEffect, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import STROKES from '../data/strokes.json';
import { WRITING_CHARS } from '../data/lessons.js';
import { Icon, TopBar, FavButton, useStudyTime, useSay, capFirst } from '../components/ui.jsx';
import { useStore, dayKey } from '../store.js';
import { sfx } from '../audio.js';

export function Writing({ nav }) {
  const { state, update } = useStore();
  const say = useSay();
  useStudyTime();
  const firstNew = WRITING_CHARS.findIndex((x) => !state.chars[x.c]);
  const [idx, setIdx] = useState(firstNew < 0 ? 0 : firstNew);
  const [mode, setMode] = useState('watch'); // watch | trace | memory
  const [msg, setMsg] = useState({ t: '', k: 'info' });
  const [strokeInfo, setStrokeInfo] = useState('');
  const box = useRef(null);
  const target = useRef(null);
  const writer = useRef(null);
  const stripRef = useRef(null);
  const ch = WRITING_CHARS[idx];
  const total = STROKES[ch.c].strokes.length;
  const effects = state.settings.effects;

  const startQuiz = (w, m) => {
    setMsg({ t: m === 'trace' ? 'Trace each stroke in order' : 'Write it from memory', k: 'info' });
    setStrokeInfo(`Stroke 1 of ${total}`);
    if (m === 'memory') w.hideOutline(); else w.showOutline();
    w.quiz({
      leniency: 1.2,
      showHintAfterMisses: m === 'memory' ? 2 : 1,
      highlightOnComplete: true,
      onMistake: () => { setMsg({ t: 'Try again!', k: 'bad' }); if (effects) sfx('bad'); },
      onCorrectStroke: (d) => { setMsg({ t: 'Good job!', k: 'ok' }); setStrokeInfo(`Stroke ${Math.min(d.strokeNum + 2, total)} of ${total}`); },
      onComplete: (d) => {
        setMsg({ t: 'Character completed!', k: 'ok' });
        setStrokeInfo(d.totalMistakes ? `${d.totalMistakes} ${d.totalMistakes === 1 ? 'slip' : 'slips'} along the way` : 'No mistakes. Perfect!');
        if (effects) sfx('done');
        update((s) => {
          if (!s.chars[ch.c]) s.chars[ch.c] = dayKey();
          const k = dayKey(); s.activity[k] = s.activity[k] || { sec: 0, words: 0, quizzes: 0, lessons: 0 };
          s.activity[k].chars = (s.activity[k].chars || 0) + 1;
        });
      },
    });
  };

  useEffect(() => {
    const size = Math.round(box.current.clientWidth);
    target.current.innerHTML = '';
    const w = HanziWriter.create(target.current, ch.c, {
      width: size, height: size, padding: Math.round(size * 0.08),
      charDataLoader: (c, onLoad) => onLoad(STROKES[c]),
      strokeColor: '#17243A', radicalColor: '#304B70', outlineColor: '#E3E7F0', highlightColor: '#E9B949',
      drawingColor: '#304B70', drawingWidth: 22, strokeAnimationSpeed: 1, delayBetweenStrokes: 220,
      showCharacter: mode === 'watch', showOutline: true,
    });
    writer.current = w;
    if (mode === 'watch') { setMsg({ t: 'Watch the stroke order', k: 'info' }); setStrokeInfo(`${total} ${total === 1 ? 'stroke' : 'strokes'}`); w.animateCharacter(); }
    else startQuiz(w, mode);
    const el = stripRef.current?.children[idx];
    el?.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    return () => { try { w.cancelQuiz(); } catch (e) { /* ignore */ } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, mode]);

  const replay = () => {
    const w = writer.current; if (!w) return;
    if (mode === 'watch') { w.showCharacter(); w.animateCharacter(); }
    else { w.cancelQuiz(); setMode('watch'); }
  };
  const clear = () => { const w = writer.current; if (!w) return; if (mode === 'watch') { w.hideCharacter(); setMsg({ t: 'Cleared. Tap Replay to watch again', k: 'info' }); } else { w.cancelQuiz(); startQuiz(w, mode); } };
  const next = () => { setIdx((idx + 1) % WRITING_CHARS.length); setMode('watch'); };

  return (
    <div className="screen with-nav">
      <TopBar title="Character Writing" onBack={nav.back} right={<span className="chip ok">{Object.keys(state.chars).length}/{WRITING_CHARS.length}</span>} />
      <div className="char-strip" ref={stripRef}>
        {WRITING_CHARS.map((x, k) => <button key={x.c} className={`${k === idx ? 'on' : ''} ${state.chars[x.c] ? 'learned' : ''}`} onClick={() => { setIdx(k); setMode('watch'); }} aria-label={`${x.c}, ${x.m}`}>{x.c}</button>)}
      </div>
      <div className="seg" style={{ marginTop: 4 }}>
        {[['watch', 'Watch'], ['trace', 'Trace'], ['memory', 'From memory']].map(([k, l]) => <button key={k} className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>{l}</button>)}
      </div>
      <div className="write-wrap">
        <div className="write-box" ref={box}>
          <svg className="grid" viewBox="0 0 100 100" preserveAspectRatio="none">
            <rect x="1" y="1" width="98" height="98" fill="none" stroke="#F0D9A0" strokeWidth=".6" />
            <line x1="0" y1="0" x2="100" y2="100" stroke="#F3E6C3" strokeWidth=".4" strokeDasharray="2 2" />
            <line x1="100" y1="0" x2="0" y2="100" stroke="#F3E6C3" strokeWidth=".4" strokeDasharray="2 2" />
            <line x1="50" y1="0" x2="50" y2="100" stroke="#F0D9A0" strokeWidth=".4" strokeDasharray="2 2" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="#F0D9A0" strokeWidth=".4" strokeDasharray="2 2" />
          </svg>
          <div className="target" ref={target} />
        </div>
      </div>
      <div className={`msg ${msg.k}`} aria-live="polite">{msg.t}</div>
      <div className="small muted" style={{ textAlign: 'center' }}>{strokeInfo}</div>
      <div className="card row" style={{ marginTop: 12 }}>
        <div className="grow">
          <div><b style={{ color: 'var(--navy)' }}>Pinyin:</b> <span style={{ color: 'var(--blue)', fontWeight: 700 }}>{capFirst(ch.p)}</span></div>
          <div><b style={{ color: 'var(--navy)' }}>Meaning:</b> {ch.m}</div>
        </div>
        <button className="play sm" onClick={() => say(ch.c)} aria-label={`Listen to ${ch.c}`}><Icon name="sound" size={20} /></button>
        <FavButton id={`char:${ch.c}`} />
      </div>
      <div className="grid3" style={{ marginTop: 12 }}>
        <button className="btn ghost sm" style={{ width: '100%' }} onClick={clear}><Icon name="trash" size={18} /> Clear</button>
        <button className="btn ghost sm" style={{ width: '100%' }} onClick={replay}><Icon name="refresh" size={18} /> Replay</button>
        <button className="btn sm" style={{ width: '100%' }} onClick={next}>Next <Icon name="right" size={18} /></button>
      </div>
      {mode === 'watch' && <button className="btn gold" style={{ marginTop: 12 }} onClick={() => setMode('trace')}><Icon name="pen" /> Now trace it yourself</button>}
    </div>
  );
}
