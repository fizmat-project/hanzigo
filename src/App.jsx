import { useCallback, useMemo, useState } from 'react';
import { StoreContext, useStoreProvider } from './store.js';
import { Icon } from './components/ui.jsx';
import { Welcome, Onboarding } from './screens/Welcome.jsx';
import { Home } from './screens/Home.jsx';
import { Learn, Lesson, LessonDone } from './screens/Learn.jsx';
import { Quiz } from './screens/Quiz.jsx';
import { Practice, Pronunciation, Tones, Favorites, Library } from './screens/Practice.jsx';
import { Writing } from './screens/Writing.jsx';
import { Progress } from './screens/Progress.jsx';
import { Profile } from './screens/Profile.jsx';

const SCREENS = {
  home: [Home, true], learn: [Learn, true], practice: [Practice, true], progress: [Progress, true], profile: [Profile, true],
  lesson: [Lesson, false], lessonDone: [LessonDone, false], quiz: [Quiz, false],
  pronunciation: [Pronunciation, true], tones: [Tones, true], writing: [Writing, true], favorites: [Favorites, true], library: [Library, true],
};
const TABS = [['home', 'Home', 'home'], ['learn', 'Learn', 'learn'], ['practice', 'Practice', 'target'], ['progress', 'Progress', 'progress'], ['profile', 'Profile', 'profile']];

function Shell() {
  const store = useStoreProvider();
  const { state, toasts } = store;
  const [tab, setTab] = useState('home');
  const [stack, setStack] = useState([{ name: 'home', props: {}, k: 0 }]);
  const [onboarding, setOnboarding] = useState(false);

  const nav = useMemo(() => {
    let k = Date.now();
    return {
      tab: (name, props = {}) => { setTab(name); setStack([{ name, props, k: ++k }]); },
      push: (name, props = {}) => setStack((s) => [...s, { name, props, k: ++k }]),
      replace: (name, props = {}) => setStack((s) => [...s.slice(0, -1), { name, props, k: ++k }]),
      back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
    };
  }, []);

  const top = stack[stack.length - 1];
  const [Comp, showNav] = SCREENS[top.name];

  let body;
  if (!state.onboarded) body = onboarding ? <Onboarding onBack={() => setOnboarding(false)} /> : <Welcome onStart={() => setOnboarding(true)} />;
  else body = (
    <>
      <Comp key={top.k} nav={nav} {...top.props} />
      {showNav && (
        <nav className="nav" aria-label="Main">
          {TABS.map(([id, label, icon]) => (
            <button key={id} className={tab === id ? 'active' : ''} aria-current={tab === id ? 'page' : undefined} onClick={() => nav.tab(id)}>
              <Icon name={icon} size={23} /><span>{label}</span>
            </button>
          ))}
        </nav>
      )}
    </>
  );

  return (
    <StoreContext.Provider value={store}>
      <div className="app">
        {body}
        <div className="toasts" aria-live="polite">
          {toasts.map((t) => (
            <div className="toast" key={t.id}>
              {t.kind === 'badge' ? <span className="medal">{t.icon}</span> : <Icon name="info" />}
              <div><b>{t.title}</b>{t.text && <span>{t.text}</span>}</div>
            </div>
          ))}
        </div>
      </div>
    </StoreContext.Provider>
  );
}

export default Shell;
