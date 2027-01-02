// Sift: a planner for one person. Plain JS, no build step.
// Data lives in localStorage for now (Supabase later), shaped like docs/data-model.md.
(() => {
'use strict';
const I = window.PARTS.icon, SWITCH = window.PARTS.switch;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const E = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const p2 = n => String(n).padStart(2, '0');
const MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const WDL = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const WDN = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

// ---------- dates (local, as YYYY-MM-DD) ----------
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
// Test mode: ?today=YYYY-MM-DD pretends it's that day and uses a separate store, so real data stays untouched. ?reset clears that test store.
const QS = new URLSearchParams(location.search), FAKE = /^\d{4}-\d{2}-\d{2}$/.test(QS.get('today') || '') ? QS.get('today') : null;
const today = () => FAKE || iso(new Date());
const wdi = s => (parse(s).getDay() + 6) % 7; // Monday = 0
const weekStart = s => add(s, -wdi(s));
const monthStart = s => s.slice(0, 7) + '-01';
const addMonths = (s, n) => { const d = parse(monthStart(s)); d.setMonth(d.getMonth() + n); return iso(d); };
const daysIn = s => { const d = parse(monthStart(s)); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
const dmy = s => { const d = parse(s); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`; };
const short = s => { const d = parse(s); return `${WDN[wdi(s)]}, ${d.getDate()} ${MON[d.getMonth()].slice(0, 3)}`; };
const dm = s => { const d = parse(s); return `${d.getDate()} ${MON[d.getMonth()].slice(0, 3)}`; };
const long = s => { const d = parse(s); return `${WDL[wdi(s)]}, ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
const hm = (tz) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, ...(tz ? { timeZone: tz } : {}) }).format(new Date());

// ---------- store ----------
const KEY = FAKE ? 'sift.test' : 'sift.v1';
if (FAKE && QS.has('reset')) localStorage.removeItem(KEY);
const blank = () => ({ v: 1, tasks: [], habits: [], habitLog: {}, dayHabit: {}, goals: [], checkins: {}, days: {}, weeks: {}, meta: {} });
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = blank(); }
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const task = id => S.tasks.find(t => t.id === id);
const tasksOn = d => S.tasks.filter(t => t.date === d).sort((a, b) => a.order - b.order);
const nextOrder = d => Math.max(0, ...S.tasks.filter(t => t.date === d).map(t => t.order + 1));
const stuck = t => !t.done && t.push_count >= 3;
// moved keeps the days a task was planned for before, so the week view can show where it went
const remember = (t, d) => { if (t.date && t.date !== d && !(t.moved ||= []).includes(t.date)) t.moved.push(t.date); };
const moveTask = (t, d, push) => { if (push) t.push_count = (t.push_count || 0) + 1; remember(t, d); t.date = d; t.order = nextOrder(d); };
const toSomeday = t => { remember(t, null); t.date = null; t.order = Math.max(0, ...S.tasks.filter(x => !x.date).map(x => x.order + 1)); };
const day = d => (S.days[d] ||= {});
const wk = w => (S.weeks[w] ||= { highlights: [] });
const goalsFor = (period, start) => S.goals.filter(g => g.period === period && g.start === start);
const goalCount = g => S.tasks.filter(t => t.goal_id === g.id && t.done).length + (g.manual || 0);
const goalText = g => { const n = goalCount(g); return g.target ? `${n} of ${g.target}${g.unit ? ' ' + g.unit : ''}` : `${n} done`; };
const dueOn = (h, d) => (h.days || [0,1,2,3,4,5,6]).includes(wdi(d));

// check-in bands: placeholders until Sid sets real ones (app/config/checkin-goals.json)
let BANDS = { wake: { better: 'lower', great: '07:00', ok: '08:00' }, sleep: { better: 'higher', great: 76, ok: 65 }, steps: { better: 'higher', great: 8000, ok: 5000 } };
fetch('config/checkin-goals.json').then(r => r.ok ? r.json() : null).then(j => { if (j) { BANDS = j; render(); } }).catch(() => {});
const mins = v => { const m = /^(\d{1,2})[:.]?(\d{2})$/.exec(String(v).trim()); return m ? +m[1] * 60 + +m[2] : null; };
function band(metric, v) {
  if (v === '' || v == null) return null;
  const b = BANDS[metric]; if (!b) return null;
  const n = metric === 'wake' ? mins(v) : Number(String(v).replace(/,/g, ''));
  if (n == null || Number.isNaN(n)) return null;
  const g = metric === 'wake' ? mins(b.great) : b.great, o = metric === 'wake' ? mins(b.ok) : b.ok;
  if (b.better === 'lower') return n <= g ? 'great' : n <= o ? 'ok' : 'bad';
  return n >= g ? 'great' : n >= o ? 'ok' : 'bad';
}
const WORD = { great: 'On track', ok: 'Close', bad: 'Behind' };

// ---------- route ----------
let R = { view: 'day', date: today() };
function readHash() {
  const [, v, d] = location.hash.split('/');
  const view = ['day', 'week', 'month', 'habits'].includes(v) ? v : 'day';
  let date = /^\d{4}-\d{2}(-\d{2})?$/.test(d || '') ? (d.length === 7 ? d + '-01' : d) : today();
  if (view === 'week') date = weekStart(date);
  if (view === 'month') date = monthStart(date);
  if (view === 'habits') date = hmode() === 'month' ? monthStart(date) : weekStart(date);
  R = { view, date };
}
const link = (view, date) => `#/${view}/${view === 'month' ? date.slice(0, 7) : view === 'week' ? weekStart(date) : date}`;
const hmode = () => (S.meta && S.meta.hmode) || 'week';
// the period a view steps by: day, week or month (Habits follows its Week / Month toggle)
const unitOf = v => v === 'habits' ? hmode() : v;
const go = (view, date) => { location.hash = link(view, date); };
let calMonth = monthStart(today());

// ---------- small builders (same markup as the design files) ----------
const cbx = (done, label, attrs = '') => `<label class="cbx"><input type="checkbox"${done ? ' checked' : ''} aria-label="${E(label)}" ${attrs}><span class="cbx-box">${I.tick}</span></label>`;
const card = (title, body, id) => `<details class="card"${fold(id, true) ? ' open' : ''} data-fold="${id}"><summary class="card-head"><span>${E(title)}</span>${I.chev}</summary><div class="card-body">${body}</div></details>`;
const csec = (title, body, meta, id, open = true) => `<details class="collapse"${fold(id, open) ? ' open' : ''} data-fold="${id}"><summary><h2>${title}</h2><span class="collapse-meta">${E(meta)}${I.chev}</span></summary><div class="collapse-body">${body}</div></details>`;
const fold = (id, dflt) => (S.meta.fold && id in S.meta.fold) ? S.meta.fold[id] : dflt;
const goalRow = (n, c, id) => `<div class="goal">${id ? `<button class="goal-name name-edit" type="button" data-act="edit-goal" data-goal="${id}" title="Edit ${E(n)}">${E(n)}</button>` : `<span class="goal-name" title="${E(n)}">${E(n)}</span>`}<span class="goal-count" id="gc-${id || ''}">${E(c)}</span>`
  + (id ? `<button class="btn goal-plus" type="button" data-act="goal-plus" data-goal="${id}" aria-label="Add 1 to ${E(n)}" title="Add 1">+1</button>` : '') + '</div>';
const rows = list => list.join('<div class="divider" role="separator"></div>');
const seg = (name, opts, val, label = '', cls = '') => `<div class="seg${cls ? ' ' + cls : ''}" role="radiogroup"${label ? ` aria-label="${E(label)}"` : ''}>` + opts.map(([t, v, c]) => `<label><input type="radio" name="${name}" value="${v}"${c ? ` class="${c}"` : ''}${v === val ? ' checked' : ''}>${E(t)}</label>`).join('') + '</div>';

// Shown when the view is off today, so a change doesn't land on the wrong day
function offBar() {
  const t = today(), v = unitOf(R.view);
  const here = v === 'day' ? R.date === t : v === 'week' ? R.date === weekStart(t) : R.date === monthStart(t);
  if (here) return '';
  const past = v === 'day' ? R.date < t : v === 'week' ? R.date < weekStart(t) : R.date < monthStart(t);
  const what = v === 'day' ? long(R.date) : v === 'week' ? `${dm(R.date)} to ${dm(add(R.date, 6))}` : `${MON[parse(R.date).getMonth()]} ${parse(R.date).getFullYear()}`;
  const back = v === 'day' ? 'Back to today' : v === 'week' ? 'Back to this week' : 'Back to this month';
  return `<div class="stuck offbar" role="status"><span>Viewing ${past ? 'a past' : 'a future'} ${v === 'day' ? 'day' : v}: ${E(what)}.</span><span class="stuck-actions"><button class="btn btn-secondary" type="button" data-act="back-today" aria-keyshortcuts="T">${back}</button></span></div>`;
}

function taskRow(t, { handle = true, someday = false } = {}) {
  const g = t.goal_id && S.goals.find(x => x.id === t.goal_id);
  const tag = (g ? `<span class="task-goal" title="Counts toward ${E(g.name)}">${E(g.name)}</span>` : '') + (t.due && !t.done ? `<span class="task-tag">Due ${E(short(t.due))}</span>` : '') + (stuck(t) ? `<span class="task-tag">Moved ${t.push_count} times</span>` : '');
  return `<div class="task${t.done ? ' is-done' : ''}" data-task="${t.id}"${handle ? ' draggable="true"' : ''}>`
    + (handle ? `<span class="task-handle" role="img" aria-label="Drag to move, or press Alt and the up or down arrow" title="Drag to move, or Alt + ↑/↓">${I.handle}</span>` : '')
    + cbx(t.done, t.title, `data-act="done" id="cb-${t.id}"`)
    + `<button class="task-title name-edit" type="button" data-act="edit-task" title="Edit ${E(t.title)}">${E(t.title)}</button>${tag}<span class="task-actions">`
    + (someday ? `<button class="btn btn-ghost task-today" type="button" data-act="to-today" aria-label="Move ${E(t.title)} to today" title="Move to today">Today</button>` : '')
    + `<button class="btn btn-icon" type="button" data-act="tomorrow" aria-label="${someday ? 'Plan' : 'Move'} ${E(t.title)} ${someday ? 'for' : 'to'} tomorrow" title="${someday ? 'Plan for tomorrow' : 'Move to tomorrow'}">${I.tomorrow}</button>`
    + `<button class="btn btn-icon btn-danger" type="button" data-act="delete" aria-label="Delete ${E(t.title)}" title="Delete">${I.trash}</button></span></div>`;
}
function taskList(list, { someday = false, add = true, date = '' } = {}) {
  const isT = date === today(), empty = someday ? '<p class="empty empty-none">Tasks with no date land here.</p>' : `<p class="empty empty-none">Nothing planned${isT ? ' for today' : ''}.</p><p class="empty empty-done">All done${isT ? ' for today' : ''}.</p>`;
  const a = add ? `<label class="add"><span class="add-icon">${I.plus}</span><input type="text" placeholder="Add a task" aria-label="Add a task" data-act="add-task" data-date="${date}" id="add-${date}"></label>` : '';
  return `<div class="list${someday ? ' list-nohandle' : ''}" aria-label="${someday ? 'Someday' : 'Tasks'}" data-list="${someday ? '' : date}">` + list.map(t => taskRow(t, { handle: !someday, someday })).join('') + empty + a + '</div>';
}
function calGrid(month, { picked = '', act = 'cal-day' } = {}) {
  const first = wdi(month), n = daysIn(month), t = today();
  let h = 'MTWTFSS'.split('').map(x => `<span class="cal-wd">${x}</span>`).join('') + '<span></span>'.repeat(first);
  for (let i = 1; i <= n; i++) {
    const d = month.slice(0, 8) + p2(i), isT = d === t, has = S.tasks.some(x => x.date === d);
    h += `<a href="${link('day', d)}" class="cal-day${isT ? ' is-today' : ''}${d === picked ? ' is-picked' : ''}${has ? ' has-tasks' : ''}"${isT ? ' aria-current="date"' : ''} aria-label="${long(d)}${has ? ', has tasks' : ''}" data-act="${act}" data-date="${d}"><span>${i}</span></a>`;
  }
  return `<div class="cal-grid">${h}</div>`;
}
function field(metric, label, icon, value, ph) {
  const st = band(metric, value), id = 'ci-' + metric;
  return `<div class="field" data-metric="${metric}"${st ? ` data-state="${st}"` : ''}><label class="field-label" for="${id}">${I[icon]}<span>${label}</span></label>`
    + `<label class="inbox" for="${id}"><input id="${id}" type="text" value="${E(value ?? '')}" placeholder="${E(ph)}" aria-describedby="${id}-w" inputmode="numeric" maxlength="${{ wake: 5, sleep: 3, steps: 6 }[metric]}" autocomplete="off" data-act="checkin" data-metric="${metric}"></label>`
    + `<span class="chip-word" id="${id}-w">${st ? WORD[st] : ''}</span></div>`;
}
const FACES = [['Low', 'M8.5 16.5c2-1.5 5-1.5 7 0'], ['Okay', 'M9 15.5h6'], ['Good', 'M8.5 14.5c2 2 5 2 7 0']];
const faceSvg = m => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="10" r="0.8" fill="currentColor"/><circle cx="15" cy="10" r="0.8" fill="currentColor"/><path d="${m}"/></svg>`;

// ---------- header ----------
function header() {
  const v = R.view, d = R.date;
  const unit = unitOf(v);
  const label = unit === 'day' ? dmy(d) : unit === 'week' ? `${dm(d)} – ${dm(add(d, 6))}` : `${MON[parse(d).getMonth()]} ${parse(d).getFullYear()}`;
  const nav = [['Today', 'day'], ['Week', 'week'], ['Month', 'month'], ['Habits', 'habits']].map(([t, k]) => `<a href="${link(k, k === 'day' ? today() : k === 'week' && unitOf(v) === 'month' && today().slice(0, 7) === d.slice(0, 7) ? today() : d)}" class="navpill${k === v ? ' is-on' : ''}"${k === v ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const sw = SWITCH.replace('class="theme-dark"', `class="theme-dark" data-act="theme"${S.meta.theme === 'dark' ? ' checked' : ''}`);
  return `<header class="day-head"><div class="day-head-left"><span class="wordmark">Sift</span><nav class="navpills" aria-label="Views">${nav}</nav></div>`
    + `<div class="day-head-right">${sw}<button class="btn btn-icon btn-outline" type="button" data-act="prev" aria-label="Previous ${unit}">${I.left}</button>`
    + `<button class="btn btn-ghost picker-trigger" type="button" data-act="pick-head" aria-haspopup="dialog" aria-label="Pick a ${unit}, now ${E(label)}">${E(label)} ${I.chev}</button>`
    + `<button class="btn btn-icon btn-outline" type="button" data-act="next" aria-label="Next ${unit}">${I.right}</button>`
    + `<button class="btn btn-primary" type="button" data-act="open-add" aria-keyshortcuts="N">${I.plus}Add anything<kbd class="kbd" aria-hidden="true">N</kbd></button></div></header>`;
}

// ---------- day view ----------
function dayView() {
  const d = R.date, ci = S.checkins[d] || {}, dd = S.days[d] || {};
  const left = '<aside class="col col-side">' + card('Check-in',
    '<div class="fields">' + field('wake', 'Wake', 'sun', ci.wake, '') + field('sleep', 'Sleep', 'moon', ci.sleep, '0–100') + field('steps', 'Steps', 'steps', ci.steps, '') + '</div>'
    + '<div class="divider" role="separator"></div><div class="faces" role="radiogroup" aria-label="Mood">'
    + FACES.map(([l, m]) => `<label class="face"><input type="radio" name="mood" value="${l}" aria-label="${l}" data-act="mood"${ci.mood === l ? ' checked' : ''}>${faceSvg(m)}</label>`).join('') + '</div>', 'checkin') + '</aside>';
  const list = tasksOn(d), done = list.filter(t => t.done).length;
  const st = list.find(stuck);
  const stuckHtml = st ? `<div class="stuck"><span>“${E(st.title)}” has moved ${st.push_count} times. Pick a day or delete it?</span><span class="stuck-actions"><button class="btn btn-primary" type="button" data-act="stuck-pick" data-id="${st.id}">Pick a day</button><button class="btn btn-secondary" type="button" data-act="stuck-delete" data-id="${st.id}">Delete</button></span></div>` : '';
  const habits = S.habits.filter(h => h.type !== 'avoid' && dueOn(h, d));
  const hOn = habits.filter(h => S.dayHabit[h.id + '|' + d]).length;
  const pills = habits.length ? '<div class="pills">' + habits.map(h => { const on = !!S.dayHabit[h.id + '|' + d]; return `<label class="pill${on ? ' is-on' : ''}"><span class="cbx"><input type="checkbox" data-act="pill" data-id="${h.id}" id="pill-${h.id}"${on ? ' checked' : ''}><span class="cbx-box">${I.tick}</span></span><span>${E(h.name)}</span></label>`; }).join('') + '</div>' : `<p class="card-sub is-empty">${S.habits.length ? 'No habits due today. The week view has the rest.' : 'No habits for today. Add one with Add anything.'}</p>`;
  const gw = goalsFor('week', weekStart(d)), gm = goalsFor('month', monthStart(d));
  const col = (h, gs, none) => `<div class="pair-col"><h3>${h}</h3>` + (gs.length ? rows(gs.map(g => goalRow(g.name, goalText(g), g.id))) : `<p class="card-sub is-empty">${none}</p>`) + '</div>';
  const isToday = d === today();
  const main = `<main class="col col-main">${offBar()}<h1 class="headline">${long(d)}${isToday ? ` <time data-clock>${hm()}</time>` : ''}</h1>`
    + csec(isToday ? 'Today' : 'Tasks', taskList(list, { date: d }) + stuckHtml, list.length ? `${done} of ${list.length} done` : '', 'today')
    + csec('Habits', pills, habits.length ? `${hOn} of ${habits.length} done` : '', 'habits')
    + csec('Goals', `<div class="pair">${col('This week', gw, 'No goals this week.')}${col('This month', gm, 'No goals this month.')}</div>`, `${gw.length} this week, ${gm.length} this month`, 'goals')
    + `<input class="inbox dayline" type="text" placeholder="How was your day?" aria-label="How was your day?" value="${E(dd.line || '')}" data-act="dayline" id="dayline"></main>`;
  const cm = calMonth;
  const right = '<aside class="col col-side">'
    + card('Calendar', `<div class="zones"><span>Ontario <b data-tz="America/Toronto">${hm('America/Toronto')}</b></span><span>Berlin <b data-tz="Europe/Berlin">${hm('Europe/Berlin')}</b></span></div><div class="divider" role="separator"></div><div class="cal"><div class="cal-head"><span class="cal-month">${cm !== monthStart(today()) ? MON[parse(cm).getMonth()].slice(0, 3) : MON[parse(cm).getMonth()]} ${parse(cm).getFullYear()}</span><span class="cal-nav">${cm !== monthStart(today()) ? `<button class="btn btn-text-sm" type="button" data-act="cal-today" aria-keyshortcuts="T" title="Back to this month (T)">Today</button>` : ''}<button class="btn btn-icon btn-sm" type="button" data-act="cal-prev" aria-label="Previous month">${I.left}</button><button class="btn btn-icon btn-sm" type="button" data-act="cal-next" aria-label="Next month">${I.right}</button></span></div>${calGrid(cm)}</div>`, 'calendar')
    + card('Someday', taskList(S.tasks.filter(t => !t.date).sort((a, b) => a.order - b.order), { someday: true, add: false }), 'someday')
    + `<details class="card card-sticky" open data-fold="sticky"><summary class="card-head"><span>Sticky note</span>${I.chev}</summary><div class="card-body"><textarea aria-label="Sticky note" placeholder="Anything to keep for today" data-act="sticky" id="sticky">${E(dd.sticky || '')}</textarea></div></details></aside>`;
  return `<div class="day-cols">${left}${main}${right}</div>`;
}

// ---------- week view ----------
function weekStats(ws) {
  const vals = k => [0,1,2,3,4,5,6].map(i => (S.checkins[add(ws, i)] || {})[k]).map(v => Number(String(v ?? '').replace(/,/g, ''))).filter(v => v > 0);
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
  return { sleep: avg(vals('sleep')), steps: avg(vals('steps')), weight: S.weeks[ws]?.weight ?? null };
}
function delta(now, before, unit, fmt = n => n.toLocaleString('en-GB')) {
  if (now == null || before == null || now === '' || before === '') return `<span class="trk-tile-delta" aria-hidden="true">&nbsp;</span>`;
  const d = Math.round((Number(now) - Number(before)) * 10) / 10;
  if (!d) return `<span class="trk-tile-delta" aria-label="Same as last week">Same</span>`;
  const more = d > 0, a = fmt(Math.abs(d));
  return `<span class="trk-tile-delta" aria-label="${a}${unit ? ' ' + unit : ''} ${more ? (unit ? 'more' : 'more') : (unit ? 'less' : 'fewer')} than last week">${more ? '↑' : '↓'} ${a}</span>`;
}
function weekView() {
  const ws = R.date, s = weekStats(ws), p = weekStats(add(ws, -7)), w = S.weeks[ws] || { highlights: [] }, t = today();
  const num = v => v == null ? '–' : v.toLocaleString('en-GB');
  const tracker = card('Tracker', '<div class="trk-tiles">'
    + `<div class="trk-tile"><span class="trk-tile-label">${I.moon}Avg sleep</span><span class="trk-tile-value">${num(s.sleep)}</span>${delta(s.sleep, p.sleep, '')}</div>`
    + `<div class="trk-tile"><span class="trk-tile-label">${I.steps}Avg steps</span><span class="trk-tile-value">${num(s.steps)}</span>${delta(s.steps, p.steps, '')}</div>`
    + `<div class="trk-tile trk-tile-wide"><label class="trk-tile-label" for="wk-weight">${I.scale}Weight</label><label class="inbox trk-tile-edit" for="wk-weight"><input id="wk-weight" type="text" inputmode="decimal" maxlength="5" autocomplete="off" value="${E(w.weight ?? '')}" aria-describedby="wk-weight-u" data-act="weight"><span class="field-unit" id="wk-weight-u">kg</span></label>${delta(s.weight, p.weight, 'kg').replace('<span class="trk-tile-delta"', '<span id="wk-weight-d" class="trk-tile-delta"')}</div>`
    + '</div><p class="card-sub">Sleep and steps are averages of your check-ins. Arrows compare with last week.</p>', 'tracker');
  // habit grid
  let A = 0, B = 0;
  // habits can be ticked in past weeks too (Sid, 2 Jan); future days stay locked
  const hb = S.habits.map(h => {
    let a = 0, b = 0;
    const cells = [0,1,2,3,4,5,6].map(i => {
      const d = add(ws, i);
      if (!dueOn(h, d)) return '<td class="is-off"></td>';
      b++; const on = !!S.habitLog[h.id + '|' + d]; if (on) a++;
      const st = d > t ? 'later' : d === t ? 'today' : '';
      return `<td><label class="hcheck${st === 'today' ? ' is-today' : ''}"><input type="checkbox" aria-label="${E(h.name)}, ${WDN[i]}${st === 'today' ? ' (today)' : ''}" data-act="hlog" data-id="${h.id}" data-date="${d}" id="hl-${h.id}-${i}"${on ? ' checked' : ''}${st === 'later' ? ' disabled' : ''}><span class="hcheck-box">${I.tick.replace('width="14" height="14"', 'width="18" height="18"').replace('<path ', '<path pathLength="1" ')}</span></label></td>`;
    }).join('');
    A += a; B += b;
    return `<tr><th scope="row" class="hg-name"><button class="name-edit" type="button" data-act="edit-habit" data-id="${h.id}" title="Edit ${E(h.name)}">${E(h.name)}</button>${h.type === 'avoid' ? '<span class="hg-tag">Avoid</span>' : ''}</th>${cells}<td class="hg-total">${a} of ${b}</td></tr>`;
  }).join('');
  const ti = (t >= ws && t <= add(ws, 6)) ? wdi(t) : -1;
  const grid = hb ? `<table class="hgrid"><colgroup><col>${'<col class="hg-day">'.repeat(7)}<col class="hg-total"></colgroup><thead><tr><th scope="col" class="hg-name">Habit</th>` + [0,1,2,3,4,5,6].map(i => `<th scope="col"${i === ti ? ' class="is-today"' : ''}><abbr title="${WDN[i]} ${dm(add(ws, i))}">${'MTWTFSS'[i]}</abbr></th>`).join('') + `<th scope="col" class="hg-total">Total</th></tr></thead><tbody>${hb}</tbody><tfoot><tr><th scope="row" class="hg-name">This week</th><td colspan="7"></td><td class="hg-total">${A} of ${B}</td></tr></tfoot></table>` : `<p class="card-sub is-empty">${S.habits.length ? 'No habits this week.' : 'No habits yet. Add one with Add anything.'}</p>`;
  const gw = goalsFor('week', ws);
  const all = [0,1,2,3,4,5,6].map(i => add(ws, i)), wt = S.tasks.filter(x => x.date && x.date >= ws && x.date <= all[6]);
  const movedTo = x => !x.date ? 'Someday' : weekStart(x.date) === ws ? WDN[wdi(x.date)] : short(x.date);
  const ghosts = d => S.tasks.filter(x => x.date !== d && (x.moved || []).includes(d));
  const dayName = (d, i) => `${WDL[i]} ${dm(d)}${d === t ? ' · Today' : ''}`;
  // empty days fold into one line; today always gets its own line
  let days = '', run = [];
  const flush = () => { if (!run.length) return; const a = run[0], b = run[run.length - 1];
    days += `<div class="wday-fold${a === t ? ' is-today' : ''}"><span>${a === b ? dayName(a, wdi(a)) : `${WDL[wdi(a)]} ${dm(a)} to ${WDL[wdi(b)]} ${dm(b)}`}</span><span>Nothing planned</span></div>`; run = []; };
  all.forEach((d, i) => {
    const l = tasksOn(d), gh = ghosts(d);
    if (!l.length && !gh.length) { if (d === t) { flush(); run = [d]; flush(); } else run.push(d); return; }
    flush();
    days += `<section class="wday" aria-label="${WDL[i]} ${dm(d)}"><div class="wday-head${d === t ? ' is-today' : ''}"><span>${dayName(d, i)}</span><span>${l.length ? `${l.length} task${l.length !== 1 ? 's' : ''}` : `${gh.length} moved`}</span></div><div class="list">`
      + l.map(x => taskRow(x, { handle: false })).join('')
      + gh.map(x => `<div class="task task-ghost"><span class="task-title" title="${E(x.title)}">${E(x.title)}</span><span class="task-tag">Moved to ${E(movedTo(x))}</span></div>`).join('') + '</div></section>';
  });
  flush();
  const hl = w.highlights || [];
  const items = `<div class="list list-items" aria-label="Highlights">` + hl.map((x, i) => `<div class="item"><span class="item-text" title="${E(x)}">${E(x)}</span><span class="item-actions"><button class="btn btn-icon btn-danger" type="button" data-act="hl-del" data-i="${i}" aria-label="Delete ${E(x)}" title="Delete">${I.trash}</button></span></div>`).join('') + `<p class="empty empty-none">No highlights yet.</p><label class="add"><span class="add-icon">${I.plus}</span><input type="text" placeholder="Add a highlight" aria-label="Add a highlight" data-act="hl-add" id="hl-add"></label></div>`;
  const desc = w.description || '';
  const main = `<main class="col col-main">${offBar()}<h1 class="headline">Week of ${dm(ws).replace(/ (\w+)$/, (m, x) => ' ' + MON.find(n => n.startsWith(x)))}</h1>`
    + csec('Tasks by day', `<div class="week-days">${days}</div>`, wt.length ? `${wt.length} task${wt.length !== 1 ? 's' : ''}, ${wt.filter(x => x.done).length} done, ${wt.filter(stuck).length} stuck` : '', 'w-tasks')
    // habits sit in a card under the tasks, with the same heading as the other sections (Sid's pick)
    + csec('Habits', grid, hb ? `${A} of ${B} this week` : '', 'w-habits').replace('class="collapse"', 'class="collapse collapse-card"')
    + csec('Goals', gw.length ? rows(gw.map(g => goalRow(g.name, goalText(g), g.id))) : '<p class="card-sub is-empty">No goals this week.</p>', `${gw.length} this week`, 'w-goals')
    + csec('Highlights', items, hl.length ? String(hl.length) : '', 'w-hl')
    + csec('Describe your week', `<textarea id="wk-desc" class="notefield" maxlength="280" placeholder="A few lines on how the week went" aria-label="Describe your week" aria-describedby="wk-desc-n" data-act="wdesc">${E(desc)}</textarea><p class="notefield-foot" id="wk-desc-n">${desc.length} of 280</p>`, '', 'w-desc')
    + '</main>';
  return `<div class="day-cols two"><aside class="col col-side">${tracker}</aside>${main}</div>`;
}

// ---------- habits view ----------
const habitCount = (h, ds) => { let a = 0, b = 0; ds.forEach(d => { if (dueOn(h, d)) { b++; if (S.habitLog[h.id + '|' + d]) a++; } }); return [a, b]; };
// one tick box; past and today can be ticked, future days stay locked
function hcell(h, d, t, label, sm) {
  if (!dueOn(h, d)) return `<span class="hcell-off${sm ? ' is-sm' : ''}" aria-hidden="true"></span>`;
  const on = !!S.habitLog[h.id + '|' + d], later = d > t, now = d === t;
  const tick = sm ? I.tick.replace('<path ', '<path pathLength="1" ') : I.tick.replace('width="14" height="14"', 'width="18" height="18"').replace('<path ', '<path pathLength="1" ');
  return `<label class="hcheck${sm ? ' hcheck-sm' : ''}${now ? ' is-today' : ''}"><input type="checkbox" aria-label="${E(h.name)}, ${label}${now ? ' (today)' : ''}" data-act="hlog" data-id="${h.id}" data-date="${d}" id="hx-${h.id}-${d}"${on ? ' checked' : ''}${later ? ' disabled' : ''}><span class="hcheck-box">${tick}</span></label>`;
}
// ---------- habit analytics: layout previews on sample data (?analytics=a|b|c) ----------
function sampleHabits(t) {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const defs = [['Read 20 pages', 'do', [0,1,2,3,4,5,6], 0.55, 0.3], ['Gym', 'do', [0,2,4], 0.6, 0.2], ['Sleep by 11', 'do', [0,1,2,3,4,5,6], 0.5, 0.15], ['No sugar', 'avoid', [0,1,2,3,4,5,6], 0.65, 0.1]];
  const days = [...Array(84)].map((_, i) => add(t, i - 83));
  return defs.map(([name, type, dd, base, lift]) => {
    const log = new Set();
    days.forEach((d, i) => { if (dd.includes(wdi(d)) && rnd() < base + lift * i / 83 - (wdi(d) > 4 ? 0.15 : 0)) log.add(d); });
    return { name, type, days: dd, log };
  });
}
function habitStats(h, t) {
  const due = d => h.days.includes(wdi(d));
  const ws = weekStart(t), weeks = [...Array(12)].map((_, i) => add(ws, (i - 11) * 7));
  const rate = ds => { const dd = ds.filter(d => d <= t && due(d)); return dd.length ? dd.filter(d => h.log.has(d)).length / dd.length : null; };
  const weekly = weeks.map(w => rate([0,1,2,3,4,5,6].map(i => add(w, i))));
  const last30 = rate([...Array(30)].map((_, i) => add(t, i - 29)));
  let cur = 0, best = 0, run = 0, d = add(t, -83), curDone = false;
  for (; d <= t; d = add(d, 1)) { if (!due(d)) continue; if (h.log.has(d)) { run++; best = Math.max(best, run); } else run = 0; }
  // current streak: count back from today, today can still be open
  for (d = t; d >= add(t, -83); d = add(d, -1)) { if (!due(d)) continue; if (h.log.has(d)) cur++; else if (d === t && !curDone) { curDone = true; continue; } else break; }
  const wd = [0,1,2,3,4,5,6].map(i => { const ds = [...Array(84)].map((_, k) => add(t, k - 83)).filter(x => wdi(x) === i && x <= t && due(x)); return ds.length ? ds.filter(x => h.log.has(x)).length / ds.length : null; });
  return { weeks, weekly, last30, cur, best, wd };
}
const pct = v => v == null ? '–' : Math.round(v * 100) + '%';
function spark(vals, label) {
  const w = 120, h = 28, pts = vals.map((v, i) => v == null ? null : [4 + i * (w - 8) / (vals.length - 1), h - 4 - v * (h - 8)]).filter(Boolean);
  const last = pts[pts.length - 1];
  return `<svg class="viz-spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${E(label)}"><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--color-accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="4" fill="var(--color-accent)" stroke="var(--color-bg)" stroke-width="2"/></svg>`;
}
function lineChart(weeks, vals) {
  const W = 640, H = 200, L = 40, Rt = 16, T = 12, B = 28, iw = W - L - Rt, ih = H - T - B;
  const x = i => L + i * iw / (vals.length - 1), y = v => T + ih - v * ih;
  const grid = [0, 0.5, 1].map(v => `<line x1="${L}" x2="${W - Rt}" y1="${y(v)}" y2="${y(v)}" class="viz-grid"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" class="viz-tick">${v * 100}%</text>`).join('');
  const xs = weeks.map((w, i) => i % 3 === 0 || i === weeks.length - 1 ? `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" class="viz-tick">${dm(w)}</text>` : '').join('');
  const pts = vals.map((v, i) => [x(i), y(v)]);
  const area = `M${pts[0][0]},${y(0)} L${pts.map(p => p.join(',')).join(' L')} L${pts[pts.length - 1][0]},${y(0)} Z`;
  const dots = pts.map((p, i) => `<g class="viz-hit"><rect x="${p[0] - iw / vals.length / 2}" y="${T}" width="${iw / vals.length}" height="${ih}" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--color-accent)" stroke="var(--color-bg)" stroke-width="2"/><title>Week of ${dm(weeks[i])}: ${pct(vals[i])}</title></g>`).join('');
  const lp = pts[pts.length - 1];
  return `<svg class="viz-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of habits done each week, last 12 weeks">${grid}${xs}<path d="${area}" fill="var(--color-accent)" opacity="0.1"/><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--color-accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${dots}<text x="${lp[0] - 8}" y="${lp[1] - 10}" text-anchor="end" class="viz-val">${pct(vals[vals.length - 1])}</text></svg>`;
}
function weekdayBars(rates) {
  const W = 320, H = 140, T = 20, B = 24, ih = H - T - B, bw = 24, gap = (W - 7 * bw) / 7;
  const ok = rates.filter(v => v != null), hi = Math.max(...ok), lo = Math.min(...ok);
  return `<svg class="viz-bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="Share done by weekday"><line x1="0" x2="${W}" y1="${T + ih}" y2="${T + ih}" class="viz-grid"/>` + rates.map((v, i) => {
    const x = gap / 2 + i * (bw + gap), hgt = Math.max(2, (v || 0) * ih), y0 = T + ih - hgt;
    const lab = v === hi || v === lo ? `<text x="${x + bw / 2}" y="${y0 - 6}" text-anchor="middle" class="viz-val">${pct(v)}</text>` : '';
    return `<g><path d="M${x},${T + ih} V${y0 + 4} Q${x},${y0} ${x + 4},${y0} H${x + bw - 4} Q${x + bw},${y0} ${x + bw},${y0 + 4} V${T + ih} Z" fill="var(--color-accent)"/>${lab}<text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle" class="viz-tick">${WDN[i]}</text><title>${WDL[i]}: ${pct(v)}</title></g>`;
  }).join('') + '</svg>';
}
function heat(h, st, t) {
  // 12 weeks as columns, Monday to Sunday as rows
  const c = 14, g = 2;
  let cells = '';
  st.weeks.forEach((w, i) => [0,1,2,3,4,5,6].forEach(k => {
    const d = add(w, k); if (d > t) return;
    const due = h.days.includes(k), on = h.log.has(d);
    cells += `<rect x="${i * (c + g)}" y="${k * (c + g)}" width="${c}" height="${c}" rx="3" class="${!due ? 'viz-off' : on ? 'viz-on' : 'viz-miss'}"><title>${short(d)}: ${!due ? 'not planned' : on ? (h.type === 'avoid' ? 'kept' : 'done') : (h.type === 'avoid' ? 'slipped' : 'missed')}</title></rect>`;
  }));
  return `<svg class="viz-heat" width="${12 * (c + g) - g}" height="${7 * (c + g) - g}" viewBox="0 0 ${12 * (c + g) - g} ${7 * (c + g) - g}" role="img" aria-label="${E(h.name)}, last 12 weeks">${cells}</svg>`;
}
function analyticsPreview(kind) {
  const t = today(), hs = sampleHabits(t), st = hs.map(h => habitStats(h, t));
  const word = h => h.type === 'avoid' ? 'kept' : 'done';
  const note = '<p class="viz-sample" role="note">Sample data. This preview uses made-up habits so you can judge the layout.</p>';
  const streak = (h, x) => `Streak ${x.cur} day${x.cur !== 1 ? 's' : ''}, best ${x.best}`;
  if (kind === 'a') {
    // A: one quiet row per habit
    return note + '<div class="viz-rows">' + hs.map((h, i) => { const x = st[i]; return `<div class="viz-row"><span class="viz-name">${E(h.name)}${h.type === 'avoid' ? '<span class="hg-tag">Avoid</span>' : ''}</span>${spark(x.weekly, `${h.name}, last 12 weeks`)}<span class="viz-stat">${pct(x.last30)} ${word(h)}, last 30 days</span><span class="viz-stat">${streak(h, x)}</span></div>`; }).join('') + '</div>';
  }
  if (kind === 'b') {
    // B: overall trend, weekday pattern, then per habit numbers
    const all = st[0].weeks.map((_, k) => { const v = st.map(x => x.weekly[k]).filter(v => v != null); return v.reduce((a, b) => a + b, 0) / v.length; });
    const wd = [0,1,2,3,4,5,6].map(k => { const v = st.map(x => x.wd[k]).filter(v => v != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; });
    return note + `<div class="viz-b"><section class="viz-panel viz-wide"><h2 class="viz-h">Each week</h2><p class="viz-sub">Share of planned habits done, last 12 weeks</p>${lineChart(st[0].weeks, all)}</section>`
      + `<section class="viz-panel"><h2 class="viz-h">By weekday</h2><p class="viz-sub">Share done, last 12 weeks</p>${weekdayBars(wd)}</section>`
      + `<section class="viz-panel"><h2 class="viz-h">Streaks</h2><div class="viz-list">${hs.map((h, i) => `<div class="goal"><span class="goal-name">${E(h.name)}</span><span class="goal-count">${st[i].cur} now, best ${st[i].best}</span></div>`).join('<div class="divider" role="separator"></div>')}</div></section></div>`;
  }
  // C: a 12-week grid per habit
  return note + '<div class="viz-cards">' + hs.map((h, i) => { const x = st[i]; return `<section class="viz-panel"><div class="hcal-head"><span class="viz-name">${E(h.name)}${h.type === 'avoid' ? '<span class="hg-tag">Avoid</span>' : ''}</span><span class="goal-count">${pct(x.last30)} ${word(h)}</span></div>${heat(h, x, t)}<p class="viz-sub">${streak(h, x)}</p></section>`; }).join('') + '</div>'
    + '<p class="viz-sub viz-key"><span class="viz-sw viz-on"></span>Done or kept <span class="viz-sw viz-miss"></span>Missed <span class="viz-sw viz-off"></span>Not planned</p>';
}

function habitsView() {
  const t = today(), mode = hmode(), d0 = R.date;
  if (['a', 'b', 'c'].includes(QS.get('analytics'))) return `<div class="day-cols one"><main class="col col-main"><div class="habits-top"><h1 class="headline">Habit trends</h1></div>${analyticsPreview(QS.get('analytics'))}</main></div>`;
  const ds = mode === 'week' ? [0,1,2,3,4,5,6].map(i => add(d0, i)) : [...Array(daysIn(d0))].map((_, i) => d0.slice(0, 8) + p2(i + 1));
  const name = h => `<button class="name-edit" type="button" data-act="edit-habit" data-id="${h.id}" title="Edit ${E(h.name)}">${E(h.name)}</button>${h.type === 'avoid' ? '<span class="hg-tag">Avoid</span>' : ''}`;
  const toggle = `<div class="seg habits-mode" role="group" aria-label="Show habits by">${[['Week', 'week'], ['Month', 'month']].map(([l, v]) => `<button type="button" class="seg-btn${v === mode ? ' is-on' : ''}" data-act="hmode" data-mode="${v}" aria-pressed="${v === mode}">${l}</button>`).join('')}</div>`;
  let body = '', A = 0, B = 0;
  if (!S.habits.length) body = '<p class="card-sub is-empty">No habits yet. Add one with Add anything.</p>';
  else if (mode === 'week') {
    const ti = ds.indexOf(t);
    body = `<table class="hgrid"><colgroup><col>${'<col class="hg-day">'.repeat(7)}<col class="hg-total"></colgroup><thead><tr><th scope="col" class="hg-name">Habit</th>` + ds.map((d, i) => `<th scope="col"${i === ti ? ' class="is-today"' : ''}><abbr title="${WDN[i]} ${dm(d)}">${'MTWTFSS'[i]}</abbr></th>`).join('') + '<th scope="col" class="hg-total">Total</th></tr></thead><tbody>'
      + S.habits.map(h => { const [a, b] = habitCount(h, ds); A += a; B += b; return `<tr><th scope="row" class="hg-name">${name(h)}</th>${ds.map((d, i) => `<td>${hcell(h, d, t, WDN[i])}</td>`).join('')}<td class="hg-total">${a} of ${b}</td></tr>`; }).join('') + '</tbody></table>';
  } else if (QS.get('hm') === 'b') {
    // B: a small month calendar per habit
    const first = wdi(d0);
    body = '<div class="hcal-grid">' + S.habits.map(h => { const [a, b] = habitCount(h, ds); A += a; B += b;
      return `<section class="hcal" aria-label="${E(h.name)}"><div class="hcal-head"><span class="hcal-name">${name(h)}</span><span class="goal-count">${a} of ${b}</span></div><div class="hcal-days">${WDN.map(x => `<span class="hcal-wd" aria-hidden="true">${x[0]}</span>`).join('')}${'<span aria-hidden="true"></span>'.repeat(first)}${ds.map(d => hcell(h, d, t, short(d), true)).join('')}</div></section>`; }).join('') + '</div>';
  } else {
    // A: one strip per habit, a box for every day of the month
    body = `<div class="hstrip-wrap"><table class="hgrid hstrip"><thead><tr><th scope="col" class="hg-name">Habit</th>${ds.map(d => `<th scope="col"${d === t ? ' class="is-today"' : ''}><abbr title="${short(d)}">${+d.slice(8)}</abbr></th>`).join('')}<th scope="col" class="hg-total">Total</th></tr></thead><tbody>`
      + S.habits.map(h => { const [a, b] = habitCount(h, ds); A += a; B += b; return `<tr><th scope="row" class="hg-name">${name(h)}</th>${ds.map(d => `<td>${hcell(h, d, t, short(d), true)}</td>`).join('')}<td class="hg-total">${a} of ${b}</td></tr>`; }).join('') + '</tbody></table></div>';
  }
  const period = mode === 'week' ? 'this week' : 'this month';
  const main = `<main class="col col-main">${offBar()}<div class="habits-top"><h1 class="headline">Habits</h1>${toggle}</div>`
    + `<section class="habits-body" aria-label="Habits ${period}"><p class="habits-sum">${S.habits.length ? `${A} of ${B} ${period}` : ''}</p>${body}</section></main>`;
  return `<div class="day-cols one">${main}</div>`;
}

// ---------- month view ----------
function monthView() {
  const m = R.date, n = daysIn(m), first = wdi(m), t = today();
  const prevN = daysIn(addMonths(m, -1));
  let cells = WDN.map(d => `<span class="mgrid-wd">${d}</span>`).join('');
  for (let k = 0; k < first; k++) { const d = add(m, k - first); cells += `<a href="${link('day', d)}" class="mday is-out" aria-label="${long(d)}"><span class="mday-num">${prevN - first + 1 + k}</span><span class="mday-meta"></span></a>`; }
  for (let i = 1; i <= n; i++) {
    const d = m.slice(0, 8) + p2(i), c = tasksOn(d).length, due = S.tasks.filter(x => x.due === d && !x.done);
    let meta = c ? `<span>${c} task${c !== 1 ? 's' : ''}</span>` : '';
    if (due.length) meta += `<span class="due" title="${E(due.map(x => x.title).join(', '))}">Due</span>`;
    cells += `<a href="${link('day', d)}" class="mday${d === t ? ' is-today' : ''}"${d === t ? ' aria-current="date"' : ''} aria-label="${long(d)}${c ? `, ${c} task${c !== 1 ? 's' : ''}` : ''}${due.length ? ', something due' : ''}"><span class="mday-num">${i}</span><span class="mday-meta">${meta}</span></a>`;
  }
  const tail = (7 - (first + n) % 7) % 7;
  for (let k = 1; k <= tail; k++) { const d = add(m, n - 1 + k); cells += `<a href="${link('day', d)}" class="mday is-out" aria-label="${long(d)}"><span class="mday-num">${k}</span><span class="mday-meta"></span></a>`; }
  const gm = goalsFor('month', m);
  const due = S.tasks.filter(x => x.due && x.due.startsWith(m.slice(0, 7)) && !x.done).sort((a, b) => a.due < b.due ? -1 : 1);
  const we = add(weekStart(t), 6), soon = due.filter(x => x.due <= we), later = due.filter(x => x.due > we);
  const grp = (h, l) => `<div class="pair-col"><h3>${h}</h3>${rows(l.map(x => goalRow(x.title, short(x.due))))}</div>`;
  const dueBody = due.length ? [soon.length ? grp('This week', soon) : '', later.length ? grp('Later this month', later) : ''].filter(Boolean).join('<div class="divider" role="separator"></div>') : '<p class="card-sub is-empty">Nothing due this month.</p>';
  const main = `<main class="col col-main month-main">${offBar()}<h1 class="headline">${MON[parse(m).getMonth()]} ${parse(m).getFullYear()}</h1><div class="mgrid">${cells}</div>`
    + csec('Goals', gm.length ? rows(gm.map(g => goalRow(g.name, goalText(g), g.id))) : '<p class="card-sub is-empty">No goals this month.</p>', `${gm.length} this month`, 'm-goals')
    + (() => { const ds = [...Array(n)].map((_, i) => m.slice(0, 8) + p2(i + 1)), st = S.habits.map(h => habitCount(h, ds));
        return csec('Habits', S.habits.length ? rows(S.habits.map((h, i) => `<div class="goal"><span class="goal-name" title="${E(h.name)}">${E(h.name)}${h.type === 'avoid' ? '<span class="hg-tag">Avoid</span>' : ''}</span><span class="goal-count">${st[i][0]} of ${st[i][1]}</span></div>`)) + `<a class="btn btn-secondary m-habits-link" href="${link('habits', m)}" data-act="to-habits-month">Open in Habits</a>` : '<p class="card-sub is-empty">No habits yet. Add one with Add anything.</p>', S.habits.length ? `${st.reduce((x, y) => x + y[0], 0)} of ${st.reduce((x, y) => x + y[1], 0)} this month` : '', 'm-habits'); })()
    + '</main>';
  return `<div class="day-cols two-r">${main}<aside class="col col-side">${card('Due this month', dueBody, 'due')}</aside></div>`;
}

// ---------- render ----------
const root = document.getElementById('app');
function render() {
  const a = document.activeElement, fid = a && a.id, sel = a && 'selectionStart' in a ? [a.selectionStart, a.selectionEnd] : null;
  document.documentElement.dataset.theme = S.meta.theme === 'dark' ? 'dark' : 'light';
  const body = R.view === 'week' ? weekView() : R.view === 'month' ? monthView() : R.view === 'habits' ? habitsView() : dayView();
  root.innerHTML = `<div class="theme-scope day">${header()}${body}</div>`;
  document.title = `Sift, ${R.view === 'habits' ? 'habits' : R.view === 'day' ? long(R.date) : R.view === 'week' ? 'week of ' + dm(R.date) : MON[parse(R.date).getMonth()] + ' ' + parse(R.date).getFullYear()}`;
  if (fid) { const el = document.getElementById(fid); if (el) { el.focus({ preventScroll: true }); if (sel && 'setSelectionRange' in el) try { el.setSelectionRange(...sel); } catch {} } }
}
setInterval(() => { $$('[data-clock]').forEach(e => e.textContent = hm()); $$('[data-tz]').forEach(e => e.textContent = hm(e.dataset.tz)); }, 20000);

// ---------- popover date picker ----------
let pop = null;
function closePop(focusBack = true) { if (!pop) return; const f = pop.from; pop.el.remove(); pop = null; document.removeEventListener('mousedown', outside, true); if (focusBack && f && f.isConnected) f.focus(); }
function outside(e) { if (pop && !pop.el.contains(e.target) && e.target !== pop.from && !pop.from.contains(e.target)) closePop(false); }
function openPicker(from, value, onPick, where = document.body) {
  closePop(false);
  const el = document.createElement('div');
  el.className = 'picker pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pick a date');
  pop = { el, from, month: monthStart(value || today()), value, onPick };
  where.appendChild(el); drawPicker();
  const r = from.getBoundingClientRect(), w = el.offsetWidth;
  el.style.top = Math.min(r.bottom + 8, innerHeight - el.offsetHeight - 8) + 'px';
  el.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
  document.addEventListener('mousedown', outside, true);
  (el.querySelector('.cal-day.is-picked') || el.querySelector('.cal-day.is-today') || el.querySelector('.cal-day')).focus();
}
function drawPicker() {
  const m = pop.month, y = parse(m).getFullYear(), mi = parse(m).getMonth();
  const years = []; for (let k = y - 2; k <= y + 3; k++) years.push(k);
  pop.el.innerHTML = `<div class="picker-head"><button class="btn btn-icon btn-sm" type="button" data-p="prev" aria-label="Previous month">${I.left}</button>`
    + `<select class="select" aria-label="Month" data-p="month">${MON.map((n, i) => `<option value="${i}"${i === mi ? ' selected' : ''}>${n.slice(0, 3)}</option>`).join('')}</select>`
    + `<select class="select select-year" aria-label="Year" data-p="year">${years.map(k => `<option${k === y ? ' selected' : ''}>${k}</option>`).join('')}</select>`
    + `<button class="btn btn-icon btn-sm" type="button" data-p="next" aria-label="Next month">${I.right}</button></div>`
    + calGrid(m, { picked: pop.value, act: 'pick' }).replace(/href="[^"]*"/g, 'href="#"')
    + `<div class="picker-foot"><button class="btn btn-secondary" type="button" data-p="today">Today</button></div>`;
}
document.addEventListener('click', e => {
  if (!pop || !pop.el.contains(e.target)) return;
  const b = e.target.closest('[data-p],[data-act="pick"]'); if (!b) return;
  e.preventDefault();
  if (b.dataset.act === 'pick') { const cb = pop.onPick, d = b.dataset.date; closePop(); cb(d); return; }
  const p = b.dataset.p;
  if (p === 'prev' || p === 'next') { pop.month = addMonths(pop.month, p === 'prev' ? -1 : 1); drawPicker(); pop.el.querySelector(`[data-p="${p}"]`).focus(); }
  if (p === 'today') { const cb = pop.onPick; closePop(); cb(today()); }
}, true);
document.addEventListener('change', e => {
  if (!pop || !pop.el.contains(e.target)) return;
  const y = +pop.el.querySelector('[data-p="year"]').value, mi = +pop.el.querySelector('[data-p="month"]').value;
  pop.month = `${y}-${p2(mi + 1)}-01`; const k = e.target.dataset.p; drawPicker(); pop.el.querySelector(`[data-p="${k}"]`).focus();
}, true);

// ---------- actions ----------
function onClick(e) {
  const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT' || b.tagName === 'TEXTAREA') return;
  const a = b.dataset.act, row = b.closest('[data-task]'), t = row && task(row.dataset.task);
  if (a === 'edit-goal' || a === 'edit-habit') { const it = a === 'edit-goal' ? S.goals.find(x => x.id === b.dataset.goal) : S.habits.find(x => x.id === b.dataset.id); if (it) openEdit(a === 'edit-goal' ? 'goal' : 'habit', it); return; }
  if (a === 'goal-plus') {
    const g = S.goals.find(x => x.id === b.dataset.goal); if (!g) return;
    g.manual = (g.manual || 0) + 1; save(); render();
    toast(`${g.name}: ${goalText(g)}`, () => { g.manual = Math.max(0, (g.manual || 0) - 1); save(); render(); toast(`${g.name}: ${goalText(g)}`); });
    return;
  }
  if (a === 'edit-task' && t) { openEditTask(t); return; }
  if (a === 'to-today' && t) { moveTask(t, today(), false); save(); render(); toast('Moved to Today'); return; }
  if (a === 'tomorrow' && t) { if (t.date) moveTask(t, add(t.date < today() ? today() : t.date, 1), true); else moveTask(t, add(today(), 1), false); save(); render(); }
  else if (a === 'delete' && t) { S.tasks = S.tasks.filter(x => x !== t); save(); render(); }
  else if (a === 'stuck-delete') { S.tasks = S.tasks.filter(x => x.id !== b.dataset.id); save(); render(); }
  else if (a === 'stuck-pick') { const s = task(b.dataset.id); openPicker(b, s.date, d => { moveTask(s, d, d > s.date); save(); render(); }); }
  else if (a === 'to-habits-month') { e.preventDefault(); S.meta.hmode = 'month'; save(); go('habits', R.date); }
  else if (a === 'back-today') { const t = today(), u = unitOf(R.view); calMonth = monthStart(t); go(R.view, u === 'day' ? t : u === 'week' ? weekStart(t) : monthStart(t)); }
  else if (a === 'prev' || a === 'next') { const k = a === 'prev' ? -1 : 1, u = unitOf(R.view); go(R.view, u === 'day' ? add(R.date, k) : u === 'week' ? add(R.date, 7 * k) : addMonths(R.date, k)); }
  else if (a === 'hmode') { S.meta.hmode = b.dataset.mode; save(); go('habits', b.dataset.mode === 'month' ? monthStart(R.date) : (R.date.slice(0, 7) === today().slice(0, 7) ? weekStart(today()) : R.date)); readHash(); render(); }
  else if (a === 'pick-head') openPicker(b, R.view === 'month' ? R.date : R.date, d => go(R.view, d));
  else if (a === 'cal-prev' || a === 'cal-next') { calMonth = addMonths(calMonth, a === 'cal-prev' ? -1 : 1); render(); $(`[data-act="${a}"]`).focus(); }
  else if (a === 'cal-today') { calMonth = monthStart(today()); render(); const x = $('[data-act="cal-next"]'); if (x) x.focus(); }
  else if (a === 'open-add') openAdd();
  else if (a === 'hl-del') { const w = wk(R.date); w.highlights.splice(+b.dataset.i, 1); save(); render(); }
}
function onChange(e) {
  const el = e.target, a = el.dataset.act; if (!a) return;
  const d = R.date;
  if (a === 'done') { const t = task(el.closest('[data-task]').dataset.task); t.done = el.checked; save(); render(); }
  else if (a === 'pill') { const k = el.dataset.id + '|' + d; if (el.checked) S.dayHabit[k] = true; else delete S.dayHabit[k]; save(); render(); }
  else if (a === 'hlog') { const k = el.dataset.id + '|' + el.dataset.date; if (el.checked) S.habitLog[k] = true; else delete S.habitLog[k]; save(); render(); }
  else if (a === 'checkin') {
    let v = el.value.trim();
    if (el.dataset.metric === 'wake') { if (/^\d{2}$/.test(v)) v = v + ':00'; else if (v && !/^\d{2}:\d{2}$/.test(v)) { hint(el, 'wake', true); return; } }
    (S.checkins[d] ||= {})[el.dataset.metric] = v; el.value = v; el.dataset.prev = v; save();
    // update this field in place, so a click on the next field isn't lost to a redraw
    const f = el.closest('.field'), st = band(el.dataset.metric, v), w = f.querySelector('.chip-word');
    if (st) f.dataset.state = st; else delete f.dataset.state;
    w.classList.remove('is-hint'); delete w.dataset.was; w.textContent = st ? WORD[st] : '';
  }
  else if (a === 'mood') { (S.checkins[d] ||= {}).mood = el.value; save(); }
  else if (a === 'dayline') { day(d).line = el.value; save(); }
  else if (a === 'sticky') { day(d).sticky = el.value; save(); }
  else if (a === 'weight') { const v = el.value.trim().replace(',', '.').replace(/\.$/, ''); wk(d).weight = v === '' ? null : v; el.value = v; el.dataset.prev = v; save();
    const p = weekStats(add(d, -7)), old = document.getElementById('wk-weight-d'), tmp = document.createElement('div');
    tmp.innerHTML = delta(v === '' ? null : v, p.weight, 'kg'); const n = tmp.firstChild; n.id = 'wk-weight-d'; old.replaceWith(n); }
  else if (a === 'wdesc') { wk(d).description = el.value; save(); }
  else if (a === 'theme') { S.meta.theme = el.checked ? 'dark' : 'light'; save(); document.documentElement.dataset.theme = S.meta.theme; }
}
// ---------- field rules: bad characters never get in ----------
const HINT = { wake: 'Use hh:mm', sleep: '0 to 100', steps: 'Digits only', weight: 'Like 72.5' };
function cleanWake(raw) {
  let out = '';
  for (const c of raw.replace(/\D/g, '')) {
    const n = out.length, v = +c;
    if (n === 0) { if (v > 2) { out = '0' + c; continue; } out += c; }
    else if (n === 1) { if (out[0] === '2' && v > 3) break; out += c; }
    else if (n === 2) { if (v > 5) break; out += c; }
    else if (n === 3) out += c;
    if (out.length === 4) break;
  }
  return out.length > 2 ? out.slice(0, 2) + ':' + out.slice(2) : out;
}
function cleanField(kind, raw) {
  if (kind === 'wake') return cleanWake(raw);
  if (kind === 'sleep') { const d = raw.replace(/\D/g, '').slice(0, 3); return d === '' || +d <= 100 ? String(d === '' ? '' : +d) : null; }
  if (kind === 'steps') { const d = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 6); return d; }
  if (kind === 'weight') { const m = /^(\d{0,3})(?:[.,](\d?))?$/.exec(raw.trim()); return m ? m[1] + (raw.includes('.') || raw.includes(',') ? '.' + (m[2] || '') : '') : null; }
  return raw;
}
function hint(el, kind, on) {
  const w = kind === 'weight' ? document.getElementById('wk-weight-d') : document.getElementById('ci-' + kind + '-w');
  if (!w) return;
  if (on) { w.dataset.was ??= w.textContent; w.textContent = HINT[kind]; w.classList.add('is-hint'); clearTimeout(w._t); w._t = setTimeout(() => hint(el, kind, false), 2500); }
  else if (w.classList.contains('is-hint')) { w.textContent = w.dataset.was || ''; delete w.dataset.was; w.classList.remove('is-hint'); }
}
function guard(el) {
  const kind = el.dataset.act === 'weight' ? 'weight' : el.dataset.act === 'checkin' ? el.dataset.metric : null;
  if (!kind) return;
  const prev = el.dataset.prev ?? '', raw = el.value, c = cleanField(kind, raw), next = c == null ? prev : c;
  if (next !== raw) { el.value = next; el.setSelectionRange(next.length, next.length); hint(el, kind, true); }
  el.dataset.prev = el.value;
}
document.addEventListener('focusin', e => { const el = e.target; if (el.dataset && (el.dataset.act === 'checkin' || el.dataset.act === 'weight')) el.dataset.prev = el.value; });
function onInput(e) {
  const el = e.target;
  guard(el);
  if (el.dataset.act === 'wdesc') { $('#wk-desc-n').textContent = `${el.value.length} of 280`; wk(R.date).description = el.value; save(); }
  if (el.dataset.act === 'sticky') { day(R.date).sticky = el.value; save(); }
}
function onKey(e) {
  const el = e.target;
  if (e.key === 'Enter' && (el.dataset.act === 'add-task' || el.dataset.act === 'hl-add')) {
    const v = el.value.trim(); if (!v) return; e.preventDefault();
    if (el.dataset.act === 'add-task') { const d = el.dataset.date; S.tasks.push({ id: uid(), title: v, date: d, done: false, order: nextOrder(d), push_count: 0, goal_id: null, due: null, created: today() }); }
    else wk(R.date).highlights.push(v);
    save(); render(); return;
  }
  if (e.key === 'Enter' && (el.dataset.act === 'checkin' || el.dataset.act === 'weight' || el.dataset.act === 'dayline')) { el.blur(); el.focus(); return; }
  // Alt + up/down moves the focused task
  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    const row = el.closest('[data-task]'); if (!row || !row.hasAttribute('draggable')) return;
    e.preventDefault();
    const t = task(row.dataset.task), l = tasksOn(t.date), i = l.indexOf(t), j = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (j < 0 || j >= l.length) return;
    [l[i], l[j]] = [l[j], l[i]]; l.forEach((x, k) => x.order = k); save(); render();
    const cb = document.getElementById('cb-' + t.id); if (cb) cb.focus();
    return;
  }
  // N and T work unless you're typing (ticking a box doesn't count as typing)
  const typing = !!el.closest('textarea,select,[contenteditable],dialog') || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'button'].includes(el.type));
  if ((e.key === 'n' || e.key === 'N') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) { e.preventDefault(); openAdd(); }
  // T goes back to today
  if ((e.key === 't' || e.key === 'T') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) { e.preventDefault(); calMonth = monthStart(today()); if (R.view === 'day' && R.date === today()) render(); else go('day', today()); }
  if (e.key === 'Escape' && pop) { e.preventDefault(); closePop(); }
}
// remember which cards and sections are open
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.fold) { (S.meta.fold ||= {})[d.dataset.fold] = d.open; save(); } }, true);
// drag to reorder within a day
let drag = null;
document.addEventListener('dragstart', e => { const r = e.target.closest && e.target.closest('.task[draggable]'); if (!r) return; drag = r.dataset.task; r.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', drag); });
document.addEventListener('dragover', e => { const r = e.target.closest && e.target.closest('.task[draggable]'); if (!drag || !r || r.dataset.task === drag) return; e.preventDefault(); $$('.is-drop-above,.is-drop-below').forEach(x => x.classList.remove('is-drop-above', 'is-drop-below')); const b = r.getBoundingClientRect(); r.classList.add(e.clientY < b.top + b.height / 2 ? 'is-drop-above' : 'is-drop-below'); });
document.addEventListener('drop', e => {
  const r = e.target.closest && e.target.closest('.task[draggable]'); if (!drag || !r) return; e.preventDefault();
  const t = task(drag), o = task(r.dataset.task); if (!t || !o || t.date !== o.date) return;
  const l = tasksOn(t.date).filter(x => x !== t), i = l.indexOf(o) + (r.classList.contains('is-drop-below') ? 1 : 0);
  l.splice(i, 0, t); l.forEach((x, k) => x.order = k); save(); render();
});
document.addEventListener('dragend', () => { drag = null; $$('.is-dragging,.is-drop-above,.is-drop-below').forEach(x => x.classList.remove('is-dragging', 'is-drop-above', 'is-drop-below')); });

// ---------- confirmation after an add ----------
let toastT;
function toast(msg, undo) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
  t.textContent = msg;
  if (undo) { const u = document.createElement('button'); u.type = 'button'; u.className = 'toast-undo'; u.textContent = 'Undo'; u.onclick = () => { clearTimeout(toastT); t.classList.remove('is-on'); undo(); }; t.appendChild(u); }
  t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), undo ? 6000 : 3500);
}
const dayList = ds => ds.length === 7 ? 'every day' : ds.map(i => WDN[i]).join(', ');

// ---------- dialogs ----------
function dialog(html, onClose) {
  const d = document.createElement('dialog'); d.className = 'dlg'; d.innerHTML = html;
  document.body.appendChild(d); d.showModal();
  d.addEventListener('close', () => { closePop(false); onClose && onClose(d.returnValue); d.remove(); });
  return d;
}

// Morning sweep: first open of the day, when tasks from earlier days aren't done.
function maybeSweep() {
  const t = today(); if (S.meta.sweptOn === t && !/[?&]sweep\b/.test(location.search)) return;
  const left = S.tasks.filter(x => x.date && x.date < t && !x.done).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.order - b.order);
  if (!left.length) { S.meta.sweptOn = t; save(); return; }
  const pick = {}; left.forEach(x => pick[x.id] = { how: 'today', date: null });
  const allYesterday = left.every(x => x.date === add(t, -1));
  const meta = x => { const p = pick[x.id]; if (p.how === 'pick' && p.date) return [`Moves to ${short(p.date)}`, '']; if (p.how === 'someday') return ['Moves to Someday', '']; if (stuck(x)) return [`Stuck, moved ${x.push_count} times`, ' is-stuck']; if (x.push_count) return [`Moved ${x.push_count === 1 ? 'once' : x.push_count + ' times'}`, '']; return [x.date === add(t, -1) ? 'From yesterday' : `From ${short(x.date)}`, '']; };
  const rowsHtml = () => left.map((x, k) => { const [m, c] = meta(x); return `<div class="sweep-row" data-id="${x.id}"><div class="sweep-text"><span class="sweep-name">${E(x.title)}</span><span class="sweep-meta${c}">${E(m)}</span></div>${seg('sw' + k, [['Today', 'today'], ['Pick a day', 'pick'], ['Someday', 'someday'], ['Delete', 'delete']], pick[x.id].how, `${x.title}: where it goes`, 'seg-danger')}</div>`; }).join('');
  const sum = () => { let a = 0, b = 0, c = 0, s = 0; left.forEach(x => { const h = pick[x.id].how; if (h === 'today' || (h === 'pick' && !pick[x.id].date)) a++; else if (h === 'pick') b++; else if (h === 'someday') s++; else c++; }); return [a && `${a} to today`, b && `${b} to another day`, s && `${s} to Someday`, c && `${c} deleted`].filter(Boolean).join(', '); };
  const n = left.length;
  const d = dialog(`<form method="dialog" class="sweep-form" style="display:contents"><div class="dlg-head"><h2 id="sw-t">${n} task${n !== 1 ? 's' : ''} left from ${allYesterday ? 'yesterday' : 'earlier days'}</h2><p>${n === 1 ? 'It moves' : 'They all move'} to today unless you change ${n === 1 ? 'it' : 'one'}.</p></div><div class="sweep-list">${rowsHtml()}</div><div class="dlg-foot"><span class="dlg-hint" aria-live="polite" data-sum>${sum()}</span><button class="btn btn-primary" value="apply">Start my day</button></div></form>`, v => {
    left.forEach(x => {
      const p = v === 'apply' ? pick[x.id] : { how: 'today' };
      if (p.how === 'delete') S.tasks = S.tasks.filter(y => y !== x);
      else if (p.how === 'someday') toSomeday(x);
      else if (p.how === 'pick' && p.date) moveTask(x, p.date, true);
      else moveTask(x, t, true);
    });
    S.meta.sweptOn = t; save(); render();
  });
  d.setAttribute('aria-labelledby', 'sw-t');
  d.addEventListener('change', e => {
    const r = e.target.closest('.sweep-row'); if (!r) return;
    const x = task(r.dataset.id), v = e.target.value; pick[x.id].how = v;
    const redraw = () => { const [m, c] = meta(x); const el = r.querySelector('.sweep-meta'); el.textContent = m; el.className = 'sweep-meta' + c; d.querySelector('[data-sum]').textContent = sum(); };
    if (v === 'pick') openPicker(e.target.closest('label'), pick[x.id].date || add(t, 1), day => { pick[x.id].date = day; redraw(); }, d);
    redraw();
  });
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { e.preventDefault(); e.stopPropagation(); closePop(); } });
}

// Add box: one place for a task, a habit or a goal.
function openAdd() {
  if ($('dialog.dlg')) return;
  closePop(false);
  const t = today(), ws = weekStart(R.view === 'day' ? R.date : t), ms = monthStart(R.view === 'day' ? R.date : t);
  const gopts = [...goalsFor('week', ws), ...goalsFor('month', ms)];
  const days = 'MTWTFSS'.split('').map((x, i) => `<label class="day-tog"><input type="checkbox" name="days" value="${i}" aria-label="${WDL[i]}" checked>${x}</label>`).join('');
  let when = null, due = null;
  const wkDays = R.view === 'week' && add(R.date, 6) >= t ? [0,1,2,3,4,5,6].map(i => add(R.date, i)) : null;
  const wkDef = wkDays && (wkDays.includes(t) ? t : wkDays[0]);
  const whenSeg = wkDays
    ? '<div class="seg seg-days" role="radiogroup" aria-label="When">' + wkDays.map((x, i) => `<label><input type="radio" name="when" value="d:${x}" aria-label="${WDL[i]} ${dm(x)}"${x === wkDef ? ' checked' : ''}${x < t ? ' disabled' : ''}>${WDN[i]}</label>`).join('') + '<label><input type="radio" name="when" value="someday">Someday</label></div>'
    : seg('when', [['Today', 'today'], ['Tomorrow', 'tomorrow'], ['Pick a date', 'pick'], ['Someday', 'someday']], 'today');
  const whenHint = wkDays ? `Goes on ${short(wkDef)}.` : 'Goes on today.';
  const d = dialog(`<form class="add-form" style="display:contents" novalidate>
<input class="inbox add-main" type="text" name="title" placeholder="What do you want to add?" aria-label="What do you want to add?" autocomplete="off" required>
${seg('kind', [['Task', 'task', 't-task'], ['Habit', 'habit', 't-habit'], ['Goal', 'goal', 't-goal']], 'task', 'What it is')}
<div class="add-rows add-panel p-task"><div class="add-row" role="group" aria-labelledby="ad-w"><span class="add-label" id="ad-w">When</span>${whenSeg}</div>
<div class="add-row" role="group" aria-labelledby="ad-du"><span class="add-label" id="ad-du">Due</span>${seg('due', [['No due date', 'none'], ['Pick a date', 'pick']], 'none')}</div>
${gopts.length ? '' : '<!--'}<div class="add-row"><label class="add-label" for="ad-g">Goal</label><select id="ad-g" name="goal" class="inbox"><option value="">No goal</option>${gopts.map(g => `<option value="${g.id}">${E(g.name)}</option>`).join('')}</select></div>${gopts.length ? '' : '-->'}</div>
<div class="add-rows add-panel p-habit"><div class="add-row" role="group" aria-labelledby="ad-ty"><span class="add-label" id="ad-ty">Type</span>${seg('type', [['Do', 'do'], ['Avoid', 'avoid']], 'do')}</div>
<div class="add-row" role="group" aria-labelledby="ad-dy"><span class="add-label" id="ad-dy">Days</span><div class="days">${days}</div></div></div>
<div class="add-rows add-panel p-goal"><div class="add-row" role="group" aria-labelledby="ad-f"><span class="add-label" id="ad-f">For</span>${seg('for', [['This week', 'week'], ['This month', 'month']], 'week')}</div>
<div class="add-row"><label class="add-label" for="ad-tg">Target</label><div class="add-pair"><label class="inbox" for="ad-tg"><input id="ad-tg" name="target" type="text" inputmode="numeric" placeholder="Number, like 4" aria-describedby="ad-tgh"></label><label class="inbox" for="ad-un"><input id="ad-un" name="unit" type="text" placeholder="Unit, like books" aria-label="Unit"></label></div></div></div>
<p class="dlg-err app-note" role="alert" hidden></p>
<div class="dlg-foot"><span class="dlg-hint"><span class="add-hint h-task" data-when-hint>${whenHint}</span><span class="add-hint h-habit" data-type-hint>Shows as a pill on its days.</span><span class="add-hint h-goal" id="ad-tgh">No target? It shows a count instead.</span></span><span class="dlg-actions"><button class="btn btn-secondary" type="button" data-act="add-cancel">Cancel</button><button class="btn btn-primary add-go go-task" type="submit">Add task</button><button class="btn btn-primary add-go go-habit" type="submit">Add habit</button><button class="btn btn-primary add-go go-goal" type="submit">Add goal</button></span></div></form>`);
  // Cancel, Escape (native) and a click outside the box all close it without adding
  d.querySelector('[data-act="add-cancel"]').addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); });
  d.setAttribute('aria-label', 'Add');
  const f = d.querySelector('form'), hint = d.querySelector('[data-when-hint]');
  f.title.focus();
  d.addEventListener('change', e => {
    if (e.target.name === 'type') d.querySelector('[data-type-hint]').textContent = e.target.value === 'avoid' ? 'Avoid habits are ticked in the week grid.' : 'Shows as a pill on its days.';
    if (e.target.name === 'due') {
      const lab = e.target.closest('label'), txt = [...lab.childNodes].find(n => n.nodeType === 3);
      if (e.target.value === 'pick') openPicker(lab, due || add(t, 7), day => { due = day; txt.textContent = `Due ${short(day)}`; }, d);
      else { due = null; const pl = d.querySelector('input[name="due"][value="pick"]').closest('label'); [...pl.childNodes].find(n => n.nodeType === 3).textContent = 'Pick a date'; }
    }
    if (e.target.name === 'when') {
      if (e.target.value === 'pick') openPicker(e.target.closest('label'), when || add(t, 1), day => { when = day; hint.textContent = `Goes on ${short(day)}.`; }, d);
      else if (e.target.value.startsWith('d:')) { when = null; hint.textContent = `Goes on ${short(e.target.value.slice(2))}.`; }
      else { when = null; hint.textContent = e.target.value === 'today' ? 'Goes on today.' : e.target.value === 'tomorrow' ? `Goes on ${short(add(t, 1))}.` : 'Someday means no date.'; }
    }
  });
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { e.preventDefault(); e.stopPropagation(); closePop(); } });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const title = f.title.value.trim(), err = d.querySelector('.dlg-err');
    if (!title) { err.textContent = 'Type what you want to add first.'; err.hidden = false; f.title.focus(); return; }
    const kind = f.kind.value; let msg = '';
    if (kind === 'task') {
      const w = f.when.value, date = w.startsWith('d:') ? w.slice(2) : w === 'today' ? t : w === 'tomorrow' ? add(t, 1) : w === 'pick' ? (when || add(t, 1)) : null;
      S.tasks.push({ id: uid(), title, date, done: false, order: date ? nextOrder(date) : Math.max(0, ...S.tasks.filter(x => !x.date).map(x => x.order + 1)), push_count: 0, goal_id: (f.goal && f.goal.value) || null, due: f.due.value === 'pick' ? due : null, created: t });
      msg = !date ? 'Added to Someday' : date === t ? 'Added to Today' : `Added to ${short(date)}`;
    } else if (kind === 'habit') {
      const ds = $$('input[name="days"]:checked', f).map(x => +x.value);
      if (!ds.length) { err.textContent = 'Pick at least one day.'; err.hidden = false; return; }
      S.habits.push({ id: uid(), name: title, type: f.type.value, days: ds, created: t });
      msg = f.type.value === 'avoid' ? 'Added to the week view. Avoid habits are ticked there.' : ds.includes(wdi(t)) ? `Added to Habits. It shows ${dayList(ds)}.` : `Added. It shows on ${dayList(ds)}, not today.`;
    } else {
      const tg = f.target.value.trim(), per = f.for.value;
      if (tg && !(Number(tg) > 0)) { err.textContent = 'The target needs to be a number, like 4.'; err.hidden = false; f.target.focus(); return; }
      msg = `Added to ${per === 'week' ? "this week's" : "this month's"} goals`;
      S.goals.push({ id: uid(), name: title, period: per, start: per === 'week' ? weekStart(t) : monthStart(t), target: tg ? Number(tg) : null, unit: f.unit.value.trim(), manual: 0 });
    }
    save(); d.close(); render(); toast(msg);
  });
}

// Edit box for a habit or a goal: same fields as Add, plus Delete (with Undo)
function openEdit(kind, it) {
  if ($('dialog.dlg')) return;
  closePop(false);
  const isH = kind === 'habit', noun = isH ? 'habit' : 'goal';
  const days = 'MTWTFSS'.split('').map((x, i) => `<label class="day-tog"><input type="checkbox" name="days" value="${i}" aria-label="${WDL[i]}"${isH && it.days.includes(i) ? ' checked' : ''}>${x}</label>`).join('');
  const fields = isH
    ? `<div class="add-rows"><div class="add-row" role="group" aria-labelledby="ed-ty"><span class="add-label" id="ed-ty">Type</span>${seg('type', [['Do', 'do'], ['Avoid', 'avoid']], it.type || 'do')}</div><div class="add-row" role="group" aria-labelledby="ed-dy"><span class="add-label" id="ed-dy">Days</span><div class="days">${days}</div></div></div>`
    : `<div class="add-rows"><div class="add-row"><label class="add-label" for="ed-tg">Target</label><div class="add-pair"><label class="inbox" for="ed-tg"><input id="ed-tg" name="target" type="text" inputmode="numeric" placeholder="Number, like 4" value="${it.target ?? ''}"></label><label class="inbox" for="ed-un"><input id="ed-un" name="unit" type="text" placeholder="Unit, like books" aria-label="Unit" value="${E(it.unit || '')}"></label></div></div></div>`;
  const d = dialog(`<form class="add-form" style="display:contents" novalidate><div class="dlg-head"><h2>Edit ${noun}</h2></div>
<input class="inbox add-main" type="text" name="title" value="${E(it.name)}" aria-label="Name" autocomplete="off" required>${fields}
<p class="dlg-err app-note" role="alert" hidden></p>
<div class="dlg-foot"><button class="btn btn-secondary btn-danger" type="button" data-act="ed-del">Delete ${noun}</button><span class="dlg-actions"><button class="btn btn-secondary" type="button" data-act="ed-cancel">Cancel</button><button class="btn btn-primary" type="submit">Save</button></span></div></form>`);
  d.setAttribute('aria-label', `Edit ${noun}`);
  const f = d.querySelector('form'), err = d.querySelector('.dlg-err');
  f.title.focus(); f.title.select();
  d.querySelector('[data-act="ed-cancel"]').addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); });
  d.querySelector('[data-act="ed-del"]').addEventListener('click', () => {
    const list = isH ? S.habits : S.goals, i = list.indexOf(it);
    list.splice(i, 1); save(); d.close(); render();
    toast(`Deleted ${it.name}`, () => { list.splice(i, 0, it); save(); render(); toast(`${it.name} is back`); });
  });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const name = f.title.value.trim();
    if (!name) { err.textContent = `Give the ${noun} a name first.`; err.hidden = false; f.title.focus(); return; }
    if (isH) {
      const ds = $$('input[name="days"]:checked', f).map(x => +x.value);
      if (!ds.length) { err.textContent = 'Pick at least one day.'; err.hidden = false; return; }
      Object.assign(it, { name, type: f.type.value, days: ds });
    } else {
      const tg = f.target.value.trim();
      if (tg && !(Number(tg) > 0)) { err.textContent = 'The target needs to be a number, like 4.'; err.hidden = false; f.target.focus(); return; }
      Object.assign(it, { name, target: tg ? Number(tg) : null, unit: f.unit.value.trim() });
    }
    save(); d.close(); render(); toast(`Saved ${name}`);
  });
}

// Edit box for a task: name, day, due date and goal, plus Delete (with Undo)
function openEditTask(it) {
  if ($('dialog.dlg')) return;
  closePop(false);
  const t = today();
  let when = it.date, due = it.due || null;
  const wv = !it.date ? 'someday' : it.date === t ? 'today' : it.date === add(t, 1) ? 'tomorrow' : 'pick';
  const whenSeg = seg('when', [['Today', 'today'], ['Tomorrow', 'tomorrow'], [wv === 'pick' ? short(it.date) : 'Pick a date', 'pick'], ['Someday', 'someday']], wv);
  const dueSeg = seg('due', [['No due date', 'none'], [due ? `Due ${short(due)}` : 'Pick a date', 'pick']], due ? 'pick' : 'none');
  const ref = it.date || t, gopts = [...goalsFor('week', weekStart(ref)), ...goalsFor('month', monthStart(ref))];
  const cur = it.goal_id && S.goals.find(g => g.id === it.goal_id);
  if (cur && !gopts.includes(cur)) gopts.push(cur);
  const d = dialog(`<form class="add-form" style="display:contents" novalidate><div class="dlg-head"><h2>Edit task</h2></div>
<input class="inbox add-main" type="text" name="title" value="${E(it.title)}" aria-label="Task name" autocomplete="off" required>
<div class="add-rows"><div class="add-row" role="group" aria-labelledby="et-w"><span class="add-label" id="et-w">When</span>${whenSeg}</div>
<div class="add-row" role="group" aria-labelledby="et-du"><span class="add-label" id="et-du">Due</span>${dueSeg}</div>
${gopts.length ? `<div class="add-row"><label class="add-label" for="et-g">Goal</label><select id="et-g" name="goal" class="inbox"><option value="">No goal</option>${gopts.map(g => `<option value="${g.id}"${g.id === it.goal_id ? ' selected' : ''}>${E(g.name)}</option>`).join('')}</select></div>` : ''}</div>
<p class="dlg-err app-note" role="alert" hidden></p>
<div class="dlg-foot"><button class="btn btn-secondary btn-danger" type="button" data-act="et-del">Delete task</button><span class="dlg-actions"><button class="btn btn-secondary" type="button" data-act="et-cancel">Cancel</button><button class="btn btn-primary" type="submit">Save</button></span></div></form>`);
  d.setAttribute('aria-label', 'Edit task');
  const f = d.querySelector('form'), err = d.querySelector('.dlg-err');
  const setLabel = (name, val, text) => { const l = d.querySelector(`input[name="${name}"][value="${val}"]`).closest('label'); [...l.childNodes].find(n => n.nodeType === 3).textContent = text; };
  f.title.focus(); f.title.select();
  d.querySelector('[data-act="et-cancel"]').addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); });
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { e.preventDefault(); e.stopPropagation(); closePop(); } });
  // a click (not change) opens the picker, so a second click can change a date already picked
  d.addEventListener('click', e => {
    const i = e.target.closest('input[type="radio"][value="pick"]'); if (!i) return;
    const lab = i.closest('label');
    if (i.name === 'when') openPicker(lab, when || add(t, 1), day => { when = day; setLabel('when', 'pick', short(day)); }, d);
    if (i.name === 'due') openPicker(lab, due || add(t, 7), day => { due = day; setLabel('due', 'pick', `Due ${short(day)}`); }, d);
  });
  d.addEventListener('change', e => { if (e.target.name === 'due' && e.target.value === 'none') { due = null; setLabel('due', 'pick', 'Pick a date'); } });
  d.querySelector('[data-act="et-del"]').addEventListener('click', () => {
    const i = S.tasks.indexOf(it);
    S.tasks.splice(i, 1); save(); d.close(); render();
    toast(`Deleted ${it.title}`, () => { S.tasks.splice(i, 0, it); save(); render(); toast(`${it.title} is back`); });
  });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const title = f.title.value.trim();
    if (!title) { err.textContent = 'Give the task a name first.'; err.hidden = false; f.title.focus(); return; }
    const w = f.when.value, nd = w === 'today' ? t : w === 'tomorrow' ? add(t, 1) : w === 'pick' ? (when || it.date || add(t, 1)) : null;
    it.title = title;
    it.due = f.due.value === 'pick' ? due : null;
    if (f.goal) it.goal_id = f.goal.value || null;
    if (nd !== it.date) { if (nd) moveTask(it, nd, false); else toSomeday(it); }
    save(); d.close(); render();
    toast(!nd ? `Saved. It's in Someday.` : nd === t ? 'Saved' : `Saved. It's on ${short(nd)}.`);
  });
}

// ---------- start ----------
root.addEventListener('click', onClick);
document.addEventListener('change', onChange);
document.addEventListener('input', onInput);
document.addEventListener('keydown', onKey);
window.addEventListener('hashchange', () => { readHash(); calMonth = monthStart(R.date); closePop(false); render(); });
readHash(); calMonth = monthStart(R.date); if (!location.hash) history.replaceState(null, '', link('day', today()));
render(); maybeSweep();
})();
