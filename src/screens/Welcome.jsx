import { useState } from 'react';
import { Icon, Logo, Sheet } from '../components/ui.jsx';
import { useStore, decodeBackup } from '../store.js';

const LEVELS = [
  { v: 'Complete Beginner', d: "I've never studied Chinese", i: '零' },
  { v: 'Beginner', d: 'I know a few words like 你好', i: '一' },
  { v: 'Elementary', d: 'I can read some simple sentences', i: '二' },
];
const DAILY = [
  { v: 5, d: 'Casual', i: '5' }, { v: 10, d: 'Regular', i: '10' }, { v: 15, d: 'Serious', i: '15' }, { v: 20, d: 'Intense', i: '20' },
];
const GOALS = [
  { v: 'Everyday Conversation', d: 'Chat with friends and people around you', i: '说' },
  { v: 'Travel', d: 'Get around China with confidence', i: '行' },
  { v: 'Education', d: 'Study for school, university or exams', i: '学' },
  { v: 'Personal Interest', d: 'Explore the language and culture', i: '心' },
];

export function Welcome({ onStart }) {
  const { replace, state, update } = useStore();
  const [restore, setRestore] = useState(false);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const hasLocal = state.name && Object.keys(state.lessons).length > 0;

  const doRestore = () => {
    try { const s = decodeBackup(code); s.onboarded = true; replace(s); }
    catch (e) { setErr("That backup code doesn't look right. Copy it again from Profile › Back up progress."); }
  };

  return (
    <div className="welcome">
      <div className="art">
        <span className="bigchar">汉字</span>
        <div className="float-word" style={{ top: '16%', left: '2%' }}><b>你好</b><small>nǐ hǎo</small></div>
        <div className="float-word" style={{ top: '22%', right: '0%', animationDelay: '1.5s' }}><b>谢谢</b><small>xièxie</small></div>
        <div className="float-word" style={{ bottom: '12%', left: '8%', animationDelay: '3s' }}><b>学习</b><small>xuéxí</small></div>
        <div className="float-word" style={{ bottom: '18%', right: '6%', animationDelay: '.8s' }}><b>朋友</b><small>péngyou</small></div>
        <Logo size="xl" />
      </div>
      <div>
        <h1>HanziGo</h1>
        <p className="slogan">Learn Chinese. One Step at a Time.</p>
        <p className="desc">Master Chinese vocabulary, pronunciation and writing through interactive lessons.</p>
        <button className="btn gold" onClick={onStart}>Get Started</button>
        <button className="btn ghost" onClick={() => setRestore(true)}>I Already Have an Account</button>
      </div>
      {restore && (
        <Sheet onClose={() => setRestore(false)}>
          <h3>Welcome back!</h3>
          {hasLocal ? (
            <>
              <p>We found your saved progress on this device, {state.name}.</p>
              <button className="btn" onClick={() => update((s) => { s.onboarded = true; })}>Continue as {state.name}</button>
              <p style={{ margin: '18px 0 0' }} className="small">Or restore a different backup:</p>
            </>
          ) : (
            <p>HanziGo keeps your progress on your device, with no sign-up needed. To move progress from another device, paste the backup code from Profile › Back up progress.</p>
          )}
          <textarea className="field" style={{ marginTop: 10 }} placeholder="Paste your backup code" value={code} onChange={(e) => { setCode(e.target.value); setErr(''); }} aria-label="Backup code" />
          {err && <p style={{ color: 'var(--bad)', margin: '8px 0 0' }} className="small">{err}</p>}
          <div className="btns" style={{ marginTop: 14 }}>
            <button className="btn ghost" onClick={() => setRestore(false)}>Cancel</button>
            <button className="btn" disabled={!code.trim()} onClick={doRestore}>Restore</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

export function Onboarding({ onBack }) {
  const { update } = useStore();
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState(null);
  const [daily, setDaily] = useState(null);
  const [goal, setGoal] = useState(null);
  const [name, setName] = useState('');

  const finish = () => update((s) => {
    s.onboarded = true; s.level = level; s.dailyGoal = daily; s.goal = goal; s.name = name.trim() || 'Learner';
  });

  const Choice = ({ sel, onClick, icon, title, sub }) => (
    <button className={`choice ${sel ? 'sel' : ''}`} onClick={onClick} aria-pressed={sel}>
      <span className="ico">{icon}</span>
      <span className="grow"><b>{title}</b><small>{sub}</small></span>
      <span className="radio">{sel && <Icon name="check" size={14} stroke={3} />}</span>
    </button>
  );

  const canNext = [level, daily, goal, true][step];

  return (
    <div className="ob">
      <div className="top" style={{ position: 'static' }}>
        <button className="icon-btn" onClick={() => (step ? setStep(step - 1) : onBack())} aria-label="Back"><Icon name="left" /></button>
        <div className="ob-steps">{[0, 1, 2, 3].map((i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
      </div>

      <div key={step} style={{ animation: 'in .3s', flex: 1 }}>
        {step === 0 && <>
          <h2>What's your Chinese level?</h2>
          <p className="muted">We'll start you at the right place.</p>
          {LEVELS.map((l) => <Choice key={l.v} sel={level === l.v} onClick={() => setLevel(l.v)} icon={l.i} title={l.v} sub={l.d} />)}
        </>}
        {step === 1 && <>
          <h2>Pick a daily goal</h2>
          <p className="muted">Short, steady sessions work best. You can change this later.</p>
          {DAILY.map((d) => <Choice key={d.v} sel={daily === d.v} onClick={() => setDaily(d.v)} icon={<Icon name="clock" />} title={`${d.v} minutes a day`} sub={d.d} />)}
        </>}
        {step === 2 && <>
          <h2>Why are you learning Chinese?</h2>
          <p className="muted">Choose your main goal.</p>
          {GOALS.map((g) => <Choice key={g.v} sel={goal === g.v} onClick={() => setGoal(g.v)} icon={g.i} title={g.v} sub={g.d} />)}
        </>}
        {step === 3 && <div style={{ textAlign: 'center', paddingTop: 20 }}>
          <div className="done-hero" style={{ paddingTop: 10 }}><div className="seal">始</div></div>
          <h2 style={{ marginTop: 0 }}>Your Chinese learning journey starts today!</h2>
          <p className="muted">{level} · {daily} minutes a day · {goal}</p>
          <label className="lbl" htmlFor="ob-name" style={{ textAlign: 'left' }}>What should we call you?</label>
          <input id="ob-name" className="field" placeholder="Your name" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && finish()} />
        </div>}
      </div>

      <div style={{ paddingTop: 20 }}>
        {step < 3
          ? <button className="btn" disabled={!canNext} onClick={() => setStep(step + 1)}>Continue</button>
          : <button className="btn gold" onClick={finish}>Start Learning</button>}
      </div>
    </div>
  );
}
