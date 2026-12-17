import { WORDS, CLOZES, LESSON_BY_ID } from './data/lessons.js';

export const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

function distractors(word, n, key) {
  const lesson = LESSON_BY_ID[word.lessonId];
  const seen = new Set([word[key].toLowerCase(), word.hanzi]);
  const near = shuffle(WORDS.filter((w) => LESSON_BY_ID[w.lessonId].categoryId === lesson.categoryId));
  const far = shuffle(WORDS);
  const out = [];
  for (const w of [...near, ...far]) {
    const v = w[key].toLowerCase();
    if (seen.has(v) || seen.has(w.hanzi)) continue;
    seen.add(v); seen.add(w.hanzi); out.push(w);
    if (out.length === n) break;
  }
  return out;
}

const mc = (type, word, prompt, key) => {
  const opts = shuffle([word, ...distractors(word, 3, key)]);
  return { type, prompt, word, options: opts.map((w) => ({ label: w[key], sub: key === 'hanzi' ? w.pinyin : null, ok: w.id === word.id })) };
};

const makers = {
  meaning: (w) => mc('meaning', w, `What does ${w.hanzi} mean?`, 'english'),
  reverse: (w) => mc('reverse', w, `Which is "${w.english}" in Chinese?`, 'hanzi'),
  pinyin: (w) => mc('pinyin', w, `Which Pinyin corresponds to ${w.hanzi}?`, 'pinyin'),
  listen: (w) => mc('listen', w, 'Listen and choose the word you hear', 'hanzi'),
};

function matchQ(words) {
  const pairs = words.slice(0, 4);
  return { type: 'match', prompt: 'Match the words', pairs, left: shuffle(pairs), right: shuffle(pairs) };
}

function clozeQ(c) {
  return { type: 'cloze', prompt: 'Complete the sentence', cloze: c, options: shuffle(c.o).map((o) => ({ label: o, ok: o === c.a })) };
}

// Build a mixed quiz from a word pool. Always includes the four core exercise types when the pool allows.
export function buildQuiz(pool, { n = 8, lessonIds = null, audio = true } = {}) {
  let words = shuffle(pool);
  if (words.length < 4) words = shuffle([...words, ...shuffle(WORDS.filter((w) => !words.includes(w))).slice(0, 4 - words.length)]);
  const lessons = new Set(lessonIds || words.map((w) => w.lessonId));
  const clozes = shuffle(CLOZES.filter((c) => lessons.has(c.lesson)));
  const qs = [];
  let i = 0;
  const nextWord = () => words[i++ % words.length];
  qs.push(makers.meaning(nextWord()));
  qs.push(makers.pinyin(nextWord()));
  qs.push(matchQ(shuffle(words).slice(0, 4)));
  if (clozes.length) qs.push(clozeQ(clozes.shift()));
  const extra = ['reverse', 'meaning', audio ? 'listen' : 'reverse', 'pinyin', 'reverse'];
  let e = 0;
  while (qs.length < n) {
    if (clozes.length && qs.length % 3 === 0) { qs.push(clozeQ(clozes.shift())); continue; }
    qs.push(makers[extra[e++ % extra.length]](nextWord()));
  }
  const [first, ...rest] = qs;
  return [first, ...shuffle(rest)];
}
