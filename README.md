# Mila's Learning Land

A bright, talking learning app for a 4-year-old. Everything is spoken aloud, so no reading is needed.

- **Counting**: tap each item and the app counts out loud with her; then pick the number. Later: "put 5 in the basket" and "find the number 7".
- **What is it?**: a big picture, she taps the microphone and says what it is (horse, banana, lion...). Without a microphone she says it out loud and taps "I said it!".
- **Letters**: find the letter, small letters, big & small, first sounds.
- **Words**: match the word to the picture, then spell it with letter tiles.
- **Tracing**: NSW Foundation formation with start dots, stroke numbers and direction arrows. Numbers, then big + small letter pairs (Aa, Bb...).
- **Adding**: add and take away with pictures (unlocks at Counting level 2).
- **Stickers**: every round of 5 wins a sticker for her sticker book.

Grown-ups: press and hold ⚙️ for 2 seconds. Levels, voice, microphone, backup file.

Files: `index.html`, `mila.js`, `sw.js`, `manifest.webmanifest`, icons. Hosted with GitHub Pages.
- **Sticker play**: drag won stickers onto a page (6 backgrounds, up to 8 pages). Tap a sticker to make it bigger/smaller, turn it, or bin it; drag it back to the tray to take it off.
- **No repeats**: each game remembers what it showed lately (across rounds) so a new round brings new things.
- **Record your voice** (Grown-ups): 282 lines in groups of 5. Read a group in one go with pauses; the app splits it into clips (`voice.js` lists the lines and stitches them into sentences). Sentences that can't be fully built from recordings use the device voice. Recordings live in IndexedDB; a voice file can be exported and the clips published to `voice/` with `voice/manifest.json` so every device uses them.
