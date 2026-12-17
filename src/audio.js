// Pronunciation audio. Uses the device's Mandarin text-to-speech voice; falls back to the host's
// speech capability when the device has no Chinese voice. Returns false when no audio is possible.
let voices = [];
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
function refreshVoices() { try { voices = synth ? synth.getVoices() : []; } catch (e) { voices = []; } }
if (synth) { refreshVoices(); synth.onvoiceschanged = refreshVoices; }

export function zhVoice() {
  if (!voices.length) refreshVoices();
  const zh = voices.filter((v) => /^zh|cmn/i.test(v.lang));
  return zh.find((v) => /zh[-_]CN/i.test(v.lang)) || zh.find((v) => !/HK|yue/i.test(v.lang)) || zh[0] || null;
}

let hostTts;
async function getHostTts() {
  if (hostTts !== undefined) return hostTts;
  try { hostTts = window.claude?.use ? await window.claude.use('tts') : null; } catch (e) { hostTts = null; }
  return hostTts;
}
if (typeof window !== 'undefined') setTimeout(() => { getHostTts(); }, 0);

export async function speak(text, { slow = false } = {}) {
  const v = zhVoice();
  if (synth && v) {
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = v; u.lang = v.lang; u.rate = slow ? 0.55 : 0.85;
      synth.speak(u);
      return true;
    } catch (e) { /* fall through */ }
  }
  const t = await getHostTts();
  if (t) {
    try { await t.speak(text, { language: 'zh-CN', rate: slow ? 0.7 : 0.9 }); return true; } catch (e) { return false; }
  }
  return false;
}

// Short sound effects for feedback, made with Web Audio.
let ctx;
export function sfx(kind) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'ok' ? [660, 880] : kind === 'done' ? [523, 659, 784, 1046] : [220, 180];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
      const t0 = ctx.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + 0.25);
    });
  } catch (e) { /* no audio */ }
}
