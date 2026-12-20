'use strict';
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s)),
  main = $('main'),
  dialog = $('dialog');
const icons = {
  map: '<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17"/>',
  practice: '<path d="m13 2-10 12h7l-1 8 12-13h-9z"/>',
  exam: '<path d="M8 5H5v17h14V5h-3M9 2h6v5H9zM8 12h8M8 16h5"/>',
  stats: '<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v6m-5 1h10"/>',
  mute: '<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
  sound: '<path d="M11 4 5 9H2v6h3l6 5zM15 9q3 3 0 6m3-10q7 7 0 14"/>',
  arrow: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  back: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  plane: '<path fill="currentColor" stroke-width="1" d="M22 2 2 10l8 3 3 8zM10 13 22 2"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  bulb: '<path d="M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 22h4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  star: '<path d="m12 2 3 6.3 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1z"/>',
  flame:
    '<path fill="#ff712a" stroke="#ef501d" d="M11 2C17 5 15 10 17 10L19 7C26 23 7 26 4 16Q2 12 7 7L8 11Q12 8 11 2Z"/><path fill="#ffdb46" stroke="none" d="M12 12Q20 22 12 22Q5 20 12 12"/>',
};
const I = (n, c = '') =>
  '<svg aria-hidden="true" class="icon ' +
  n +
  ' ' +
  c +
  '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.1" fill="none" stroke-linejoin="round" stroke-linecap="round">' +
  icons[n] +
  '</svg>';
const art = (i) =>
  '<i aria-hidden="true" class="art" style="background-position:' +
  (i % 3) * 50 +
  '% ' +
  Math.floor(i / 3) * 50 +
  '%"></i>';
const btn = (label, act, cl = 'soft', attrs = '') =>
  '<button class="' + cl + '" data-act="' + act + '" ' + attrs + '>' + label + '</button>';
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
};
const key = 'naama.sky.v1',
  s = read(key) || {
    best: {},
    errors: {},
    points: Number(read('naamaMathQuest')?.stars) || 0,
    sound: true,
    history: [],
    days: {},
    active: null,
  };
let session = s.active,
  view = 'home',
  filter = 0,
  typed = '',
  audio,
  volatile = false;
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    volatile = true;
  }
};
save();
const today = (ago = 0) => {
  let d = new Date();
  d.setDate(d.getDate() - ago);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
};
const count = () => Object.keys(s.errors).length;
function streak() {
  let j = 0,
    start = s.days[today()] ? 0 : 1;
  while (s.days[today(start + j)]) j++;
  return j;
}
const best = (i, l) => s.best[i + '-' + l] || 0,
  won = (i, l) => best(i, l) >= 4,
  num = (i) => [0, 1, 2].filter((l) => won(i, l)).length,
  total = () => topics.reduce((n, t, i) => n + num(i), 0);
function next() {
  for (let i = 0; i < 9; i++) for (let l = 0; l < 3; l++) if (!won(i, l)) return [i, l];
  return [8, 2];
}
function bell(high = true) {
  if (!s.sound) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    (high ? [523, 659, 784] : [392, 330]).forEach((f, j) => {
      let o = audio.createOscillator(),
        g = audio.createGain(),
        a = audio.currentTime + j * 0.09;
      o.frequency.value = f;
      o.connect(g);
      g.connect(audio.destination);
      g.gain.setValueAtTime(0.0001, a);
      g.gain.exponentialRampToValueAtTime(0.065, a + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, a + 0.29);
      o.start(a);
      o.stop(a + 0.31);
    });
  } catch {}
}
function party(n = 32) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let j = 0; j < n; j++) {
    let x = document.createElement('i');
    x.style.cssText =
      'left:' +
      rand(1, 99) +
      '%;background:' +
      pick(['#ffcb18', '#ff7540', '#02b59d', '#ad7aff', '#1fb2ff']) +
      ';animation-delay:' +
      Math.random() * 0.38 +
      's';
    $('#fx').append(x);
    setTimeout(() => x.remove(), 2200);
  }
}
const nav = [
  ['home', 'map', 'מפת המסע'],
  ['train', 'practice', 'תרגול'],
  ['exam', 'exam', 'מבחן לדוגמה'],
  ['stats', 'stats', 'ההישגים שלי'],
];
function head() {
  document.body.classList.toggle('playing', view === 'run' || view === 'overview');
  $('header').innerHTML =
    '<div class="wrap line">' +
    btn('<span class="logo">' + I('plane') + '</span>איי המתמטיקה', 'home', 'brand') +
    '<nav>' +
    nav.map(([a, n, t]) => btn(I(n) + t, a, view === a ? 'selected' : '')).join('') +
    '</nav><div class="wallet">' +
    btn(
      I('star', 'lit') + '<b>' + s.points + '</b>',
      'stats',
      'pill',
      'aria-label="נקודות שצברת ' + s.points + '"',
    ) +
    btn(I('flame') + '<b>' + streak() + '</b>', 'stats', 'pill', 'aria-label="ימי רצף ' + streak() + '"') +
    btn(
      I(s.sound ? 'sound' : 'mute'),
      'sound',
      'round',
      'aria-label="' + (s.sound ? 'השתקת צלילים' : 'הפעלת צלילים') + '"',
    ) +
    '</div></div>';
}
function show(html, scroll = true) {
  head();
  main.innerHTML =
    (volatile ? '<div class="warn">השמירה במכשיר חסומה. ההתקדמות תישמר עד לסגירת הדף.</div>' : '') + html;
  if (scroll) window.scrollTo(0, 0);
}
function stars(i) {
  return (
    '<span class="stars" aria-label="' +
    num(i) +
    ' מתוך שלושה כוכבים">' +
    levels.map((_, l) => I('star', won(i, l) ? 'lit' : '')).join('') +
    '</span>'
  );
}
function cards() {
  return topics
    .map(([t], i) => {
      if ((filter === 1 && i >= 5) || (filter === 2 && i < 5)) return '';
      let now = next()[0] === i && total() < 27;
      return btn(
        '<span class="number">' +
          (i + 1) +
          '</span>' +
          art(i) +
          '<span class="details"><small>' +
          (i < 5 ? 'אלגברה' : 'גיאומטריה') +
          '</small><strong>' +
          t +
          '</strong>' +
          stars(i) +
          '</span><span class="go">' +
          I(num(i) === 3 ? 'check' : 'arrow') +
          '</span>',
        'lesson:' + i,
        'island ' + (now ? 'now' : '') + (num(i) === 3 ? ' done' : ''),
      );
    })
    .join('');
}
const modeTitle = (g) =>
  ({
    level: topics[g.i]?.[0],
    daily: 'אתגר יומי',
    review: 'חזרה על טעויות',
    exam: 'מבחן לדוגמה',
    mix: 'תרגול משולב',
  })[g.mode];
function home() {
  view = 'home';
  let [i, l] = next(),
    resume = session && !session.finished;
  show(
    '<section class="hero"><div class="sky"></div><div class="glints">✦<i>✧</i><b>✦</b></div><div class="intro"><div class="date">' +
      I('cal') +
      'מבחן במתמטיקה · 23.12.26</div><h1>המסע של <em>נעמה</em></h1><p>' +
      (resume
        ? 'ממשיכות מאותה נקודה · ' + modeTitle(session)
        : total() === 27
          ? 'כבשת את כל האיים! מוכנה למבחן?'
          : '9 איים, 27 כוכבים ומבחן אחד לפנייך') +
      '</p>' +
      btn(
        I('plane') +
          (resume
            ? 'להמשך התרגול'
            : total() === 27
              ? 'למבחן לדוגמה'
              : total()
                ? 'ממשיכים במסע'
                : 'יוצאים למסע') +
          I('arrow'),
        resume ? 'resume' : total() === 27 ? 'exam' : 'lesson:' + i,
        'primary start',
      ) +
      '</div><svg class="wave" viewBox="0 0 1440 42" preserveAspectRatio="none"><path fill="#eff8ff" d="M0 2Q710 77 1440 2V42H0Z"/></svg></section>' +
      '<section class="wrap islands"><div class="line top"><div class="title"><h2>מפת המסע</h2><span class="meter">' +
      I('star', 'lit') +
      '<b dir="ltr">' +
      total() +
      ' / 27</b><i><u style="width:' +
      (total() / 27) * 100 +
      '%"></u></i></span></div><div class="tabs">' +
      ['הכול', 'אלגברה', 'גיאומטריה']
        .map((t, j) => btn(t, 'filter:' + j, j === filter ? 'active' : ''))
        .join('') +
      '</div></div><div class="cards">' +
      cards() +
      '</div><footer>כיתה ז׳ · ארכימדס חלק א׳ · ההתקדמות נשמרת בדפדפן הזה</footer></section>',
  );
}
function page(title, body, pre = '') {
  show(
    '<div class="wrap narrow">' +
      btn(I('back') + ' למפה', 'home', 'link') +
      '<section class="panel">' +
      pre +
      '<h2>' +
      title +
      '</h2>' +
      body +
      '</section></div>',
  );
}
function lesson(i) {
  view = 'lesson';
  let t = topics[i],
    l = levels.findIndex((_, j) => !won(i, j));
  if (l < 0) l = 2;
  let fig =
    [
      ,
      ,
      grid([-3, 2]),
      ,
      ,
      angles([0, 34, 90], ['34°', '56°']),
      angles([0, 68, 180], ['68°', '112°']),
      angles([0, 52, 180, 232, 360], ['α', '128°', 'β', '128°'], true),
      tri,
    ][i] || '';
  page(
    t[0],
    '<div class="source">ארכימדס חלק א׳ · עמודי תרגול ' +
      M(t[1]) +
      '</div><p>' +
      t[2] +
      '</p><div class="example"><b>' +
      I('bulb') +
      ' דוגמה פתורה</b>' +
      fig +
      '<div>' +
      M(t[3]) +
      '</div>' +
      t[4] +
      '</div><h3>באיזו רמה נתחיל?</h3><div class="levels">' +
      levels
        .map((name, j) =>
          btn(
            I('star', won(i, j) ? 'lit' : '') +
              '<b>' +
              (j + 1) +
              '. ' +
              name +
              '</b><small>' +
              (best(i, j) ? 'שיא ' + best(i, j) + ' מתוך 5' : j === l ? 'מומלץ עכשיו' : '5 שאלות') +
              '</small>',
            'level:' + i + ':' + j,
            j === l ? 'blue' : 'soft',
          ),
        )
        .join('') +
      '</div><p class="muted">4 תשובות נכונות בניסיון הראשון מזכות בכוכב. אפשר להיעזר ברמז ולנסות שוב בכל שלב.</p>',
    '<div class="badge">' + art(i) + 'אי ' + (i + 1) + ' מתוך 9 ' + stars(i) + '</div>',
  );
}
function train() {
  view = 'train';
  let n = s.days[today()] || 0;
  page(
    'תחנת האימון',
    '<p>פתרי חמש שאלות היום כדי להשלים את היעד היומי. כבר פתרת ' +
      Math.min(5, n) +
      ' מתוך 5.</p>' +
      bar(Math.min(5, n), 5) +
      [
        ['daily', 'practice', 'אתגר יומי', '5 שאלות, עם עדיפות למה שדורש חיזוק'],
        [
          'review',
          'bulb',
          'חזרה על טעויות',
          count() ? count() + ' סוגי שאלות לחיזוק · עד 10 בסבב' : 'כאן יופיעו שאלות שדרשו ניסיון נוסף',
        ],
        ['mix', 'map', 'טיסה בין האיים', '9 שאלות ברמה עולה, אחת מכל נושא'],
      ]
        .map(([a, n, t, d]) =>
          btn(
            I(n) + '<span><b>' + t + '</b><small>' + d + '</small></span>' + I('arrow'),
            a,
            'row',
            a === 'review' && !count() ? 'disabled' : '',
          ),
        )
        .join('') +
      '<h3>תוכנית לקראת המבחן</h3><p>20.12 · אלגברה באיים 1–5<br>21.12 · גיאומטריה באיים 6–9<br>22.12 · מבחן לדוגמה וחזרה על טעויות<br>23.12 · רענון קצר של הכללים לפני המבחן</p>',
  );
}
function exam() {
  view = 'exam';
  page(
    'מבחן לדוגמה',
    '<p>18 שאלות, שתיים מכל אי. התחילי בשאלות הבסיס והתקדמי לאתגרים. אין הגבלת זמן.</p><div class="example">הכיני דף ועט וכתבי את דרך הפתרון. בזמן המבחן אין רמזים. תוכלי לשנות תשובות לפני ההגשה, ואחריה לראות ציון והסבר לכל שאלה.</div>' +
      btn(
        'מתחילים במבחן ' + I('arrow'),
        session?.mode === 'exam' && !session.finished ? 'resume' : 'test',
        'primary wide',
      ) +
      '<h3>מה להביא למבחן ב־23.12?</h3><p>ארכימדס חלק א׳, מחברות, עט כחול או שחור שאינו מחיק, סרגל ישר, מד זווית ומרקר.</p>',
    I('exam', 'large'),
  );
}
function stats() {
  view = 'stats';
  page(
    'ההישגים שלי',
    '<div class="scores"><b>' +
      s.points +
      '<small>נקודות</small></b><b>' +
      total() +
      ' / 27<small>כוכבי מסע</small></b><b>' +
      streak() +
      '<small>ימי רצף</small></b></div><p class="muted">כל תשובה נכונה בניסיון הראשון שווה 10 נקודות. תיקון מוצלח שווה 5. הכוכבים מראים באילו רמות הצלחת.</p>' +
      (count() ? btn('לחיזוק טעויות (' + count() + ')', 'review', 'blue wide') : '') +
      '<h3>כוכבים לפי נושא</h3>' +
      topics.map(([t], i) => btn(art(i) + t + stars(i), 'lesson:' + i, 'row compact')).join('') +
      '<h3>מבחנים אחרונים</h3>' +
      (s.history.map((h) => '<p>' + h.date + ' · ' + h.pct + '%</p>').join('') ||
        '<p>עדיין לא הגשת מבחן לדוגמה.</p>') +
      (s.lastExam ? btn('הפתרונות של המבחן האחרון', 'past', 'blue wide') : '') +
      btn('למבחן לדוגמה', 'exam', 'soft wide'),
  );
}
function bar(a, b, from = a) {
  return (
    '<div class="bar"><u style="--from:' + (from / b) * 100 + '%;width:' + (a / b) * 100 + '%"></u></div>'
  );
}
function ask(message, yes, action) {
  dialog.innerHTML =
    '<h3>' +
    message +
    '</h3><div class="line">' +
    btn(yes, 'confirm', 'blue') +
    btn('ביטול', 'cancel') +
    '</div>';
  dialog.showModal();
  dialog.querySelector('button').onclick = () => {
    dialog.close();
    action();
  };
}
const id = (q) => [q.i, q.l, q.k].join('-');
function regenerate(q) {
  let n;
  for (let j = 0; j < 6; j++) {
    n = question(q.i, q.l, q.k);
    if (n.e !== q.e || n.ans !== q.ans) break;
  }
  return n;
}
function start(mode, i = 0, l = 0, force = false) {
  if (session && !session.finished && !force) {
    if (session.mode === mode && session.i === i && session.l === l) return run();
    return ask('להתחיל סבב חדש? הסבב הפתוח ייסגר. הנקודות והכוכבים שצברת יישמרו.', 'להתחיל', () =>
      start(mode, i, l, true),
    );
  }
  let qs = [],
    err = mix(Object.values(s.errors)),
    indices = mix(topics.map((_, j) => j));
  if (mode === 'level') qs = [0, 1, 2, 3, 4].map((k) => question(i, l, k));
  if (mode === 'exam')
    qs = [...indices.map((j, n) => question(j, n < 4 ? 0 : 1)), ...mix(indices).map((j) => question(j, 2))];
  if (mode === 'mix') qs = indices.map((j, n) => question(j, Math.floor(n / 3)));
  if (mode === 'review') qs = err.slice(0, 10).map(regenerate);
  if (mode === 'daily') {
    qs = err.slice(0, 3).map(regenerate);
    for (let j of indices.sort((a, b) => num(a) - num(b))) {
      if (qs.length >= 5) break;
      if (!qs.some((q) => q.i === j)) qs.push(question(j, Math.min(2, num(j))));
    }
  }
  if (!qs.length) return train();
  if (mode === 'exam' || mode === 'level') {
    const seen = new Set();
    for (let j = 0; j < qs.length; j++) {
      let q = qs[j],
        fingerprint = () => [q.t, q.e, q.fig].join('|');
      for (let t = 0; t < 15 && seen.has(fingerprint()); t++) q = question(q.i, q.l, q.k);
      seen.add(fingerprint());
      qs[j] = q;
    }
  }
  s.active = session = { mode, i, l, qs, n: 0, answers: [], finished: false };
  save();
  run();
}
function run() {
  view = 'run';
  let g = session,
    q = g.qs[g.n],
    ex = g.mode === 'exam',
    r = (g.answers[g.n] ??= {}),
    done = r.done,
    chosen = r.choice;
  typed = chosen ?? '';
  let opts = q.opts
    ? '<div class="choices">' +
      q.opts
        .map((o, j) =>
          btn(
            /[א-ת]/.test(o) ? o : M(o),
            'pick:' + j,
            (o === chosen ? 'picked ' : '') +
              (o === r.wrong ? 'bad ' : '') +
              (done && o === q.ans ? 'good' : ''),
            done || o === r.wrong ? 'disabled' : '',
          ),
        )
        .join('') +
      '</div>'
    : '';
  let field = opts || '<div class="inputline"><output dir="ltr">' + (typed || '…') + '</output>' + '</div>';
  let keypad =
    !q.opts && !q.plot && !done
      ? '<div class="keys" dir="ltr">' +
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', '±', '0', '⌫']
          .map((k) => btn(k, 'key:' + k, ''))
          .join('') +
        '</div>'
      : '';
  let feed = done
    ? '<div role="status" class="feed ' +
      (r.correct ? 'right' : 'help') +
      '"><b>' +
      (r.correct
        ? r.wrong
          ? 'תיקנת בהצלחה! קיבלת 5 נקודות'
          : 'כל הכבוד! קיבלת 10 נקודות'
        : 'בואי נפתור יחד') +
      '</b><div>התשובה היא ' +
      M(q.ans) +
      '</div>' +
      q.why +
      '</div>'
    : r.hint
      ? '<div role="status" class="feed help"><b>' +
        (r.wrong ? 'נסי שוב. ' : 'רמז קטן') +
        '</b> ' +
        q.h +
        '</div>'
      : '';
  show(
    '<div class="wrap narrow play"><div class="line">' +
      btn(I('close') + ' שמירה ויציאה', 'home', 'link') +
      '<b>' +
      (g.mode === 'level' ? 'אי ' + (g.i + 1) + ' מתוך 9' : modeTitle(g)) +
      '</b><b dir="ltr">' +
      (g.n + 1) +
      ' / ' +
      g.qs.length +
      '</b></div>' +
      bar(g.n + (done ? 1 : 0), g.qs.length, ex ? Math.max(0, g.n - 1) : g.n) +
      '<section class="panel task"><div class="line"><span class="tag">' +
      topics[q.i][0] +
      ' · ' +
      levels[q.l] +
      '</span>' +
      (!ex && !done ? btn(I('bulb') + ' רמז', 'hint', 'link', 'aria-expanded="' + !!r.hint + '"') : '') +
      '</div><h3>' +
      q.t +
      '</h3>' +
      (q.e ? '<div class="expression">' + M(q.e) + '</div>' : '') +
      q.fig +
      field +
      feed +
      keypad +
      '<div class="actions">' +
      (ex && g.n ? btn('הקודמת', 'prev', 'soft') : '') +
      btn(
        (done
          ? g.n === g.qs.length - 1
            ? 'לסיכום'
            : 'לשאלה הבאה'
          : ex
            ? g.n === g.qs.length - 1
              ? 'לבדיקה והגשה'
              : 'המשך'
            : 'בדיקה') + I('arrow'),
        done ? 'next' : 'submit',
        'blue wide',
        typed || done ? '' : 'disabled',
      ) +
      '</div></section></div>',
    false,
  );
  if (q.plot) {
    if (!done)
      $('.grid').onclick = (event) => {
        let b = $('.grid').getBoundingClientRect(),
          x = Math.round(((event.clientX - b.left - b.width / 2) * 290) / b.width / 23),
          y = Math.round(((b.top + b.height / 2 - event.clientY) * 290) / b.height / 23);
        if (Math.max(Math.abs(x), Math.abs(y)) <= 5) enter('(' + fmt(x) + ', ' + fmt(y) + ')');
      };
    if (typed) pin();
    if (done && !r.correct) {
      let [x, y] = q.target;
      $('.grid').insertAdjacentHTML(
        'beforeend',
        '<circle cx="' +
          23 * x +
          '" cy="' +
          -23 * y +
          '" r="8" stroke="#00745a" stroke-width="3" fill="#52ebb8"/>',
      );
      $('.feed').insertAdjacentHTML('beforeend', '<div>המיקום הנכון מסומן בירוק.</div>');
    }
  }
  if (done || r.hint) $('.actions').scrollIntoView({ block: 'nearest' });
  else window.scrollTo(0, 0);
}
function pin() {
  let [x, y] = typed.match(/−?\d+/g).map((t) => Number(t.replace('−', '-')));
  let p = $('#pin');
  p.setAttribute('cx', x * 23);
  p.setAttribute('cy', -y * 23);
  p.setAttribute('r', 7);
}
function enter(value) {
  typed = value;
  let g = session;
  g.answers[g.n].choice = value;
  save();
  if ($('output')) $('output').textContent = value || '…';
  if ($('#pin')) pin();
  $('[data-act=submit]').disabled = !value || value === '−';
}
function type(k) {
  if (k === '⌫') enter(typed.slice(0, -1));
  else if (k === '±') enter(typed.startsWith('−') ? typed.slice(1) : '−' + typed);
  else if (typed.length < 7) enter(typed + k);
}
function record(q, r) {
  let ok = r.choice === q.ans;
  r.correct = ok;
  r.done = true;
  if (ok) {
    s.points += r.wrong ? 5 : 10;
    s.days[today()] = (s.days[today()] || 0) + 1;
  }
  if (ok && !r.wrong) delete s.errors[id(q)];
  else s.errors[id(q)] = q;
}
function submit() {
  let g = session,
    q = g.qs[g.n],
    r = g.answers[g.n];
  if (!typed || typed === '−' || r.done) return;
  if (!q.opts && !q.plot) r.choice = fmt(Number(typed.replace('−', '-')));
  if (g.mode === 'exam') {
    save();
    if (g.n === g.qs.length - 1) return overview();
    g.n++;
    save();
    return run();
  }
  if (r.choice !== q.ans && !r.wrong) {
    r.wrong = r.choice;
    r.hint = true;
    r.choice = '';
    s.errors[id(q)] = q;
    bell(false);
  } else {
    record(q, r);
    bell(r.correct);
    if (r.correct) party(13);
  }
  save();
  run();
}
function overview() {
  view = 'overview';
  let g = session;
  page(
    'לפני ההגשה',
    '<p>לחצי על מספר שאלה כדי לחזור אליה ולשנות את התשובה.</p><div class="checklist">' +
      g.qs.map((q, j) => btn(j + 1 + '. ' + M(g.answers[j]?.choice || '…'), 'jump:' + j, 'soft')).join('') +
      '</div>' +
      btn('הגשת המבחן', 'finish', 'primary wide'),
  );
}
function finish() {
  let g = session;
  if (g.finished) return;
  if (g.mode === 'exam') {
    let missing = g.qs.findIndex((q, j) => !g.answers[j]?.choice || g.answers[j].choice === '−');
    if (missing !== -1) {
      g.n = missing;
      return run();
    }
    g.qs.forEach((q, j) => record(q, g.answers[j]));
  }
  g.first = g.answers.filter((r) => r.correct && !r.wrong).length;
  g.finished = true;
  if (g.mode === 'level') {
    g.fresh = !won(g.i, g.l) && g.first >= 4;
    s.best[g.i + '-' + g.l] = Math.max(best(g.i, g.l), g.first);
  }
  g.pct = Math.round((100 * g.first) / g.qs.length);
  if (g.mode === 'exam') {
    s.lastExam = { qs: g.qs, answers: g.answers };
    s.history.unshift({ date: new Date().toLocaleDateString('he-IL'), pct: g.pct });
    s.history = s.history.slice(0, 6);
  }
  save();
  summary();
  if (g.pct >= 80) {
    party(58);
    bell();
  }
}
function solutions(g, ex) {
  return g.qs
    .map((q, j) => {
      let r = g.answers[j];
      if (!ex && r.correct && !r.wrong) return '';
      return (
        '<details><summary>' +
        (r.correct && !r.wrong ? '✓ ' : '↻ ') +
        (j + 1) +
        '. ' +
        topics[q.i][0] +
        '</summary><p>' +
        q.t +
        '</p>' +
        (q.e ? M(q.e) : '') +
        (q.plot ? grid(q.target) : q.fig) +
        '<p>ענית ' +
        M(r.wrong || r.choice) +
        ' · התשובה הנכונה ' +
        M(q.ans) +
        '</p>' +
        q.why +
        '</details>'
      );
    })
    .join('');
}
function summary() {
  view = 'summary';
  let g = session,
    ex = g.mode === 'exam',
    pass = g.pct >= 80,
    level = g.mode === 'level';
  let review = solutions(g, ex);

  let focus = [
    ...new Set(g.qs.filter((q, j) => !g.answers[j].correct || g.answers[j].wrong).map((q) => q.i)),
  ];
  let advice = focus.length
    ? '<div class="example"><b>' +
      I('bulb') +
      ' מה כדאי לחזק?</b>' +
      focus.map((i) => btn(topics[i][0] + ' · עמ׳ ' + M(topics[i][1]), 'lesson:' + i, 'link')).join('') +
      '</div>'
    : '';
  let nextStep =
    level && pass
      ? g.l < 2
        ? btn('לרמה הבאה · ' + levels[g.l + 1], 'level:' + g.i + ':' + (g.l + 1), 'primary wide')
        : g.i < 8
          ? btn('לאי הבא', 'lesson:' + (g.i + 1), 'primary wide')
          : btn('למבחן לדוגמה', 'exam', 'primary wide')
      : '';
  page(
    g.fresh ? 'זכית בכוכב מסע!' : pass ? 'כל הכבוד, נעמה!' : 'סיימת סבב. נמשיך להתחזק?',
    '<div class="result">' +
      (ex ? g.pct + '%' : g.first + ' / ' + g.qs.length) +
      '</div><p>' +
      g.first +
      ' תשובות נכונות מתוך ' +
      g.qs.length +
      (ex ? '' : ' בניסיון הראשון') +
      '</p>' +
      advice +
      nextStep +
      (count() ? btn('תרגול ממוקד בטעויות', 'review', 'blue wide') : '') +
      (g.mode !== 'review' ? btn(ex ? 'מבחן חדש' : 'סבב נוסף', 'again', 'soft wide') : '') +
      (review ? '<h3>פתרונות והסברים</h3>' + review : '') +
      btn('חזרה למפה', 'home', 'link wide'),
    g.fresh
      ? '<div class="reward">' + art(g.i) + I('star', 'lit') + '</div>'
      : I(pass ? 'stats' : 'target', 'large'),
  );
}
document.addEventListener('click', (e) => {
  let target = e.target.closest('button[data-act]');
  if (!target || target.disabled) return;
  let [a, x, y] = target.dataset.act.split(':'),
    g = session,
    r = g?.answers[g.n],
    q = g?.qs[g.n];
  switch (a) {
    case 'home':
      home();
      break;
    case 'cancel':
      dialog.close();
      break;
    case 'sound':
      s.sound = !s.sound;
      save();
      head();
      if (s.sound) bell();
      break;
    case 'past':
      view = 'past';
      page('המבחן האחרון', solutions(s.lastExam, true) + btn('להישגים שלי', 'stats', 'soft wide'));
      break;
    case 'stats':
      stats();
      break;
    case 'train':
      train();
      break;
    case 'exam':
      exam();
      break;
    case 'filter':
      filter = +x;
      all('.tabs button').forEach((b, i) => b.classList.toggle('active', i === filter));
      $('.cards').innerHTML = cards();
      break;
    case 'lesson':
      lesson(+x);
      break;
    case 'resume':
      run();
      break;
    case 'level':
      start(a, +x, +y);
      break;
    case 'daily':
    case 'review':
    case 'mix':
      start(a);
      break;
    case 'test':
      start('exam');
      break;
    case 'hint':
      r.hint = !r.hint;
      save();
      run();
      break;
    case 'pick':
      all('.choices button').forEach((b) => b.classList.toggle('picked', b === target));
      enter(q.opts[+x]);
      break;
    case 'key':
      type(x);
      break;
    case 'submit':
      submit();
      break;
    case 'prev':
    case 'jump':
      g.n = a === 'prev' ? g.n - 1 : +x;
      save();
      run();
      break;
    case 'next':
      if (g.n + 1 === g.qs.length) finish();
      else {
        g.n++;
        save();
        run();
      }
      break;
    case 'finish':
      finish();
      break;
    case 'again':
      start(g.mode, g.i, g.l);
      break;
  }
});
document.addEventListener('keydown', (e) => {
  if (view !== 'run' || dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
  let g = session,
    q = g.qs[g.n],
    r = g.answers[g.n];
  if (
    e.key === 'Enter' &&
    document.activeElement?.tagName === 'BUTTON' &&
    document.activeElement.matches('.keys button,.choices button,.link,.round')
  )
    return;
  if (e.key === 'Enter') {
    e.preventDefault();
    $('.actions .blue')?.click();
    return;
  }
  if (r.done) return;
  if (q.plot) {
    let dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (dir) {
      e.preventDefault();
      let xy = (typed || '(0, 0)')
        .match(/−?\d+/g)
        .map((t, j) => Math.min(5, Math.max(-5, Number(t.replace('−', '-')) + dir[j])));
      enter('(' + fmt(xy[0]) + ', ' + fmt(xy[1]) + ')');
    }
    if (e.key === '0') enter('(0, 0)');
    return;
  }
  if (q.opts) {
    if (/^[1-4]$/.test(e.key)) all('.choices button')[+e.key - 1]?.click();
    return;
  }
  if (/^\d$/.test(e.key)) type(e.key);
  if (e.key === '-') type('±');
  if (e.key === 'Backspace') type('⌫');
});
home();
