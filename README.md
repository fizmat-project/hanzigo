# HanziGo — Learn Chinese. One Step at a Time.

Mobile-first React app for learning beginner Mandarin (English UI).

## Run
    npm install
    npm run dev      # local dev server
    npm run build    # single-file build in dist/index.html (open directly in a browser)

## What's inside
- 20 lessons in 4 categories (Basics, Everyday Life, Communication, Grammar), 144 words with Pinyin, examples and notes — `src/data/lessons.js`
- Quizzes: multiple choice, match the words, complete the sentence, Pinyin recognition, listening — `src/quiz.js`
- Stroke-order writing for 24 characters (Hanzi Writer + Make Me a Hanzi data, bundled) — `src/screens/Writing.jsx`
- Tones guide and trainer, pronunciation playback (device Mandarin TTS) and self-recording (when a mic is allowed)
- Progress: streaks, weekly chart, activity calendar, vocabulary growth, 8 achievements
- Persistence in localStorage (plus a private per-user copy when hosted as a Claude artifact); backup code export/restore
