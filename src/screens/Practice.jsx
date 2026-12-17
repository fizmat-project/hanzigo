import { useEffect, useRef, useState } from 'react';
import { WORDS, WORD_BY_ID, TONES, TONE_EXAMPLES, LESSONS, WRITING_CHARS } from '../data/lessons.js';

const favItem = (id) => { if (WORD_BY_ID[id]) return WORD_BY_ID[id]; const c = id.startsWith('char:') && WRITING_CHARS.find((x) => x.c === id.slice(5)); return c ? { id, hanzi: c.c, pinyin: c.p, english: `${c.m} (character)` } : null; };
import { Icon, TopBar, PlayButton, FavButton, useStudyTime, useSay, capFirst } from '../components/ui.jsx';
import { useStore, act, learnedCount, reviewWords, weakWords, isUnlocked } from '../store.js';
import { shuffle } from '../quiz.js';
import { sfx } from '../audio.js';

export function Practice({ nav }) {
  const { state } = useStore();
  const lc = learnedCount(state);
  const weak = weakWords(state).length;
  const tiles = [
    { t: 'Pronunciation', s: 'Listen, repeat and record yourself', i: 'sound', bg: '#FBF1D6', c: '#9A6F12', go: () => nav.push('pronunciation') },
    { t: 'The Four Tones', s: 'See and hear how Mandarin tones move', i: 'sparkle', bg: '#E8EEF8', c: '#304B70', go: () => nav.push('tones') },
    { t: 'Character Writing', s: `Learn stroke order · ${Object.keys(state.chars).length} of 24 characters learned`, i: 'pen', bg: '#E3F4EB', c: '#2C7A55', go: () => nav.push('writing') },
    { t: 'Daily Quiz', s: '8 mixed questions from your words', i: 'quiz', bg: '#FBE7E7', c: '#B24A4A', go: () => nav.push('quiz', { mode: 'daily' }) },
    { t: 'Review Words', s: lc >= 4 ? `Smart review${weak ? ` · ${weak} tricky ${weak === 1 ? 'word' : 'words'} first` : ''}` : 'Learn 4 words to unlock review', i: 'repeat', bg: '#17243A', c: '#E9B949', go: () => (lc >= 4 ? nav.push('quiz', { mode: 'review' }) : nav.tab('learn')) },
    { t: 'Favorites', s: `${state.favorites.length} saved ${state.favorites.length === 1 ? 'item' : 'items'}`, i: 'heart', bg: '#FBE7E7', c: '#E66B6B', go: () => nav.push('favorites') },
    { t: 'Word Library', s: `Browse all ${WORDS.length} words, ${lc} learned`, i: 'book', bg: '#EEF1F8', c: '#304B70', go: () => nav.push('library') },
  ];
  return (
    <div className="screen with-nav">
      <TopBar title="Practice" />
      <p className="muted" style={{ margin: '0 0 4px' }}>Short sessions every day beat long ones once a week.</p>
      {tiles.map((x) => (
        <button key={x.t} className="tile" onClick={x.go}>
          <span className="ico" style={{ background: x.bg, color: x.c }}><Icon name={x.i} /></span>
          <span className="grow"><b>{x.t}</b><small>{x.s}</small></span>
          <Icon name="right" size={18} style={{ color: 'var(--muted)' }} />
        </button>
      ))}
    </div>
  );
}

// ---------------- Pronunciation ----------------
export function Pronunciation({ nav }) {
  const { state, update } = useStore();
  const say = useSay();
  useStudyTime();
  const [list] = useState(() => {
    const learned = Object.keys(state.learned).map((x) => WORD_BY_ID[x]).filter(Boolean);
    const open = LESSONS.filter((l) => isUnlocked(state, l)).flatMap((l) => l.words);
    const base = learned.length >= 5 ? learned : open;
    return [...base.slice(0, 1), ...shuffle(base.slice(1))];
  });
  const [i, setI] = useState(0);
  const w = list[i % list.length];
  const [rec, setRec] = useState(null); // MediaRecorder
  const [clip, setClip] = useState(null);
  const [micMsg, setMicMsg] = useState('');
  const [rated, setRated] = useState(null);
  const chunks = useRef([]);
  const fileRef = useRef(null);

  useEffect(() => () => { if (clip) URL.revokeObjectURL(clip); }, [clip]);
  useEffect(() => { setClip(null); setRated(null); }, [i]);

  const start = async () => {
    setMicMsg('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { setMicMsg('Recording is not supported here. You can upload a voice memo instead.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      chunks.current = [];
      r.ondataavailable = (e) => chunks.current.push(e.data);
      r.onstop = () => { stream.getTracks().forEach((t) => t.stop()); setClip(URL.createObjectURL(new Blob(chunks.current, { type: r.mimeType }))); };
      r.start(); setRec(r);
      setTimeout(() => { if (r.state === 'recording') { r.stop(); setRec(null); } }, 6000);
    } catch (e) {
      setMicMsg("The microphone isn't available here (permission was refused or blocked). You can upload a voice memo of yourself instead.");
    }
  };
  const stop = () => { rec?.stop(); setRec(null); };
  const onFile = (e) => { const f = e.target.files?.[0]; if (f) setClip(URL.createObjectURL(f)); e.target.value = ''; };
  const playClip = () => { const a = new Audio(clip); a.play().catch(() => {}); };
  const rate = (v) => { setRated(v); update((s) => { s.pron = (s.pron || 0) + 1; act.activity(s, 'sec', 0); }); if (state.settings.effects) sfx('ok'); };

  return (
    <div className="screen with-nav">
      <TopBar title="Pronunciation" onBack={nav.back} right={<button className="icon-btn" onClick={() => nav.push('tones')} aria-label="Tones guide"><Icon name="sparkle" /></button>} />
      <div className="vcard">
        <div className="row" style={{ justifyContent: 'space-between' }}><span className="chip">Word {(i % list.length) + 1} of {list.length}</span><FavButton id={w.id} /></div>
        <div className={`hz ${w.hanzi.length > 3 ? 'long' : ''}`}>{w.hanzi}</div>
        <div className="py">{capFirst(w.pinyin)}</div>
        <div className="en">{w.english}</div>
        <div className="row" style={{ justifyContent: 'center', gap: 16, marginTop: 14 }}>
          <div style={{ textAlign: 'center' }}><button className="play" style={{ margin: 0 }} onClick={() => say(w.hanzi, false)} aria-label="Play at normal speed"><Icon name="sound" size={26} /></button><div className="small muted" style={{ marginTop: 6 }}>Normal</div></div>
          <div style={{ textAlign: 'center' }}><button className="play navy" style={{ margin: 0 }} onClick={() => say(w.hanzi, true)} aria-label="Play slowly"><Icon name="turtle" size={26} /></button><div className="small muted" style={{ marginTop: 6 }}>Slow</div></div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14, textAlign: 'center' }}>
        <b style={{ color: 'var(--navy)' }}>Your turn: say it out loud</b>
        <p className="muted small" style={{ margin: '4px 0 14px' }}>Record yourself, then play it back and compare with the original.</p>
        <button className={`rec ${rec ? 'on' : ''}`} onClick={rec ? stop : start} aria-label={rec ? 'Stop recording' : 'Start recording'}><Icon name={rec ? 'stop' : 'mic'} size={30} fill={!!rec} /></button>
        <div className="small" style={{ marginTop: 8, fontWeight: 700, color: rec ? 'var(--bad)' : 'var(--muted)' }}>{rec ? 'Recording… tap to stop' : 'Tap to record'}</div>
        {micMsg && <div className="note" style={{ textAlign: 'left' }}><Icon name="info" size={18} /><span>{micMsg}</span></div>}
        {micMsg && <><input ref={fileRef} type="file" accept="audio/*" capture="user" hidden onChange={onFile} /><button className="btn ghost sm" style={{ marginTop: 10 }} onClick={() => fileRef.current.click()}><Icon name="upload" size={18} /> Upload a recording</button></>}
        {clip && (
          <div style={{ marginTop: 16 }}>
            <div className="btns">
              <button className="btn ghost sm" onClick={() => say(w.hanzi)}><Icon name="sound" size={18} /> Original</button>
              <button className="btn sm" onClick={playClip}><Icon name="play" size={18} fill /> My voice</button>
            </div>
            <p className="small muted" style={{ margin: '14px 0 8px' }}>How close did you sound? (Your own judgement. HanziGo does not score speech automatically.)</p>
            <div className="btns">
              <button className={`btn sm ${rated === 'close' ? 'ok' : 'ghost'}`} onClick={() => rate('close')}>Sounded close</button>
              <button className={`btn sm ${rated === 'again' ? 'gold' : 'ghost'}`} onClick={() => rate('again')}>Needs practice</button>
            </div>
            {rated && <div className="msg ok">{rated === 'close' ? 'Great job! Keep going!' : 'Try again! Listen to the slow version first.'}</div>}
          </div>
        )}
      </div>

      <div className="vnav" style={{ marginTop: 14 }}>
        <button className="icon-btn" onClick={() => setI((i - 1 + list.length) % list.length)} aria-label="Previous word"><Icon name="left" /></button>
        <button className="btn" onClick={() => setI(i + 1)}>Next Word</button>
        <button className="icon-btn" onClick={() => setI(i + 1)} aria-label="Next word"><Icon name="right" /></button>
      </div>
    </div>
  );
}

// ---------------- Tones ----------------
function ToneSvg({ t, anim }) {
  return (
    <svg className={`tone-svg ${anim ? 'anim' : ''}`} viewBox="0 0 120 90" aria-label={`${t.name} pitch curve`}>
      {[18, 32, 46, 60, 74].map((y, k) => <line key={y} x1="8" x2="112" y1={y} y2={y} />)}
      {[5, 4, 3, 2, 1].map((n, k) => <text key={n} x="1" y={21 + k * 14}>{n}</text>)}
      <path d={t.path} />
    </svg>
  );
}

export function Tones({ nav }) {
  const { state, update } = useStore();
  const say = useSay();
  useStudyTime();
  const [anim, setAnim] = useState(null);
  const [quiz, setQuiz] = useState(() => shuffle(TONE_EXAMPLES)[0]);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState({ c: 0, n: 0 });
  const play = (t) => { setAnim(t.n); say(t.hz); setTimeout(() => setAnim(null), 1100); };
  const answer = (n) => {
    if (pick != null) return;
    setPick(n);
    const ok = n === quiz.t;
    setScore((s) => ({ c: s.c + (ok ? 1 : 0), n: s.n + 1 }));
    if (state.settings.effects) sfx(ok ? 'ok' : 'bad');
    update((s) => { s.pron = (s.pron || 0) + 1; });
  };
  const nextQ = () => { let x; do { x = shuffle(TONE_EXAMPLES)[0]; } while (x.hz === quiz.hz); setQuiz(x); setPick(null); };

  return (
    <div className="screen with-nav">
      <TopBar title="Mandarin Tones" onBack={nav.back} />
      <p className="muted" style={{ marginTop: 0 }}>Mandarin has four main tones plus a light neutral tone. The same syllable "ma" means different things depending on the pitch. The charts show pitch from 1 (low) to 5 (high).</p>
      {TONES.map((t) => (
        <div className="card tone-card" key={t.n} style={{ marginTop: 12 }}>
          <ToneSvg t={t} anim={anim === t.n} />
          <div className="grow">
            <div className="row" style={{ gap: 8 }}><b style={{ color: 'var(--navy)', fontSize: 15 }}>{t.n ? `Tone ${t.n}` : 'Neutral tone'}</b></div>
            <div><span style={{ fontSize: 24, fontWeight: 800, color: 'var(--blue)' }}>{t.syl}</span> <span className="zh" style={{ fontSize: 20 }}>{t.hz}</span> <span className="muted small">{t.mean}</span></div>
            <div className="small muted">{t.desc}</div>
          </div>
          <button className="play sm" onClick={() => play(t)} aria-label={`Play ${t.syl}`}><Icon name="sound" size={20} /></button>
        </div>
      ))}
      <button className="btn ghost" style={{ marginTop: 14 }} onClick={() => { say('妈麻马骂'); }}><Icon name="sound" /> Hear all four: mā má mǎ mà</button>

      <div className="section-title"><h2>Tone Trainer</h2><span className="chip">{score.c}/{score.n} correct</span></div>
      <div className="card" style={{ textAlign: 'center' }}>
        <div className="muted small">Listen and pick the tone</div>
        <button className="play" onClick={() => say(quiz.hz)} aria-label="Play the syllable"><Icon name="sound" size={26} /></button>
        {pick != null && <div style={{ fontSize: 22, marginBottom: 6 }}><span className="zh">{quiz.hz}</span> <b style={{ color: 'var(--blue)' }}>{quiz.p}</b> <span className="muted small">{quiz.e}</span></div>}
        <div className="grid2" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8, marginTop: 8 }}>
          {[1, 2, 3, 4].map((n) => (
            <button key={n} className={`opt ${pick != null ? (n === quiz.t ? 'right' : n === pick ? 'wrong' : '') : ''}`} style={{ justifyContent: 'center', margin: 0, padding: 8 }} onClick={() => answer(n)}>
              <span style={{ fontWeight: 800 }}>{['', 'ā', 'á', 'ǎ', 'à'][n]}</span>
            </button>
          ))}
        </div>
        {pick != null && <div className={`msg ${pick === quiz.t ? 'ok' : 'bad'}`}>{pick === quiz.t ? 'Good job!' : `Try again! That was tone ${quiz.t}.`}</div>}
        {pick != null && <button className="btn sm" style={{ marginTop: 8 }} onClick={nextQ}>Next sound</button>}
      </div>
      <div className="muted small" style={{ marginTop: 12 }}>Audio uses your device's Mandarin voice. Single syllables can sound slightly different from a teacher's recording.</div>
    </div>
  );
}

// ---------------- Favorites ----------------
export function Favorites({ nav }) {
  const { state, update, toast } = useStore();
  const say = useSay();
  const [q, setQ] = useState('');
  const items = state.favorites.map(favItem).filter(Boolean);
  const ql = q.trim().toLowerCase();
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const shown = items.filter((w) => !ql || w.hanzi.includes(q.trim()) || norm(w.pinyin).includes(norm(ql)) || w.english.toLowerCase().includes(ql));

  return (
    <div className="screen with-nav">
      <TopBar title="Favorites" onBack={nav.back} right={<span className="chip">{items.length}</span>} />
      <div className="search"><Icon name="search" /><input placeholder="Search saved words" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search favorites" /></div>
      {items.filter((w) => WORD_BY_ID[w.id]).length >= 4 && <button className="btn gold" style={{ marginTop: 14 }} onClick={() => nav.push('quiz', { mode: 'favorites' })}><Icon name="quiz" /> Practice Saved Vocabulary</button>}
      {items.length > 0 && items.filter((w) => WORD_BY_ID[w.id]).length < 4 && <p className="small muted">Save at least 4 words to practice them in a quiz.</p>}
      <div className="card" style={{ marginTop: 14, padding: '4px 16px' }}>
        {shown.length === 0 && <div className="empty"><span className="zh-d">藏</span>{items.length ? 'No saved words match your search.' : 'No favorites yet. Tap the heart on any word to save it here.'}</div>}
        {shown.map((w) => (
          <div className="word-row" key={w.id}>
            <button className="hz" onClick={() => say(w.hanzi)} aria-label={`Play ${w.hanzi}`}>{w.hanzi}</button>
            <div className="grow"><div className="py">{capFirst(w.pinyin)}</div><div className="en">{w.english}</div></div>
            <PlayButton text={w.hanzi} size="sm" />
            <button className="icon-btn plain" aria-label={`Remove ${w.hanzi} from Favorites`} onClick={() => { update((s) => act.toggleFav(s, w.id)); toast({ title: 'Removed from Favorites', ms: 1500 }); }}><Icon name="trash" size={20} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------- Word library (review previously learned words) ----------------
export function Library({ nav }) {
  const { state } = useStore();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('learned');
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const base = filter === 'learned' ? WORDS.filter((w) => state.learned[w.id]) : filter === 'tricky' ? reviewWords(state, 999).filter((w) => (state.wordStats[w.id]?.w || 0) > 0) : WORDS;
  const ql = norm(q.trim());
  const shown = base.filter((w) => !ql || w.hanzi.includes(q.trim()) || norm(w.pinyin).includes(ql) || w.english.toLowerCase().includes(ql));
  return (
    <div className="screen with-nav">
      <TopBar title="Word Library" onBack={nav.back} />
      <div className="seg" style={{ marginBottom: 12 }}>
        {[['learned', 'Learned'], ['tricky', 'Tricky'], ['all', 'All words']].map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}
      </div>
      <div className="search"><Icon name="search" /><input placeholder="Search Chinese, Pinyin or English" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search words" /></div>
      <div className="card" style={{ marginTop: 14, padding: '4px 16px' }}>
        {shown.length === 0 && <div className="empty"><span className="zh-d">词</span>{filter === 'learned' ? 'Words you learn in lessons appear here.' : filter === 'tricky' ? 'Words you miss in quizzes appear here, so you can review them.' : 'No words match.'}</div>}
        {shown.map((w) => (
          <div className="word-row" key={w.id}>
            <span className="hz">{w.hanzi}</span>
            <div className="grow"><div className="py">{capFirst(w.pinyin)}</div><div className="en">{w.english}{state.wordStats[w.id]?.w ? <span className="chip" style={{ marginLeft: 6, background: 'var(--bad-soft)', color: '#A23F3F' }}>missed {state.wordStats[w.id].w}×</span> : null}</div></div>
            <PlayButton text={w.hanzi} size="sm" />
            <FavButton id={w.id} className="icon-btn plain" />
          </div>
        ))}
      </div>
    </div>
  );
}
