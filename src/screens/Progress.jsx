import { useEffect, useRef, useState } from 'react';
import { CATEGORIES } from '../data/lessons.js';
import { Icon, Bar, TopBar } from '../components/ui.jsx';
import { useStore, streakInfo, totalMinutes, learnedCount, completedLessons, quizAverage, dayKey, addDays, parseDay, ACHIEVEMENTS } from '../store.js';

function GrowthChart({ state }) {
  const ref = useRef(null);
  const [w, setW] = useState(320);
  useEffect(() => {
    const ro = new ResizeObserver(() => ref.current && setW(ref.current.clientWidth));
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const days = 30; const h = 140; const pad = { l: 28, r: 10, t: 12, b: 22 };
  const dates = Object.values(state.learned).sort();
  const pts = Array.from({ length: days }, (_, i) => {
    const k = dayKey(addDays(new Date(), i - days + 1));
    return { k, v: dates.filter((d) => d <= k).length };
  });
  const max = Math.max(10, ...pts.map((p) => p.v));
  const x = (i) => pad.l + (i / (days - 1)) * (w - pad.l - pad.r);
  const y = (v) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
  const area = `${line} L${x(days - 1)} ${y(0)} L${x(0)} ${y(0)} Z`;
  const ticks = [0, Math.round(max / 2), max];
  return (
    <div ref={ref} style={{ width: '100%' }}>
      <svg width={w} height={h} role="img" aria-label={`Vocabulary grew to ${pts[days - 1].v} words over the last 30 days`}>
        {ticks.map((t) => <g key={t}><line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="#EEF1F8" /><text x={pad.l - 6} y={y(t) + 4} fontSize="10.5" fill="#8490A3" textAnchor="end">{t}</text></g>)}
        <path d={area} fill="rgba(233,185,73,.18)" />
        <path d={line} fill="none" stroke="#E9B949" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(days - 1)} cy={y(pts[days - 1].v)} r="5" fill="#17243A" stroke="#E9B949" strokeWidth="2" />
        <text x={pad.l} y={h - 5} fontSize="10.5" fill="#8490A3">{parseDay(pts[0].k).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</text>
        <text x={w - pad.r} y={h - 5} fontSize="10.5" fill="#8490A3" textAnchor="end">Today</text>
      </svg>
    </div>
  );
}

export function Progress({ nav }) {
  const { state } = useStore();
  const st = streakInfo(state);
  const mins = totalMinutes(state);
  const stats = [
    { v: learnedCount(state), l: 'Words learned' },
    { v: completedLessons(state), l: 'Lessons completed' },
    { v: state.quizzes.length ? `${quizAverage(state)}%` : '—', l: 'Quiz average' },
    { v: mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`, l: 'Total study time' },
    { v: st.current, l: 'Current streak' },
    { v: st.longest, l: 'Longest streak' },
  ];

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), i - 6); const k = dayKey(d);
    return { k, m: Math.floor((state.activity[k]?.sec || 0) / 60), label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2), today: i === 6 };
  });
  const wmax = Math.max(state.dailyGoal, ...week.map((d) => d.m));
  const weekTotal = week.reduce((a, d) => a + d.m, 0);

  // 5-week calendar, Monday first, ending this week
  const today = new Date();
  const monday = addDays(today, -((today.getDay() + 6) % 7) - 28);
  const cal = Array.from({ length: 35 }, (_, i) => {
    const d = addDays(monday, i); const k = dayKey(d); const a = state.activity[k];
    const m = (a?.sec || 0) / 60; const any = a && (a.sec > 0 || a.words > 0 || a.quizzes > 0);
    const lvl = !any ? 0 : m >= state.dailyGoal ? 4 : m >= state.dailyGoal / 2 ? 3 : m >= 2 ? 2 : 1;
    return { k, lvl, fut: d > today && k !== dayKey(), today: k === dayKey(), date: d };
  });

  const got = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;

  return (
    <div className="screen with-nav">
      <TopBar title="Progress" />
      <div className="stats">{stats.map((s) => <div className="stat" key={s.l}><b>{s.v}</b><span>{s.l}</span></div>)}</div>

      <div className="section-title"><h2>This Week</h2><span className="chip">{weekTotal} min</span></div>
      <div className="card">
        <div className="chart-bars">
          {week.map((d) => (
            <div key={d.k} className={`col ${d.today ? 'today' : ''}`}>
              <em>{d.m || ''}</em>
              <i style={{ height: `${Math.max(3, (d.m / wmax) * 100)}%`, opacity: d.m ? 1 : 0.25 }} title={`${d.m} minutes`} />
              <small>{d.label}</small>
            </div>
          ))}
        </div>
        <div className="small muted" style={{ marginTop: 8 }}>Minutes studied per day · goal {state.dailyGoal} min</div>
      </div>

      <div className="section-title"><h2>Activity Calendar</h2><span className="chip gold"><Icon name="flame" size={14} fill /> {st.current} days</span></div>
      <div className="card">
        <div className="cal">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
          {cal.map((c) => <i key={c.k} className={`${c.fut ? 'fut' : `l${c.lvl}`} ${c.today ? 'today' : ''}`} title={`${c.date.toDateString()}`} />)}
        </div>
        <div className="row small muted" style={{ marginTop: 10, gap: 6, justifyContent: 'flex-end' }}>Less <span className="cal" style={{ display: 'flex', gap: 4 }}>{[0, 1, 2, 3, 4].map((l) => <i key={l} className={`l${l}`} style={{ width: 12, height: 12 }} />)}</span> More</div>
      </div>

      <div className="section-title"><h2>Lesson Completion</h2></div>
      <div className="card">
        {CATEGORIES.map((c) => {
          const d = c.lessons.filter((l) => state.lessons[l.id]?.done).length;
          return (
            <button key={c.id} onClick={() => nav.tab('learn', { cat: c.id })} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 0' }}>
              <div className="row small" style={{ justifyContent: 'space-between', marginBottom: 6 }}><b style={{ color: 'var(--navy)' }}>{c.title}</b><span className="muted">{d}/{c.lessons.length}</span></div>
              <Bar className={d === c.lessons.length ? 'ok' : 'blue'} value={(d / c.lessons.length) * 100} />
            </button>
          );
        })}
      </div>

      <div className="section-title"><h2>Vocabulary Growth</h2><span className="chip">Last 30 days</span></div>
      <div className="card"><GrowthChart state={state} /></div>

      <div className="section-title"><h2>Achievements</h2><span className="chip gold">{got}/{ACHIEVEMENTS.length}</span></div>
      <div className="grid3">
        {ACHIEVEMENTS.map((a) => {
          const v = Math.min(a.val(state), a.need);
          const has = !!state.achievements[a.id];
          return (
            <div key={a.id} className={`badge ${has ? 'got' : ''}`}>
              <div className="medal">{has ? a.icon : <Icon name="lock" size={20} />}</div>
              <b>{a.title}</b>
              <small>{a.desc}</small>
              {!has && a.need > 1 && <div style={{ marginTop: 8 }}><Bar className="thin" value={(v / a.need) * 100} /><small>{v}/{a.need}</small></div>}
              {has && <small style={{ color: 'var(--ok)', fontWeight: 700 }}>Unlocked</small>}
            </div>
          );
        })}
      </div>

      {state.quizzes.length > 0 && <>
        <div className="section-title"><h2>Recent Quizzes</h2></div>
        <div className="card" style={{ padding: '4px 16px' }}>
          {state.quizzes.slice(-5).reverse().map((q) => (
            <div className="word-row" key={q.at}>
              <div className="grow"><b style={{ color: 'var(--navy)', fontSize: 15 }}>{q.title}</b><div className="small muted">{parseDay(q.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {q.score}/{q.total} correct</div></div>
              <span className={`chip ${q.pct >= 80 ? 'ok' : q.pct >= 50 ? 'gold' : ''}`}>{q.pct}%</span>
            </div>
          ))}
        </div>
      </>}
    </div>
  );
}
