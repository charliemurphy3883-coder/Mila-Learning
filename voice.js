/* Mila's Learning Land: a grown-up's recorded voice.
   The app speaks by stitching recorded lines together. Any sentence it can't fully build from recordings
   is spoken by the device voice instead (never half and half). */
(function (root) {
  "use strict";
  const ML = root.ML || (typeof require !== "undefined" ? require("./mila.js") : null);
  const DIGITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

  // text -> tokens; "." "!" "?" become a pause marker "|", "," a short pause ","
  function tokens(text) {
    const out = [];
    String(text).toLowerCase().replace(/[’‘]/g, "'").replace(/-/g, " ").replace(/[a-z0-9']+|[.!?…]+|,/g, m => {
      if (/^[.!?…]+$/.test(m)) { if (out.length && out[out.length - 1] !== "|") out.push("|"); }
      else if (m === ",") { if (out.length && out[out.length - 1] !== "|") out.push(","); }
      else { m = m.replace(/'/g, ""); if (m === "icecream") { out.push("ice"); m = "cream"; } else if (m === "firetruck") { out.push("fire"); m = "truck"; } if (/^\d+$/.test(m)) m = DIGITS[+m] || m; if (m) out.push(m); }
      return m;
    });
    return out;
  }
  const keyOf = text => tokens(text).filter(t => t !== "|" && t !== ",").join(" ");

  /* ---- what to record, in groups of 5 ---- */
  const uniq = a => [...new Set(a)];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function build() {
    const sec = [];
    const add = (title, lines) => sec.push({ title, lines: uniq(lines) });
    add("Cheering", ["Yay! Well done!", "Woohoo! You did it!", "Super star!", "Amazing!", "Brilliant!", "Hooray!", "Great job, Mila!", "You're so clever!", "Try again!", "Hmm, not quite! Try again!"]);
    add("Numbers", DIGITS.slice(0, 13).map(cap));
    add("Counting", ["How many", "Tap them to count!", "Let's count together!", "So how many", "are there?", "Put", "in the basket!", "Put more in!", "Take some out.", "Too many!",
      "Back out!", "Let's count the basket.", "Now", "That's", "We need", "Find the number", "Find", "Tap", "Keep practising your counting to unlock adding! You're nearly there."]);
    add("Things to count", ML.COUNTABLES.flatMap(c => [cap(c[1]), cap(c[2])]));
    add("Adding and taking away", ["and", "more.", "How many altogether?", "go away.", "How many are left?", "Let's count the ones that are left!", "add", "take away"]);
    add("Letter names", ML.ABC.map(r => r[0]));
    add("Letters", ["Find the letter", "Find the small letter", "Find the big", "Find the small", "Find big", "Find small", "This is big", "This is small", "is for", "ends with X!",
      "What sound does", "start with?", "starts with", "Find the first letter!", "Oops! Look at the first letter. Try again!"]);
    const letterWords = uniq(ML.ABC.map(r => r[1]).concat(...Object.values(ML.ABC_MORE).map(a => a.map(w => w[0]))));
    add("Letter pictures", letterWords.map(cap));
    add("What is it?", ["What is this?", "What is this? Tap the microphone and say it!", "It's a", "Can you say", "Tap the microphone and say it nice and loud!",
      "I can't hear you right now. Say it out loud, then tap the pink button!", "It starts with the letter", "Now you say it!"]);
    const talkWords = uniq([].concat(...Object.values(ML.TALK).map(l => l.map(t => t[1]))));
    add("Pictures", talkWords.map(cap));
    add("Spelling", ["Which word says", "Spell", "Not", ...ML.WORDS3.map(w => cap(w[0])), ...ML.WORDS4.map(w => cap(w[0]))]);
    add("Tracing", ["Trace the number", "Start at the green dot.", "Start at the green dot and follow the arrows!", "Trace big", "then small", "Big", "and small", "Great big", "Now small"]);
    add("Stickers", ["Well done", "Mila", "Hi", "You won a", "sticker!", "And you went up a level!", "Stick your new", "on the page!", "Drag your stickers onto the page!", "A new page!",
      "You have", "stickers! Tap one!", "Play a game to win your first sticker!", ...Object.values(ML.STICKER_NAMES).map(cap)]);
    add("Sticker pages", ["Paper", "Garden", "Sea", "Space", "Pink spots", "Beach"]);
    add("Hello", ["Welcome to your Learning Land! What shall we play today?", "I'm Sparkle the unicorn! Tap a picture to play!"]);
    // a line only needs recording once: drop repeats of an earlier key
    const seen = new Set(), groups = [];
    sec.forEach(s => {
      const lines = s.lines.filter(l => { const k = keyOf(l); if (!k || seen.has(k)) return false; seen.add(k); return true; });
      for (let i = 0; i < lines.length; i += 5) groups.push({ title: s.title, lines: lines.slice(i, i + 5).map(t => ({ text: t, key: keyOf(t) })) });
    });
    groups.forEach((g, i) => { g.id = i; if (g.title === (groups[i - 1] || {}).title) g.part = ((groups[i - 1].part || 1) + 1); else if ((groups[i + 1] || {}).title === g.title) g.part = 1; });
    return groups;
  }
  const GROUPS = build();
  const ALL_KEYS = new Set(GROUPS.flatMap(g => g.lines.map(l => l.key)));
  const MAXN = Math.max(...[...ALL_KEYS].map(k => k.split(" ").length));

  // cover the sentence with recorded lines, longest first. Returns [key | {pause:ms}] or null if any word is missing.
  function plan(text, has) {
    const t = tokens(text), out = []; let i = 0;
    while (i < t.length) {
      if (t[i] === "|") { out.push({ pause: 260 }); i++; continue; }
      if (t[i] === ",") { out.push({ pause: 130 }); i++; continue; }
      let found = null;
      for (let n = MAXN; n >= 1 && !found; n--) {
        // a recorded line can span a comma/full stop inside it (e.g. "What is this? Tap the microphone…")
        let j = i, words = [];
        while (j < t.length && words.length < n) { if (t[j] !== "|" && t[j] !== ",") words.push(t[j]); else if (!words.length) break; j++; }
        if (words.length < n) continue;
        const k = words.join(" ");
        if (has(k)) found = [k, j];
      }
      if (!found) return null;
      out.push(found[0]); i = found[1];
    }
    while (out.length && out[out.length - 1].pause) out.pop();
    return out;
  }
  const API = { tokens, keyOf, GROUPS, ALL_KEYS, plan };
  if (typeof module !== "undefined") module.exports = API; else root.MV = API;
})(this);
