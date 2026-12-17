import { useState } from 'react';
import { WORDS, LESSONS } from '../data/lessons.js';
import { Icon, Bar, TopBar, Sheet, Toggle, Avatar, AVATARS, Logo } from '../components/ui.jsx';
import { useStore, learnedCount, completedLessons, freshState, encodeBackup, streakInfo } from '../store.js';
import { zhVoice } from '../audio.js';

const LEVELS = ['Complete Beginner', 'Beginner', 'Elementary'];
const GOALS = ['Everyday Conversation', 'Travel', 'Education', 'Personal Interest'];
const DAILY = [5, 10, 15, 20];

export function Profile({ nav }) {
  const { state, update, replace, toast } = useStore();
  const [sheet, setSheet] = useState(null);
  const [name, setName] = useState(state.name);
  const [copied, setCopied] = useState(false);
  const s = state.settings;
  const set = (k, v) => update((x) => { x.settings[k] = v; });
  const words = learnedCount(state);
  const lessons = completedLessons(state);
  const overall = Math.round(((lessons / LESSONS.length) * 0.5 + (words / WORDS.length) * 0.5) * 100);
  const close = () => setSheet(null);

  const Row = ({ icon, title, sub, onClick, right, danger }) => (
    <button className={`set ${danger ? 'danger' : ''}`} onClick={onClick}>
      <span className="ico"><Icon name={icon} size={20} /></span>
      <span className="grow"><b>{title}</b>{sub && <small>{sub}</small>}</span>
      {right || <Icon name="right" size={18} style={{ color: 'var(--muted)' }} />}
    </button>
  );

  const Pick = ({ options, value, onPick, fmt = (x) => x }) => (
    <div>{options.map((o) => (
      <button key={o} className={`choice ${value === o ? 'sel' : ''}`} onClick={() => { onPick(o); close(); toast({ title: 'Saved', ms: 1400 }); }}>
        <span className="grow"><b>{fmt(o)}</b></span>
        <span className="radio">{value === o && <Icon name="check" size={14} stroke={3} />}</span>
      </button>
    ))}</div>
  );

  const backup = encodeBackup(state);
  const copy = async () => {
    try { await navigator.clipboard.writeText(backup); setCopied(true); } catch (e) { setCopied('manual'); }
  };

  return (
    <div className="screen with-nav">
      <TopBar title="Profile" />
      <div className="prof">
        <button onClick={() => setSheet('avatar')} aria-label="Change avatar colour"><Avatar name={state.name} idx={state.avatar} /></button>
        <h2>{state.name}</h2>
        <div className="row" style={{ justifyContent: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
          <span className="chip">{state.level}</span><span className="chip gold">{state.goal}</span>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ color: 'var(--navy)' }}>Total learning progress</b><b style={{ color: 'var(--navy)' }}>{overall}%</b></div>
        <div style={{ margin: '10px 0' }}><Bar value={overall} /></div>
        <div className="grid3" style={{ textAlign: 'center' }}>
          <div><b style={{ color: 'var(--navy)', fontSize: 18 }}>{words}</b><div className="small muted">of {WORDS.length} words</div></div>
          <div><b style={{ color: 'var(--navy)', fontSize: 18 }}>{lessons}</b><div className="small muted">of {LESSONS.length} lessons</div></div>
          <div><b style={{ color: 'var(--navy)', fontSize: 18 }}>{streakInfo(state).current}</b><div className="small muted">day streak</div></div>
        </div>
      </div>

      <div className="section-title"><h2>Learning</h2></div>
      <div className="card list" style={{ padding: 0 }}>
        <Row icon="user" title="Username" sub={state.name} onClick={() => { setName(state.name); setSheet('name'); }} />
        <Row icon="clock" title="Daily goal" sub={`${state.dailyGoal} minutes a day`} onClick={() => setSheet('daily')} />
        <Row icon="level" title="Learning level" sub={state.level} onClick={() => setSheet('level')} />
        <Row icon="target" title="Learning goal" sub={state.goal} onClick={() => setSheet('goal')} />
        <Row icon="heart" title="Favorites" sub={`${state.favorites.length} saved`} onClick={() => nav.push('favorites')} />
      </div>

      <div className="section-title"><h2>Settings</h2></div>
      <div className="card list" style={{ padding: 0 }}>
        <Row icon="sound" title="Sound settings" sub={`${s.audio ? 'Pronunciation on' : 'Pronunciation off'} · ${s.effects ? 'effects on' : 'effects off'}`} onClick={() => setSheet('sound')} />
        <Row icon="bell" title="Notification preferences" sub={s.reminders ? `Daily reminder at ${s.reminderTime}` : 'Reminders off'} onClick={() => setSheet('notif')} />
        <Row icon="copy" title="Back up progress" sub="Move your progress to another device" onClick={() => { setCopied(false); setSheet('backup'); }} />
        <Row icon="info" title="About HanziGo" onClick={() => setSheet('about')} />
        <Row icon="trash" title="Reset learning progress" danger onClick={() => setSheet('reset')} />
      </div>

      {sheet === 'avatar' && <Sheet onClose={close}><h3>Choose a colour</h3><p>Pick a colour for your profile avatar.</p>
        <div className="row" style={{ flexWrap: 'wrap', gap: 12 }}>{AVATARS.map((c, i) => <button key={c} onClick={() => { update((x) => { x.avatar = i; }); close(); }} aria-label={`Colour ${i + 1}`} style={{ borderRadius: 18, boxShadow: state.avatar === i ? '0 0 0 3px var(--gold)' : 'none' }}><Avatar name={state.name} idx={i} /></button>)}</div>
      </Sheet>}

      {sheet === 'name' && <Sheet onClose={close}><h3>Change username</h3><p>This is how HanziGo greets you.</p>
        <input className="field" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} aria-label="Username" autoFocus />
        <div className="btns" style={{ marginTop: 14 }}><button className="btn ghost" onClick={close}>Cancel</button><button className="btn" disabled={!name.trim()} onClick={() => { update((x) => { x.name = name.trim(); }); close(); toast({ title: 'Username updated', ms: 1500 }); }}>Save</button></div>
      </Sheet>}

      {sheet === 'daily' && <Sheet onClose={close}><h3>Daily goal</h3><p>How many minutes do you want to study each day?</p><Pick options={DAILY} value={state.dailyGoal} fmt={(x) => `${x} minutes`} onPick={(v) => update((x) => { x.dailyGoal = v; })} /></Sheet>}
      {sheet === 'level' && <Sheet onClose={close}><h3>Learning level</h3><p>Elementary learners can open any Basics lesson right away.</p><Pick options={LEVELS} value={state.level} onPick={(v) => update((x) => { x.level = v; })} /></Sheet>}
      {sheet === 'goal' && <Sheet onClose={close}><h3>Learning goal</h3><p>What are you learning Chinese for?</p><Pick options={GOALS} value={state.goal} onPick={(v) => update((x) => { x.goal = v; })} /></Sheet>}

      {sheet === 'sound' && <Sheet onClose={close}><h3>Sound settings</h3>
        <p>{zhVoice() ? `Using your device's Mandarin voice (${zhVoice().name}).` : "No Mandarin voice was found on this device yet. HanziGo will try the app's built-in voice instead."}</p>
        <div className="list">
          <div className="set"><span className="grow"><b>Pronunciation audio</b><small>Play Chinese words and sentences</small></span><Toggle on={s.audio} onChange={(v) => set('audio', v)} label="Pronunciation audio" /></div>
          <div className="set"><span className="grow"><b>Sound effects</b><small>Chimes for correct and wrong answers</small></span><Toggle on={s.effects} onChange={(v) => set('effects', v)} label="Sound effects" /></div>
          <div className="set"><span className="grow"><b>Slow speech</b><small>Play pronunciation at a slower pace</small></span><Toggle on={s.slow} onChange={(v) => set('slow', v)} label="Slow speech" /></div>
          <div className="set"><span className="grow"><b>Autoplay in lessons</b><small>Say each new word automatically</small></span><Toggle on={s.autoplay} onChange={(v) => set('autoplay', v)} label="Autoplay" /></div>
        </div>
        <button className="btn" style={{ marginTop: 10 }} onClick={close}>Done</button>
      </Sheet>}

      {sheet === 'notif' && <Sheet onClose={close}><h3>Notification preferences</h3>
        <p>HanziGo shows a reminder on the Home screen when you haven't studied by your chosen time. It does not send push notifications.</p>
        <div className="list">
          <div className="set"><span className="grow"><b>Daily study reminder</b><small>Shown on Home if you haven't studied yet</small></span><Toggle on={s.reminders} onChange={(v) => set('reminders', v)} label="Daily reminder" /></div>
          <div className="set"><span className="grow"><b>Reminder time</b></span>
            <select className="field" style={{ width: 120, height: 44 }} value={s.reminderTime} disabled={!s.reminders} onChange={(e) => set('reminderTime', e.target.value)} aria-label="Reminder time">
              {['07:00', '08:00', '09:00', '12:00', '17:00', '18:00', '19:00', '20:00', '21:00'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <button className="btn" style={{ marginTop: 10 }} onClick={close}>Done</button>
      </Sheet>}

      {sheet === 'backup' && <Sheet onClose={close}><h3>Back up progress</h3>
        <p>Copy this code and keep it somewhere safe. On another device, tap "I Already Have an Account" and paste it to restore everything.</p>
        <textarea className="field" readOnly value={backup} onFocus={(e) => e.target.select()} aria-label="Backup code" />
        {copied === 'manual' && <p className="small" style={{ margin: '8px 0 0' }}>Copying isn't allowed here. Tap the box, select all and copy it yourself.</p>}
        <button className="btn" style={{ marginTop: 12 }} onClick={copy}><Icon name={copied === true ? 'check' : 'copy'} /> {copied === true ? 'Copied!' : 'Copy code'}</button>
      </Sheet>}

      {sheet === 'about' && <Sheet onClose={close}>
        <div style={{ textAlign: 'center', padding: '6px 0 10px' }}><Logo /><p style={{ margin: '10px 0 0', color: 'var(--gold)', fontWeight: 700 }}>Learn Chinese. One Step at a Time.</p></div>
        <p>HanziGo teaches beginner Mandarin with {LESSONS.length} short lessons ({WORDS.length} words), quizzes, tone practice and stroke-order writing for 24 characters.</p>
        <p>Pronunciation uses your device's text-to-speech. Stroke data comes from the open-source Make Me a Hanzi project via Hanzi Writer. Your progress is stored on this device.</p>
        <p className="small">Version 1.0</p>
        <button className="btn" onClick={close}>Close</button>
      </Sheet>}

      {sheet === 'reset' && <Sheet onClose={close} center><h3>Reset all progress?</h3>
        <p>This deletes your lessons, learned words, quiz results, favorites, streaks and achievements. It can't be undone.</p>
        <div className="btns"><button className="btn ghost" onClick={close}>Cancel</button>
          <button className="btn bad" onClick={() => { const f = freshState(); f.onboarded = true; f.name = state.name; f.level = state.level; f.dailyGoal = state.dailyGoal; f.goal = state.goal; f.avatar = state.avatar; f.settings = state.settings; replace(f); close(); nav.tab('home'); toast({ title: 'Progress reset', text: 'A fresh start. 加油!' }); }}>Reset</button></div>
      </Sheet>}
    </div>
  );
}
