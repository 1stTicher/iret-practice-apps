# English at sea: how to add things

Pages (static, no login): `vocabulary/week-N/`, `speaking/`, `must-have/`, `reported-speech/`; `index.html` lists them.
Shared files: `assets/sea.css` (official palette), `assets/sea.js` (quiz, recorder, voice), `assets/vocab.js` (weekly vocabulary).

## New vocabulary week
1. Copy `vocabulary/week-1/` to `vocabulary/week-N/` and change the data inside `Vocab({...})`: 20 words with
   `id, en, ipa (General American), es, sen, use (if the sentence has the plural), opts (2 wrong words that can't fit), ring ([cx,cy,rx,ry,rotation] over a 400x300 photo), avoid (ids that could also be right)`.
2. Photos: free licence, 4:3, 720x540, WebP, named `img/<id>.webp`; write the credits.
3. Audio: `tools/audio.py` makes `audio/<id>.mp3` (word) and `audio/<id>-s.mp3` (sentence). Check it with a speech recognizer.
4. The deck drawing is optional: without `<g id="deck">` the page hides that part.
5. Add the week to `index.html` and to the student's page.

No full names, companies, vessels or prices here: this repository is public.
