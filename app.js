/* =====================================================================
   Χριστουγεννιάτικη κάρτα «Κρυστάλλινη χιονονιφάδα» (απλό HTML/CSS/JS).
   Πάτημα στη χιονονιφάδα → μισό γύρισμα + καμπανάκι → λευκή λάμψη →
   κάρτα: μπάλες από πάνω δεξιά, δώρα στη βάση, «Καλά Χριστούγεννα!»
   με ασημί λάμψη (~4 δευτ.), μετά το γράμμα λέξη-λέξη με την κύλιση.
   Τα κείμενα είναι ίδια με την κάρτα-φάκελο (xmas-envelope-card).

   👉 Τα κείμενα αλλάζουν ΜΟΝΟ στο CONFIG εδώ πάνω.
   ===================================================================== */

const CONFIG = {
  greeting: ['Καλά', 'Χριστούγεννα!'],
  salutation: 'Στους ανθρώπους που χαίρομαι που έχω στη ζωή μου,',
  paragraphs: [
    'Αυτά τα Χριστούγεννα θέλω να σας πω ένα ευχαριστώ που συχνά μένει ανείπωτο. Για μια κουβέντα που μου έκανε καλό, για ένα γέλιο που μου άλλαξε τη μέρα, για τις φορές που με ρωτήσατε πώς είμαι και περιμένατε στ’ αλήθεια να ακούσετε την απάντηση. Μερικά από αυτά μπορεί να τα έχετε ξεχάσει. Εγώ τα θυμάμαι ακόμα.',
    'Για τη νέα χρονιά, σας εύχομαι υγεία, λίγη περισσότερη ηρεμία και ανθρώπους με τους οποίους μπορείτε να είστε ο εαυτός σας, ακόμα και στις δύσκολες μέρες. Κι όταν κάποιος σας κάνει καλό, να του το λέτε. Μπορεί να είναι η πρώτη φορά που μαθαίνει πόσο πολύ σήμαινε για εσάς κάτι που έκανε τόσο απλά.',
  ],
  closing: 'Καλά Χριστούγεννα και καλή χρονιά, με όλη μου την αγάπη.',
  signature: 'Η Κωνσταντίνα σας',
};

/* ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const wait = ms => new Promise(r => setTimeout(r, RM ? Math.min(ms, 150) : ms));

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

/* ---------------- κείμενα ---------------- */
function words(el, text) {
  el.textContent = '';
  text.split(/\s+/).forEach((w, i, a) => {
    const s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s);
    if (i < a.length - 1) el.appendChild(document.createTextNode(' '));
  });
}
function applyTexts() {
  const g = $('.greet');
  g.setAttribute('aria-label', CONFIG.greeting.join(' '));
  CONFIG.greeting.forEach(line => {
    const ln = document.createElement('span'); ln.className = 'ln'; ln.setAttribute('aria-hidden', 'true');
    [...line].forEach(c => { const ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = c; ln.appendChild(ch); });
    g.appendChild(ln);
  });
  $('.sal').textContent = CONFIG.salutation;
  const letter = $('#letter');
  CONFIG.paragraphs.forEach(p => { const el = document.createElement('p'); el.className = 'wl'; words(el, p); letter.appendChild(el); });
  words($('.close'), CONFIG.closing);
  $('.sig').textContent = CONFIG.signature;
}

/* ---------------- χιόνι (μικρές χιονονιφάδες από το φύλλο) ---------------- */
const FLAKES = ['flake-pearl', 'flake-filigree', 'flake-frost', 'flake-thin', 'flake-double', 'flake-crystal'];
function snow() {
  if (RM) return;
  const n = innerWidth < 700 ? 16 : 26;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div');
    p.className = 'flake';
    p.style.cssText = `--x:${rnd(-4, 100)}vw;--s:${rnd(14, 36)}px;--d:${rnd(14, 26)}s;--dl:${rnd(-26, 0)}s;--r:${rnd(5, 10)}s;--sw:${rnd(-10, 10)}vw;--o:${rnd(.5, .9)}`;
    p.innerHTML = `<img src="img/${FLAKES[i % FLAKES.length]}.webp" alt="">`;
    $('#snow').appendChild(p);
  }
}

/* ---------------- απαλό καμπανάκι (Web Audio, χωρίς αρχείο) ---------------- */
let ac;
function chime() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime + 0.02, out = ac.createGain();
    out.gain.value = 0.5; out.connect(ac.destination);
    // δύο απαλά χτυπήματα: B6 και E7, με μη-αρμονικές συχνότητες καμπάνας
    [[1975.5, 0], [2637, 0.32]].forEach(([f, d]) => {
      [[1, .5, 3.2], [2.76, .18, 1.6], [5.4, .08, .8], [0.5, .12, 2.4]].forEach(([m, a, len]) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = t0 + d;
        o.type = 'sine'; o.frequency.value = f * m;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.05);
      });
    });
  } catch (e) { /* χωρίς ήχο */ }
}

/* ---------------- μουσική: «We Wish You a Merry Christmas» σε κουτί μουσικής ---------------- */
const music = $('#music');
let muted = false, fadeT;
function fadeTo(v, ms) {
  clearInterval(fadeT); const from = music.volume, t0 = performance.now();
  fadeT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms);
    music.volume = from + (v - from) * k; if (k >= 1) clearInterval(fadeT); }, 40);
}
function startMusic() {
  music.currentTime = 0; music.volume = 0;
  const p = music.play(); if (p) p.then(() => fadeTo(0.8, 2000)).catch(() => {});
}
$('#mute').addEventListener('click', () => {
  muted = !muted; $('#mute').classList.toggle('off', muted);
  if (muted) music.pause(); else { music.play().catch(() => {}); fadeTo(0.8, 800); }
});
// η μουσική σταματά όταν ο επισκέπτης φεύγει από τη σελίδα (άλλη καρτέλα/εφαρμογή/παράθυρο, κλείσιμο)
// και συνεχίζει όταν επιστρέψει
function leave() { clearInterval(fadeT); music.pause(); }
function back() {
  if (!opened || muted || document.hidden || !document.hasFocus()) return;
  music.volume = 0; music.play().then(() => fadeTo(0.8, 900)).catch(() => {});
}
document.addEventListener('visibilitychange', () => (document.hidden ? leave() : back()));
addEventListener('pagehide', leave);
addEventListener('blur', leave);
addEventListener('focus', back);
addEventListener('pageshow', back);

/* ---------------- αποκάλυψη (~4 δευτ. μετά το πάτημα) ---------------- */
let opened = false;
async function open() {
  if (opened) return; opened = true;
  const btn = $('#open'), flash = $('#flash');
  flash.hidden = false;
  startMusic();                                            // μέσα στο πάτημα (για iPhone)
  btn.classList.add('turn');                               // 0.00 μισό γύρισμα
  await wait(150); chime();                                // 0.15 καμπανάκι
  await wait(650); flash.classList.add('spread');          // 0.80 η λάμψη απλώνεται
  await wait(800);                                         // 1.60 πίσω από τη λάμψη: η κάρτα
  $('#intro').classList.add('gone');
  document.body.classList.add('revealed');
  flash.classList.remove('spread'); flash.classList.add('melt');   // η λάμψη υποχωρεί
  await wait(250); $('.baubles').classList.add('drop');    // 1.85 οι μπάλες κατεβαίνουν
  await wait(350);                                         // 2.20 το κείμενο σχηματίζεται
  const chars = $$('.greet .ch');
  chars.forEach((c, i) => setTimeout(() => c.classList.add('on'), RM ? 0 : i * 45));
  await wait(chars.length * 45 + 650);                     // ~3.6
  $('.greet').classList.add('shine');                      // η τελευταία ασημί λάμψη
  $('.sal').classList.add('on');
  await wait(900);
  $('#intro').hidden = true;
  flash.hidden = true;                                     // κανένα στρώμα πάνω από την κάρτα όταν κυλάει
  document.body.classList.remove('locked');
  $('.cue').classList.add('on');
  $('#mute').classList.add('on');
  watchLetter();
}

/* ---------------- γράμμα: λέξη-λέξη όταν φανεί ---------------- */
function revealWords(el, then) {
  const ws = $$('.w', el); let t = 0;
  ws.forEach(w => {
    setTimeout(() => w.classList.add('on'), RM ? 0 : t);
    t += 85 + (/[.!;]$/.test(w.textContent) ? 260 : /[,·]$/.test(w.textContent) ? 120 : 0);
  });
  if (then) setTimeout(then, RM ? 0 : t + 300);
}
function watchLetter() {
  const queue = [...$$('#letter .wl'), $('.close')];
  let busy = false, i = 0;
  const visible = el => el.getBoundingClientRect().top < innerHeight * 0.88;
  const step = () => {
    if (busy) return;
    if (i >= queue.length) { finale(); removeEventListener('scroll', step); return; }
    if (!visible(queue[i])) return;
    busy = true;
    revealWords(queue[i++], () => { busy = false; step(); });
  };
  addEventListener('scroll', step, { passive: true });
  step();
}
function finale() {
  setTimeout(() => $('.sig').classList.add('on'), RM ? 0 : 600);
  setTimeout(() => { $('.bells').classList.add('on'); $('.replay').classList.add('on'); $('.doura-sign').classList.add('on'); }, RM ? 0 : 1600);
}

/* ---------------- ξεκίνημα ---------------- */
applyTexts();
snow();
$('#open').addEventListener('click', open);
$('.cue').addEventListener('click', () => $('#letter').scrollIntoView({ behavior: 'smooth' }));
$('.replay').addEventListener('click', restart);

/* ---------------- «Από την αρχή»: χωρίς επαναφόρτωση ----------------
   Ένα απαλό πέπλο σκεπάζει τη σελίδα, όλα επανέρχονται από κάτω του,
   και το πέπλο φεύγει αποκαλύπτοντας πάλι τη χιονονιφάδα. */
async function restart() {
  const veil = $('#veil');
  veil.classList.add('on');
  fadeTo(0, 600);
  await wait(650);
  music.pause(); music.currentTime = 0;
  document.body.classList.add('no-anim', 'locked');
  document.body.classList.remove('revealed');
  scrollTo(0, 0);
  ['.cue', '#mute', '.sal', '.sig', '.bells', '.replay', '.doura-sign', '.greet .ch', '.w']
    .forEach(sel => $$(sel).forEach(el => el.classList.remove('on')));
  $('.greet').classList.remove('shine');
  $('.baubles').classList.remove('drop');
  $('#open').classList.remove('turn');
  $('#flash').classList.remove('spread', 'melt');
  const intro = $('#intro'); intro.hidden = false; intro.classList.remove('gone');
  void document.body.offsetHeight;                         // εφαρμογή χωρίς transitions
  document.body.classList.remove('no-anim');
  opened = false;
  await wait(120);
  veil.classList.remove('on');
}
