/* Mila's Learning Land: content + question engine (no UI). */
(function (root) {
  "use strict";
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NUM_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

  // things to count: [emoji, plural, singular]
  const COUNTABLES = [
    ["🍎", "apples", "apple"], ["🍌", "bananas", "banana"], ["🍓", "strawberries", "strawberry"], ["🍭", "lollipops", "lollipop"],
    ["🍬", "lollies", "lolly"], ["🧁", "cupcakes", "cupcake"], ["🐶", "puppies", "puppy"], ["🐱", "kittens", "kitten"],
    ["🐤", "chicks", "chick"], ["🦆", "ducks", "duck"], ["🐟", "fish", "fish"], ["🦋", "butterflies", "butterfly"],
    ["⭐", "stars", "star"], ["🎈", "balloons", "balloon"], ["🌸", "flowers", "flower"], ["🐞", "ladybirds", "ladybird"],
    ["🍪", "cookies", "cookie"], ["🦄", "unicorns", "unicorn"], ["🐸", "frogs", "frog"], ["🍩", "donuts", "donut"],
    ["🐰", "bunnies", "bunny"], ["🍇", "bunches of grapes", "bunch of grapes"], ["🐢", "turtles", "turtle"], ["🍦", "ice creams", "ice cream"],
  ];

  // "What is it?" pictures by level. alts = other answers we accept.
  const TALK = {
    1: [["🐶", "dog", ["doggy", "puppy", "doggie"]], ["🐱", "cat", ["kitty", "kitten", "pussycat"]], ["🐴", "horse", ["pony", "horsey"]], ["🐮", "cow", ["moo cow"]],
        ["🐷", "pig", ["piggy", "piglet"]], ["🐑", "sheep", ["lamb"]], ["🐔", "chicken", ["hen", "chook"]], ["🦆", "duck", ["ducky"]],
        ["🐰", "rabbit", ["bunny", "bunny rabbit"]], ["🐭", "mouse", ["mice"]], ["🐐", "goat", []], ["🐸", "frog", []]],
    2: [["🍎", "apple", []], ["🍌", "banana", []], ["🍓", "strawberry", ["strawberries"]], ["🍇", "grapes", ["grape"]],
        ["🍊", "orange", ["mandarin"]], ["🍉", "watermelon", ["melon"]], ["🍍", "pineapple", []], ["🍐", "pear", []],
        ["🍒", "cherries", ["cherry"]], ["🥕", "carrot", []], ["🌽", "corn", ["sweet corn", "corn cob"]], ["🎂", "cake", ["birthday cake"]],
        ["🍦", "ice cream", ["icecream", "ice-cream"]], ["🍭", "lollipop", ["lolly", "lolly pop"]], ["🍪", "cookie", ["biscuit"]]],
    3: [["🦁", "lion", []], ["🐯", "tiger", []], ["🐘", "elephant", []], ["🐵", "monkey", []], ["🦒", "giraffe", []],
        ["🦓", "zebra", []], ["🐻", "bear", ["teddy bear"]], ["🐼", "panda", ["panda bear"]], ["🦘", "kangaroo", ["roo"]],
        ["🐨", "koala", ["koala bear"]], ["🐧", "penguin", []], ["🦉", "owl", []], ["🐍", "snake", []], ["🐢", "turtle", ["tortoise"]]],
    4: [["🚗", "car", []], ["🚌", "bus", []], ["🚂", "train", ["choo choo"]], ["✈️", "plane", ["aeroplane", "airplane", "aeroplane"]],
        ["⛵", "boat", ["sailboat", "ship"]], ["🚲", "bike", ["bicycle"]], ["⚽", "ball", ["soccer ball", "football"]], ["🏠", "house", ["home"]],
        ["🌳", "tree", []], ["☀️", "sun", ["sunshine"]], ["🌙", "moon", []], ["🌈", "rainbow", []], ["☂️", "umbrella", []],
        ["🎈", "balloon", []], ["🧸", "teddy", ["teddy bear", "bear"]], ["👟", "shoe", ["shoes", "sneaker"]], ["📚", "books", ["book"]]],
    5: [["🐳", "whale", []], ["🐬", "dolphin", []], ["🐙", "octopus", []], ["🦀", "crab", []], ["🦈", "shark", []],
        ["🐊", "crocodile", ["alligator", "croc"]], ["🦛", "hippo", ["hippopotamus"]], ["🦔", "hedgehog", []], ["🦩", "flamingo", []],
        ["🦜", "parrot", []], ["🐝", "bee", ["bumblebee", "bumble bee"]], ["🐌", "snail", []], ["🦕", "dinosaur", ["dino"]], ["🚒", "fire truck", ["fire engine", "firetruck"]],
        ["🚀", "rocket", ["spaceship"]], ["🚁", "helicopter", []]],
  };
  const TALK_TOPIC = { 1: "farm animals and pets", 2: "fruit and treats", 3: "wild animals", 4: "things around us", 5: "tricky ones" };

  // letters: [letter, word, emoji, how it sits]
  const ABC = [
    ["A", "apple", "🍎"], ["B", "ball", "⚽"], ["C", "cat", "🐱"], ["D", "dog", "🐶"], ["E", "egg", "🥚"], ["F", "fish", "🐟"],
    ["G", "grapes", "🍇"], ["H", "horse", "🐴"], ["I", "ice cream", "🍦"], ["J", "juice", "🧃"], ["K", "kite", "🪁"], ["L", "lion", "🦁"],
    ["M", "moon", "🌙"], ["N", "nose", "👃"], ["O", "octopus", "🐙"], ["P", "pig", "🐷"], ["Q", "queen", "👸"], ["R", "rainbow", "🌈"],
    ["S", "sun", "☀️"], ["T", "tiger", "🐯"], ["U", "umbrella", "☂️"], ["V", "violin", "🎻"], ["W", "whale", "🐳"], ["X", "fox", "🦊"],
    ["Y", "yo-yo", "🪀"], ["Z", "zebra", "🦓"],
  ];
  const ABC_OF = Object.fromEntries(ABC.map(r => [r[0], r]));
  // more pictures per letter so the same letter doesn't always show the same thing
  const ABC_MORE = { A: [["ant", "🐜"], ["avocado", "🥑"]], B: [["banana", "🍌"], ["bear", "🐻"], ["bus", "🚌"]], C: [["car", "🚗"], ["cake", "🎂"], ["cow", "🐮"]],
    D: [["duck", "🦆"], ["donut", "🍩"], ["dinosaur", "🦕"]], E: [["elephant", "🐘"]], F: [["frog", "🐸"], ["flower", "🌸"]], G: [["goat", "🐐"], ["giraffe", "🦒"], ["guitar", "🎸"]],
    H: [["hat", "👒"], ["house", "🏠"]], I: [["island", "🏝️"]], J: [["jeans", "👖"]], K: [["koala", "🐨"], ["kangaroo", "🦘"], ["key", "🔑"]],
    L: [["lemon", "🍋"], ["leaf", "🍃"], ["lollipop", "🍭"]], M: [["monkey", "🐵"], ["mouse", "🐭"], ["milk", "🥛"]], N: [["nut", "🥜"], ["noodles", "🍜"]],
    O: [["orange", "🍊"]], P: [["penguin", "🐧"], ["panda", "🐼"], ["pizza", "🍕"]], R: [["rabbit", "🐰"], ["robot", "🤖"], ["rocket", "🚀"]],
    S: [["snake", "🐍"], ["star", "⭐"], ["strawberry", "🍓"]], T: [["tree", "🌳"], ["train", "🚂"], ["turtle", "🐢"]], U: [["unicorn", "🦄"]],
    V: [["van", "🚐"], ["volcano", "🌋"]], W: [["watermelon", "🍉"], ["wolf", "🐺"]], X: [["box", "📦"]] };
  const wordFor = L => { L = L.toUpperCase(); const opts = [[ABC_OF[L][1], ABC_OF[L][2]], ...(ABC_MORE[L] || [])]; return opts[Math.floor(Math.random() * opts.length)]; };
  const letterLine = (L, w) => { L = L.toUpperCase(); w = w || ABC_OF[L][1]; return L === "X" ? `X. ${w[0].toUpperCase() + w.slice(1)} ends with X!` : `${L} is for ${w}`; };

  // spelling words
  const WORDS3 = [["cat", "🐱"], ["dog", "🐶"], ["pig", "🐷"], ["sun", "☀️"], ["bus", "🚌"], ["cup", "☕"], ["bed", "🛏️"], ["fox", "🦊"],
    ["hen", "🐔"], ["ant", "🐜"], ["bee", "🐝"], ["cow", "🐮"], ["egg", "🥚"], ["car", "🚗"], ["owl", "🦉"], ["bat", "🦇"], ["box", "📦"], ["hat", "👒"]];
  const WORDS4 = [["fish", "🐟"], ["frog", "🐸"], ["duck", "🦆"], ["ball", "⚽"], ["cake", "🎂"], ["star", "⭐"], ["tree", "🌳"], ["moon", "🌙"],
    ["bear", "🐻"], ["ship", "🚢"], ["milk", "🥛"], ["kite", "🪁"], ["lion", "🦁"], ["boat", "⛵"]];

  const ACTS = {
    count: { name: "Counting", icon: "🔢", color: "#ff5fa2", max: 4, levels: ["1 to 5", "Up to 10", "Give me some", "Find the number"] },
    talk: { name: "What is it?", icon: "🦁", color: "#ff9f1c", max: 5, levels: ["Farm & pets", "Fruit & treats", "Wild animals", "Things around us", "Tricky ones"] },
    letters: { name: "Letters", icon: "🔤", color: "#2ec4b6", max: 5, levels: ["Find A to M", "Find A to Z", "Small letters", "Big & small", "First sounds"] },
    words: { name: "Words", icon: "📖", color: "#7b5cff", max: 4, levels: ["Match the word", "Spell (with help)", "Spell it", "Longer words"] },
    trace: { name: "Tracing", icon: "✏️", color: "#3a86ff", max: 2, levels: ["Numbers", "Letters Aa"] },
    maths: { name: "Adding", icon: "➕", color: "#06d6a0", max: 5, levels: ["Add to 5", "Add to 10", "Take away to 5", "Take away to 10", "Mix it up"] },
  };

  function newState(name = "Mila") {
    const skills = {}; Object.keys(ACTS).forEach(k => skills[k] = { level: 1, rounds: [], plays: 0 });
    return { v: 1, app: "mila", name, stars: 0, stickers: [], skills, traced: {}, talked: {}, created: Date.now(), days: {},
      settings: { voiceName: "", mic: true, sound: true, showWords: true, unlockAll: false } };
  }

  // ---------- question makers ----------
  function choicesAround(n, k, lo, hi) {
    const s = new Set([n]); let guard = 0;
    while (s.size < k && guard++ < 200) { const d = n + (rnd(5) - 2) || n + 1; if (d >= lo && d <= hi) s.add(d); }
    for (let x = lo; s.size < k && x <= hi; x++) s.add(x);
    return shuffle([...s]);
  }
  function makeCount(level) {
    const it = pick(COUNTABLES);
    if (level <= 2) {
      const hi = [5, 10][level - 1], lo = level === 2 ? 3 : 1, n = lo + rnd(hi - lo + 1);
      return { kind: "count", item: it, n, choices: choicesAround(n, 3, 1, hi), dots: level === 1,
        say: `How many ${it[1]}? Tap them to count!`, sayShort: `How many ${it[1]}?` };
    }
    if (level === 3) {
      const n = 2 + rnd(7), total = Math.min(10, n + 2 + rnd(3));
      return { kind: "give", item: it, n, total, say: `Put ${NUM_WORDS[n]} ${n === 1 ? it[2] : it[1]} in the basket!`, sayShort: `Put ${NUM_WORDS[n]} in the basket.` };
    }
    const n = 1 + rnd(10);
    return { kind: "findnum", n, choices: choicesAround(n, 4, 0, 10), say: `Find the number ${NUM_WORDS[n]}!`, sayShort: `Find ${NUM_WORDS[n]}.` };
  }
  function makeTalk(level, recent = []) {
    const pool = TALK[level].filter(t => !recent.includes(t[1]));
    const t = pick(pool.length ? pool : TALK[level]);
    return { kind: "talk", emoji: t[0], word: t[1], alts: t[2], say: "What is this? Tap the microphone and say it!", sayShort: "What is this?" };
  }
  function makeLetters(level) {
    if (level <= 3) {
      const set = level === 1 ? ABC.slice(0, 13) : ABC; const r = pick(set);
      const lower = level === 3; const L = lower ? r[0].toLowerCase() : r[0];
      const others = shuffle(set.filter(x => x !== r)).slice(0, level === 1 ? 2 : 3).map(x => lower ? x[0].toLowerCase() : x[0]);
      const w = wordFor(r[0]);
      return { kind: "letter", target: L, choices: shuffle([L, ...others]), pic: w[1], say: `Find the ${lower ? "small " : ""}letter ${r[0]}. ${letterLine(r[0], w[0])}!`, sayShort: `Find ${r[0]}.` };
    }
    if (level === 4) {
      const r = pick(ABC);
      if (Math.random() < 0.4) { const others = shuffle(ABC.filter(x => x !== r)).slice(0, 3).map(x => x[0]);
        return { kind: "letter", target: r[0], show: r[0].toLowerCase(), choices: shuffle([r[0], ...others]), say: `This is small ${r[0]}. Find the big ${r[0]}!`, sayShort: `Find big ${r[0]}.` }; }
      const others = shuffle(ABC.filter(x => x !== r)).slice(0, 3).map(x => x[0].toLowerCase());
      return { kind: "letter", target: r[0].toLowerCase(), show: r[0], choices: shuffle([r[0].toLowerCase(), ...others]), say: `This is big ${r[0]}. Find the small ${r[0]}!`, sayShort: `Find small ${r[0]}.` };
    }
    const r = pick(ABC.filter(x => x[0] !== "X")), others = shuffle(ABC.filter(x => x !== r)).slice(0, 3).map(x => x[0]), w = wordFor(r[0]);
    return { kind: "letter", target: r[0], choices: shuffle([r[0], ...others]), pic: w[1], picOnly: true, say: `What sound does ${w[0]} start with? ${w[0]}. Find the first letter!`, sayShort: `${w[0]} starts with...` };
  }
  function makeWords(level) {
    if (level === 1) {
      const w = pick(WORDS3), others = shuffle(WORDS3.filter(x => x !== w)).slice(0, 2).map(x => x[0]);
      return { kind: "wordmatch", word: w[0], emoji: w[1], choices: shuffle([w[0], ...others]), say: `Which word says ${w[0]}?`, sayShort: `Find ${w[0]}.` };
    }
    const w = pick(level === 4 ? WORDS4 : WORDS3);
    const extra = level >= 3 ? [pick("abcdefghijklmnoprstuw".split("").filter(c => !w[0].includes(c)))] : [];
    return { kind: "spell", word: w[0], emoji: w[1], guide: level === 2, tiles: shuffle([...w[0].split(""), ...extra]),
      say: `Spell ${w[0]}! ${w[0].split("").join(", ")}.`, sayShort: `Spell ${w[0]}.` };
  }
  function makeMaths(level) {
    const it = pick(COUNTABLES);
    const take = level === 3 || level === 4 || (level === 5 && Math.random() < 0.5);
    const hi = level === 1 || level === 3 ? 5 : 10;
    if (!take) {
      const a = 1 + rnd(hi - 1), b = 1 + rnd(hi - a);
      return { kind: "add", item: it, a, b, n: a + b, choices: choicesAround(a + b, 3, 1, hi),
        say: `${NUM_WORDS[a]} ${a === 1 ? it[2] : it[1]}, and ${NUM_WORDS[b]} more. How many altogether?`, sayShort: `${a} add ${b}?` };
    }
    const a = 2 + rnd(hi - 1), b = 1 + rnd(a - 1);
    return { kind: "take", item: it, a, b, n: a - b, choices: choicesAround(a - b, 3, 0, hi),
      say: `${NUM_WORDS[a]} ${it[1]}. ${NUM_WORDS[b]} go away. How many are left?`, sayShort: `${a} take away ${b}?` };
  }
  const TRACE_SETS = { 1: "1234567890".split(""), 2: ABC.map(r => r[0]) };
  function makeTrace(level, traced) {
    const set = TRACE_SETS[level], done = g => level === 1 ? traced[g] : traced[g] && traced[g.toLowerCase()];
    const todo = set.filter(g => !done(g)); const g = todo.length ? todo[0] : pick(set);
    if (level === 1) return { kind: "trace", glyphs: [g], n: +g, say: `Trace the number ${NUM_WORDS[+g]}! Start at the green dot.`, sayShort: NUM_WORDS[+g] };
    const w = wordFor(g);
    return { kind: "trace", glyphs: [g, g.toLowerCase()], n: null, pic: w[1], say: `Trace big ${g}, then small ${g}. ${letterLine(g, w[0])}! Start at the green dot.`, sayShort: `${g} ${g.toLowerCase()}` };
  }
  function make1(act, level, ctx) {
    return act === "count" ? makeCount(level) : act === "talk" ? makeTalk(level, ctx.recent || []) : act === "letters" ? makeLetters(level)
      : act === "words" ? makeWords(level) : act === "maths" ? makeMaths(level) : makeTrace(level, ctx.traced || {});
  }
  // what makes two questions "the same" for a 4-year-old
  function qKey(q) {
    if (q.kind === "talk" || q.kind === "wordmatch" || q.kind === "spell") return q.word;
    if (q.kind === "letter") return q.target.toUpperCase();
    if (q.kind === "count" || q.kind === "give") return q.item[0];
    if (q.kind === "findnum") return "n" + q.n;
    if (q.kind === "add" || q.kind === "take") return q.kind + q.a + "," + q.b;
    return null;
  }
  // ctx.recent = keys used lately (kept across rounds). Avoid them, and also avoid the same picture/number twice running.
  function make(act, level, ctx = {}) {
    const recent = ctx.recent || [], last = ctx.last || null;
    let best = null, bestAge = -1;
    for (let t = 0; t < 60; t++) {
      const q = make1(act, level, ctx), k = qKey(q);
      if (k === null) return q;
      const sameAsLast = last && ((q.item && last.item && q.item[0] === last.item[0]) || (q.n != null && q.n === last.n && q.kind === last.kind));
      const at = recent.lastIndexOf(k), age = at < 0 ? 1e9 : recent.length - at;
      if (age === 1e9 && !sameAsLast) return q;
      const score = age - (sameAsLast ? 1000 : 0);
      if (score > bestAge) { best = q; bestAge = score; }
    }
    return best;
  }
  const remember = (list, q, max = 30) => { const k = qKey(q); if (k !== null) { list.push(k); if (list.length > max) list.splice(0, list.length - max); } return list; };

  // round result -> level change
  function finishRound(S, act, correct, total) {
    const sk = S.skills[act]; sk.plays++; sk.rounds = (sk.rounds || []).concat([correct / total]).slice(-3);
    const r = sk.rounds, max = ACTS[act].max; let change = 0;
    if (r.length >= 2 && r.slice(-2).every(x => x >= 0.8) && sk.level < max) { sk.level++; sk.rounds = []; change = 1; }
    else if (r.length >= 2 && r.slice(-2).every(x => x < 0.4) && sk.level > 1) { sk.level--; sk.rounds = []; change = -1; }
    return change;
  }

  // speech matching for "What is it?"
  const norm = s => (s || "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  function heardMatch(transcripts, word, alts) {
    const targets = [word, ...alts].map(norm);
    return transcripts.some(t => { const n = " " + norm(t) + " "; return targets.some(w => n.includes(" " + w + " ") || n.includes(" " + w + "s ") || n.includes(" a " + w) ); });
  }

  const STICKERS = ["🦄", "🌈", "🐶", "🐱", "🦋", "🌸", "🍭", "🧁", "🐬", "🦊", "🐼", "🐨", "🦁", "🐯", "🐸", "🐧", "🐙", "🦀", "🐝", "🐞",
    "🍓", "🍉", "🍩", "🍦", "🎈", "🎀", "👑", "💎", "⭐", "🌙", "☀️", "🚀", "🎠", "🏰", "🧚", "🧜‍♀️", "🦕", "🐳", "🦩", "🌻"];
  const STICKER_NAMES = { "🦄": "unicorn", "🌈": "rainbow", "🐶": "puppy", "🐱": "kitten", "🦋": "butterfly", "🌸": "flower", "🍭": "lollipop", "🧁": "cupcake", "🐬": "dolphin", "🦊": "fox",
    "🐼": "panda", "🐨": "koala", "🦁": "lion", "🐯": "tiger", "🐸": "frog", "🐧": "penguin", "🐙": "octopus", "🦀": "crab", "🐝": "bee", "🐞": "ladybird", "🍓": "strawberry", "🍉": "watermelon",
    "🍩": "donut", "🍦": "ice cream", "🎈": "balloon", "🎀": "bow", "👑": "crown", "💎": "diamond", "⭐": "star", "🌙": "moon", "☀️": "sun", "🚀": "rocket", "🎠": "carousel", "🏰": "castle",
    "🧚": "fairy", "🧜‍♀️": "mermaid", "🦕": "dinosaur", "🐳": "whale", "🦩": "flamingo", "🌻": "sunflower" };

  const API = { ACTS, COUNTABLES, TALK, TALK_TOPIC, ABC, ABC_MORE, WORDS3, WORDS4, STICKERS, STICKER_NAMES, NUM_WORDS, TRACE_SETS,
    newState, make, qKey, remember, finishRound, heardMatch, letterLine, shuffle, pick, rnd };
  if (typeof module !== "undefined") module.exports = API; else root.ML = API;
})(this);
