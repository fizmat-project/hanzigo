// Copies stroke data for the writing characters into src/data/strokes.json
import fs from 'fs';
const chars = '你好我是人大小中国学一二三口日月水火山木天不他家'.split('');
const out = {};
for (const c of chars) { const d = JSON.parse(fs.readFileSync(`node_modules/hanzi-writer-data/${c}.json`, 'utf8')); out[c] = { strokes: d.strokes, medians: d.medians }; }
fs.writeFileSync('src/data/strokes.json', JSON.stringify(out));
console.log(Object.keys(out).length, 'chars', fs.statSync('src/data/strokes.json').size, 'bytes');
