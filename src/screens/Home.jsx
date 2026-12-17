import { Icon, Ring, Bar, PlayButton, FavButton, Avatar, capFirst } from '../components/ui.jsx';
import { useStore, streakInfo, todayMinutes, dailyWord, nextLesson, dayKey, addDays, learnedCount, reviewWords } from '../store.js';

const CHEERS = ['Great progress!', "You're getting better!", 'Keep going!', 'One more word today!'];

export function Home({ nav }) {
  const { state } = useStore();
  const mins = todayMinutes(state);
  const pct = Math.min(100, Math.round((mins / state.dailyGoal) * 100));
  const st = streakInfo(state);
  const word = dailyWord();
  const lesson = nextLesson(state);
  const ls = state.lessons[lesson.id];
  const started = ls?.started && !ls?.done;
  const lpct = ls?.done ? 100 : Math.round(((ls?.card || 0) / lesson.words.length) * 100);
  const toReview = learnedCount(state) >= 4 ? reviewWords(state, 10).length : 0;

  // Monday-first week strip
  const today = new Date();
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i); const k = dayKey(d); const a = state.activity[k];
    return { k, label: 'MTWTFSS'[i], on: !!a && (a.sec > 0 || a.words > 0 || a.quizzes > 0), today: k === dayKey() };
  });

  const hour = today.getHours();
  const reminder = state.settings.reminders && !st.today && hour >= Number(state.settings.reminderTime.split(':')[0]);
  const cheer = pct >= 100 ? 'Daily goal reached. Great progress!' : mins > 0 ? CHEERS[(mins + learnedCount(state)) % CHEERS.length] : 'Ready to learn Chinese today?';

  const quick = [
    { t: 'Learn Vocabulary', i: 'book', bg: '#E8EEF8', c: '#304B70', go: () => nav.tab('learn') },
    { t: 'Practice Pronunciation', i: 'sound', bg: '#FBF1D6', c: '#9A6F12', go: () => nav.push('pronunciation') },
    { t: 'Write Characters', i: 'pen', bg: '#E3F4EB', c: '#2C7A55', go: () => nav.push('writing') },
    { t: 'Take a Quiz', i: 'quiz', bg: '#FBE7E7', c: '#B24A4A', go: () => nav.push('quiz', { mode: 'daily' }) },
  ];

  return (
    <div className="screen with-nav">
      <div className="hello">
        <div className="grow">
          <h1>Hello, {state.name}!</h1>
          <p>{cheer === 'Ready to learn Chinese today?' ? cheer : `${cheer} Ready for more?`}</p>
        </div>
        <button onClick={() => nav.tab('profile')} aria-label="Open profile"><Avatar name={state.name} idx={state.avatar} /></button>
      </div>

      {reminder && (
        <div className="banner"><Icon name="bell" /><span className="grow">It's {state.settings.reminderTime.replace(/^0/, '')}. A {state.dailyGoal}-minute session keeps your streak alive.</span></div>
      )}

      <div className="hero">
        <div className="row" style={{ gap: 18 }}>
          <Ring value={pct}>{pct}%</Ring>
          <div className="grow">
            <div className="stat-k">Daily Goal</div>
            <div className="stat-v">{state.dailyGoal} minutes</div>
            <div className="stat-k" style={{ marginTop: 6 }}>Completed: <b style={{ color: '#fff' }}>{mins} {mins === 1 ? 'minute' : 'minutes'}</b></div>
          </div>
        </div>
        <div style={{ marginTop: 16 }}><Bar value={pct} /></div>
        <div className="small" style={{ color: '#B7C2D6', marginTop: 8 }}>Progress: {pct}%{pct >= 100 ? ' · Goal complete!' : ` · ${Math.max(0, state.dailyGoal - mins)} min to go`}</div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="row">
          <Icon name="flame" size={30} fill className="flame" />
          <div className="grow">
            <b style={{ fontSize: 19, color: 'var(--navy)' }}>{st.current} Day Streak</b>
            <div className="muted small">{st.today ? 'You studied today. Nice!' : st.current ? 'Study today to keep it going' : 'Start a streak today'}</div>
          </div>
          <span className="chip gold">Best {st.longest}</span>
        </div>
        <div className="week">{week.map((d) => <div key={d.k}><i className={`${d.on ? 'on' : ''} ${d.today ? 'today' : ''}`}><Icon name="check" size={14} stroke={3} /></i>{d.label}</div>)}</div>
      </div>

      <div className="section-title"><h2>Continue Learning</h2><button onClick={() => nav.tab('learn')}>All lessons</button></div>
      <div className="card">
        <div className="row">
          <div className="zh" style={{ width: 54, height: 54, borderRadius: 16, background: 'var(--gold)', display: 'grid', placeItems: 'center', fontSize: 24, color: 'var(--navy)', flex: 'none' }}>{lesson.words[0].hanzi.charAt(0)}</div>
          <div className="grow">
            <b style={{ color: 'var(--navy)' }}>Lesson {lesson.number} — {lesson.title}</b>
            <div className="muted small">{lesson.words.length} words · {lesson.minutes} min{ls?.done ? ' · Completed' : ''}</div>
            <div style={{ marginTop: 8 }}><Bar className="thin" value={lpct} /></div>
          </div>
        </div>
        <button className="btn" style={{ marginTop: 14 }} onClick={() => nav.push('lesson', { id: lesson.id })}>{ls?.done ? 'Review' : started ? 'Continue' : 'Start'}</button>
      </div>

      <div className="section-title"><h2>Daily Word</h2><span className="chip">{today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></div>
      <div className="card daily">
        <div className="grow">
          <div className="hz">{word.hanzi}</div>
          <div className="py">{capFirst(word.pinyin)}</div>
          <div>{word.english}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <PlayButton text={word.hanzi} size="sm" />
          <FavButton id={word.id} />
        </div>
      </div>

      <div className="section-title"><h2>Quick Actions</h2></div>
      <div className="grid2">
        {quick.map((q) => (
          <button key={q.t} className="qa" onClick={q.go}>
            <span className="ico" style={{ background: q.bg, color: q.c }}><Icon name={q.i} /></span>
            <b>{q.t}</b>
          </button>
        ))}
      </div>

      {toReview > 0 && (
        <button className="tile" onClick={() => nav.push('quiz', { mode: 'review' })}>
          <span className="ico" style={{ background: 'var(--navy)', color: 'var(--gold)' }}><Icon name="repeat" /></span>
          <span className="grow"><b>Review your words</b><small>{toReview} words picked for you, tricky ones first</small></span>
          <Icon name="right" />
        </button>
      )}
    </div>
  );
}
