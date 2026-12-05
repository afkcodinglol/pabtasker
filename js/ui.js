/* ==========================================================================
   pTaskBuilder - interface
   ========================================================================== */
'use strict';

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const ICON = {
  grip:'<svg viewBox="0 0 16 16" width="14" height="14"><g fill="currentColor"><circle cx="5" cy="3" r="1.3"/><circle cx="11" cy="3" r="1.3"/><circle cx="5" cy="8" r="1.3"/><circle cx="11" cy="8" r="1.3"/><circle cx="5" cy="13" r="1.3"/><circle cx="11" cy="13" r="1.3"/></g></svg>',
  x:'<svg viewBox="0 0 16 16" width="13" height="13"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  target:'<svg viewBox="0 0 16 16" width="12" height="12"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2.4" fill="currentColor"/></svg>',
  clock:'<svg viewBox="0 0 16 16" width="12" height="12"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.5V8l2.5 1.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  warn:'<svg viewBox="0 0 16 16" width="12" height="12"><path d="M8 1.8l6.6 11.7H1.4z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 6v3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="11.6" r=".9" fill="currentColor"/></svg>',
  undo:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M5 3L2 6l3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 6H10a4 4 0 010 8H6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  up:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 13V3M4 7l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  down:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 3v10M4 9l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  edit:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M3 13l1-3.5L10.5 3 13 5.5 6.5 12z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  trash:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.7 8.5h5.6l.7-8.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bolt:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M9 1.5L3.5 9H8l-1 5.5L12.5 7H8z" fill="currentColor"/></svg>',
  gear:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M6.9 1.5h2.2l.3 1.7 1.2.5 1.4-1 1.6 1.6-1 1.4.5 1.2 1.7.3v2.2l-1.7.3-.5 1.2 1 1.4-1.6 1.6-1.4-1-1.2.5-.3 1.7H6.9l-.3-1.7-1.2-.5-1.4 1-1.6-1.6 1-1.4-.5-1.2-1.7-.3V6.9l1.7-.3.5-1.2-1-1.4 1.6-1.6 1.4 1 1.2-.5z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><circle cx="8" cy="8" r="2.1" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  imp:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 2v8M4.5 6.5L8 10l3.5-3.5M2.5 13.5h11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  exp:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 10V2M4.5 5.5L8 2l3.5 3.5M2.5 13.5h11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  shuffle:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M2 4.5h2.5c3 0 4 7 7 7H14M2 11.5h2.5c1.2 0 2-1.1 2.7-2.4M9 6.4c.7-1.1 1.5-1.9 2.5-1.9H14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M12 2.5l2 2-2 2M12 9.5l2 2-2 2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  dice:'<svg viewBox="0 0 16 16" width="14" height="14"><rect x="2" y="2" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="5.5" cy="5.5" r="1.1" fill="currentColor"/><circle cx="10.5" cy="10.5" r="1.1" fill="currentColor"/><circle cx="8" cy="8" r="1.1" fill="currentColor"/></svg>',
  logo:'<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAsCAIAAACYDW0sAAAF4UlEQVR4AexWXUhVWRTe+9xfveLVq3nNkLKyCSrTkJGwJqmkrIgQm8yGEfF30hxRNMUxNfAP1BD8YUBD1BEJJPRFEEZ9GHwR7EFHFH/eFGJUnJkcU++9Z75zzvV67rm/jkO9tFlnn33WWnt/e6291tqHIZ+pfQH+ZI7/4mqxqz0IlYm/+TE4cn5wyM6Zq42EhVhJCCXmBkieQy0cs+DgL6zjcBKMi46J0QUGKggBYQdQjYmN1Rzx99zfDHj/hRjnkyIiIqampnLy842UmghJSEwcHBzMyMgw8c5wPte51BmwgZDV1dWxsbHR0VFvrfZldXVnZ6darc7OzvbU6eADgTwIURMCfzhby2YXzpRxkL29vZmZmbdv315cXCwpKVGpVFjh6NGjzS0ticnJ3z55Ev/oUVx8fNS1a9ojR2SUQoxZ0HFJDoFhh0ylys3Nhaurq6t1Op14rcTERFjf09PT19fX398Pr8zPz//c0REQHAzTZWJVB2P7wIgdmUbT//ZtQ0NDUFCQg7lWbK1Wm5KSMjExceXGDTkhICuxzQdjw+EC2EDYxlev4uLiKHXTc+Zl9Hr9wMBAzK1bALaztFmLe9mRygn11etDQ0N/c69NTk6yLMstxj8ajQZHEBwaqnaacnaANf5+RqMxKysLB1xaWvrNXktLS3v48GF8fPy9e/e6u7t/2WsYI+x5UHPn7+/f0dFhUigQKGaWzUsK7OXldYVv29vbsbGxCCJYAzp37tzx48cjIyMNBgP21NLS0tbWhm01NTUVFRVtbGxIVo6Ojv4u+Xvq2GgpcFhY2NzcHCL5xIkTBQUFjx8/vn//vlKpxIawlfHx8aKiooqKCrlcDq/cvXt3eHgY2QU3SIAZhikuLma8NIhTiUj4lAJPjI8vzM/DmciTgIAAHx+frq4uZDCsh8vLysqwHGoIJm9tbaG8CJmNT1s6deoU9s2S/eMX60iBlYReuXq1vr4e8SnoIU9g4ku+5eXlCUz0cMz6+vqZM2cwdkQ5OTm7lNqNMitguMWgVAACnnS0lsCHn2tra69fvx4cHCxw7PYXLlwIi4iwwtjT22ei3BgJm5qWhtjak9p/7+zswOcjIyN1dXU4S/tKPJdSmpSUhNuF8p/ibh9YRWhQSEhVVZVYbDuenZ198OABzIVjzp8/b6sg4dy5c4eVy5QSLiFmYAiMDG1sbEQ02ehwDJPJND09nZqaGn7x4q9DQ2qW9fX15QSunpMnT4acPi2zySszsIyQr6OjEcx215mZmUF8Rl661P36NQtHEyxDcczEjYawv3z5Mu5viS4HjIcSiqXLy8tREMQaKB3Nzc1RUVGDb94Yd3d3CdnhxYgGb29vfui6QzHBjSnRAyh3k+wQ1tPTE3fRysqKWAP3cd6zZ4YPHz4Sgv8CQYT0MDFMSEiI8OmyDw8P32YYnKZYkwM2EtxIdG1trbW1taamxiJGmhY/fw4YoFqYGFDC+uv1Z8+exdgdwhY9NRrGWpX7BDDWwpWSkJCA9FhYWMCpLC0todD/sby8ZV16KDefokaijnJDNx6EIS51fuK+NgeML5zc7+/eIYNhNEJsc3NToVDgvGWE+8eDgoU8CFX7aFHGLRyXA2QzLhhJ5TQD4/xAuBx+zM5GLUxPT0e1W1te+WhtLv7udhimtq4O3nOJJ1ZAZbUPDCXUF9gNtyMK8vPyhgYHkQNgQiQQ+CylP70ow7YEjvt9YGAgnCfWN1tsYWFfgJeZTJbMEUQqQliZ7EVlJVIOrhOY7vd+fn7IQLG+FFiQbQuvvV5FqIFhqmpqcPPv8Q72RnzBl2Iw8dj+WtAA/fD0aWFhIWLevpIrLu5W+FIc2FjTxSQcrcZPV1lZ6ULPqdjDwwNIIIuWeGxhWg2wzRs3b8JXVtwDfuCnBa4GWea5BkZgHzt2DD86/xyiIR5hAOgAwEiD9vb2rw7X8McoRgW8a4u3Cbv7199ry8uHoT/fvwfwwVwNbZTrLZY9JKEwwFALubbYovr/Dj4b8L8AAAD//5EjmxcAAAAGSURBVAMAP0Wfd1DDvvgAAAAASUVORK5CYII=" alt="pTaskBuilder" class="logo-img">'
};

const iconUrl = s => `https://oldschool.runescape.wiki/images/${s === 'RUNECRAFT' ? 'Runecraft' : SKILL_LABEL(s)}_icon.png`;
const QP_ICON = 'https://oldschool.runescape.wiki/images/Quest_point_icon.png';
const CB_ICON = 'https://oldschool.runescape.wiki/images/Combat_icon.png';
const LAMP_PICK = '(your pick)';
const LAMP_ICON = 'https://oldschool.runescape.wiki/images/Lamp.png';
/* ---- Task sprites (TASK_SPRITES and ITEM_SPRITES, in sprites.js) ---- */
const spriteUrl = n => 'https://oldschool.runescape.wiki/images/' + encodeURI(n) + '.png';
const ITEM_SPRITE_LC = Object.fromEntries(Object.entries(ITEM_SPRITES).map(([k, v]) => [k.toLowerCase(), v]));
/* sprite for a task key (raw: for ACQUIRE tasks, whose sprite is the first item gathered); quests
   without one get the quest icon */
function spriteSrc(key, raw){
  if(key === 'ACQUIRE'){
    if(!raw || raw.length <= 8) return spriteUrl(TASK_SPRITES.ACQUIRE);
    const name = raw.slice(8).split('&')[0].replace(/,.*$/, '').replace(/_/g, ' ').trim();
    return spriteUrl(ITEM_SPRITE_LC[name.toLowerCase()] || name.replace(/ /g, '_'));
  }
  if(TASK_SPRITES[key]) return spriteUrl(TASK_SPRITES[key]);
  return /^QUEST:/.test(key || '') ? QP_ICON : null;
}
const spriteTag = (src, cls) => src ? `<img src="${src}" class="${cls} task-sprite" alt="" onerror="this.remove()">` : '';
function skillImg(s, cls){ return `<img src="${iconUrl(s)}" class="${cls || 'sk-xs'}" alt="${SKILL_LABEL(s)}" title="${SKILL_LABEL(s)}" onerror="this.replaceWith(document.createTextNode('${SKILL_LABEL(s)}'))">`; }
function fmtTime(min){
  if(!isFinite(min)) return '?';
  min = Math.round(min);
  if(min < 60) return `${min}m`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/* ---------------- State ---------------- */
const STORE_KEY = 'osrs_account_builder_v2';
const HIST_KEY = 'osrs_account_builder_history';
const DEFAULTS = {mode:'iron', autofill:true, variety:2, capMin:120, questXp:true, enforceRec:true, partner:true,
  defPure:false, wintertodt:true, startMode:'fresh', startLevels:{}, goals:{}, includeQuests:true,
  genMode:'replace', skillTab:'projected', libTab:'quests', libSort:'optimal_iron', libSortV2:true, spread:true, questPref:'questfirst', acquire:true, hardcore:false, gatherFirst:false, combatRoute:true, farmRoute:true, farmRuns:true, sound:true,
  lampCfg:JSON.parse(JSON.stringify(DEFAULT_LAMP_CFG)), lampV2:true, lampV3:true,
  /* Slayer combat XP, matched to the plugin's Slayer skiller settings (skill limits: -1 never trains it;
     the plugin caps Defence at 1 unless changed) */
  slayerCombat:true, slayerStyle:'MELEE', slayerLim:{ATTACK:99, STRENGTH:99, DEFENCE:1, RANGED:99, MAGIC:99}};

let settings = Object.assign({}, DEFAULTS);
let tasks = [];
let views = {list:[]};   /* see Views below */
let sim = null;
let highlightIdx = -1;

function load(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw){
      const d = JSON.parse(raw);
      settings = Object.assign({}, DEFAULTS, d.settings || {});
      /* one time: the library's Optimal button followed the account type; now Optimal and Optimal Ironman
         are separate sorts, and the Combat XP filter can be one skill ('ALL' = every combat skill) */
      if(!(d.settings || {}).libSortV2){ if(settings.libSort === 'optimal' && settings.mode !== 'main') settings.libSort = 'optimal_iron'; settings.libSortV2 = true; }
      if(settings.libCombat === true) settings.libCombat = 'ALL';
      /* library tabs renamed: Goals went into Quests and Milestones, Activities became Repeating */
      settings.libTab = {goals:'quests', activities:'repeating'}[settings.libTab] || settings.libTab;
      /* one time: lamp defaults added after the setting was saved (Shadow of the Storm on Ranged) */
      if(settings.lampCfg && settings.lampCfg.quests && !settings.lampV2){
        if(!('SHADOW_OF_THE_STORM' in settings.lampCfg.quests)) settings.lampCfg.quests.SHADOW_OF_THE_STORM = 'RANGED';
        settings.lampV2 = true;
      }
      /* one time: Hitpoints joined the combat lamp list's default */
      if(settings.lampCfg && Array.isArray(settings.lampCfg.combat) && !settings.lampV3){
        if(!settings.lampCfg.combat.some(x => x.s === 'HITPOINTS')) settings.lampCfg.combat.push({s:'HITPOINTS'});
        settings.lampV3 = true;
      }
      tasks = Array.isArray(d.tasks) ? d.tasks.filter(t => t && t.raw) : [];
      tasks.forEach(t => { t.raw = fixAcquireRaw(t.raw); });
      if(d.views && Array.isArray(d.views.list)) views = d.views;
      return;
    }
  }catch(e){}
  /* a first visit starts with an empty list */
  tasks = [];
}
let saveTimer = null;
function save(){
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const data = JSON.stringify({settings, tasks, views});
    /* the list comes first: if the browser is out of room, the stored undo steps make way for it */
    try{ localStorage.setItem(STORE_KEY, data); }
    catch(e){ try{ localStorage.removeItem(UNDO_KEY); localStorage.setItem(STORE_KEY, data); }catch(e2){} }
  }, 150);
}
function history(){ try{ return JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); }catch(e){ return []; } }
function pushHistory(seq){
  const h = history(); h.unshift(seq.slice(0, 500));
  try{ localStorage.setItem(HIST_KEY, JSON.stringify(h.slice(0, 15))); }catch(e){}
}
/* ---------------- Undo and redo ----------------
   Every change to the list is a step: the list, the account type (with its ironman settings), the view
   records and the lamp priority as they were before it. Undo and Redo walk the steps both ways; a new change
   after an undo starts over from there (the steps that could be redone go). The steps are kept in this
   browser between visits: each distinct task is stored once and a step is a list of references to them, so
   hundreds of steps fit (the oldest go first if the browser runs out of room). */
const UNDO_KEY = 'osrs_account_builder_undo';
const UNDO_MAX = 500, UNDO_CHARS = 2000000;
let undoStack = [], redoStack = [];
let undoPool = [], undoIdx = new Map();
function intern(s){
  let i = undoIdx.get(s);
  if(i === undefined){ i = undoPool.length; undoPool.push(s); undoIdx.set(s, i); }
  return i;
}
function snapshot(){
  const iron = {};
  IRON_SETTINGS.forEach(k => iron[k] = settings[k]);
  return {t:tasks.map(t => intern(JSON.stringify(t))), v:intern(JSON.stringify(views)),
    s:intern(JSON.stringify({view:viewKey(), iron, lamp:settings.lampCfg}))};
}
function restoreSnap(sn){
  tasks = sn.t.map(i => JSON.parse(undoPool[i]));
  views = JSON.parse(undoPool[sn.v]);
  const st = JSON.parse(undoPool[sn.s]);
  setView(st.view);
  Object.assign(settings, st.iron);
  if(st.lamp) settings.lampCfg = st.lamp;
}
/* only the stored strings the steps still use, numbered again */
function packUndo(){
  const keep = new Map(), pool = [];
  const ref = i => { let j = keep.get(i); if(j === undefined){ j = pool.length; pool.push(undoPool[i]); keep.set(i, j); } return j; };
  const pack = sn => ({t:sn.t.map(ref), v:ref(sn.v), s:ref(sn.s)});
  undoStack = undoStack.map(pack);
  redoStack = redoStack.map(pack);
  undoPool = pool;
  undoIdx = new Map(pool.map((s, i) => [s, i]));
}
let undoTimer = null;
function saveUndo(){
  clearTimeout(undoTimer);
  undoTimer = setTimeout(() => {
    for(;;){
      packUndo();
      const data = JSON.stringify({pool:undoPool, u:undoStack, r:redoStack});
      if(data.length <= UNDO_CHARS || undoStack.length + redoStack.length <= 1){
        try{ localStorage.setItem(UNDO_KEY, data); return; }catch(e){ if(undoStack.length + redoStack.length <= 1) return; }
      }
      /* too big: the oldest steps go first (then the furthest redo steps) */
      if(undoStack.length) undoStack.splice(0, Math.max(1, Math.ceil(undoStack.length / 5)));
      else redoStack.splice(0, Math.max(1, Math.ceil(redoStack.length / 5)));
    }
  }, 400);
}
function loadUndo(){
  try{
    const d = JSON.parse(localStorage.getItem(UNDO_KEY) || 'null');
    if(!d || !Array.isArray(d.pool) || !Array.isArray(d.u) || !Array.isArray(d.r)) return;
    const ok = sn => sn && Array.isArray(sn.t) && [sn.v, sn.s, ...sn.t].every(i => Number.isInteger(i) && i >= 0 && i < d.pool.length);
    if(![...d.u, ...d.r].every(ok)) return;
    undoPool = d.pool; undoIdx = new Map(undoPool.map((s, i) => [s, i]));
    undoStack = d.u; redoStack = d.r;
  }catch(e){}
}
function pushUndo(){
  undoStack.push(snapshot());
  if(undoStack.length > UNDO_MAX) undoStack.shift();
  redoStack = [];
  saveUndo();
}
const VIEW_NAME = {iron:'Ironman', hcim:'Hardcore ironman', main:'Main', 'main+pure':'Pure'};
function stepUndo(from, to, word){
  if(!from.length){ toast(`Nothing to ${word.toLowerCase()}`); return; }
  const was = viewKey();
  to.push(snapshot());
  if(to.length > UNDO_MAX) to.shift();
  restoreSnap(from.pop());
  renderAll();
  saveUndo();
  const left = from.length, name = viewKey() !== was ? ` (back on ${VIEW_NAME[viewKey()] || viewKey()})` : '';
  toast(`${word === 'Undo' ? 'Undone' : 'Redone'}${name}. ${left ? `${left} more step${left === 1 ? '' : 's'} to ${word.toLowerCase()}` : `Nothing more to ${word.toLowerCase()}`}`);
}
function undo(){ stepUndo(undoStack, redoStack, 'Undo'); }
function redo(){ stepUndo(redoStack, undoStack, 'Redo'); }

/* Variety is always on (high): every autofill picks a random seed and keeps the plan least like this
   browser's recent ones while staying within 4% of the fastest, so two people building the same account
   get different lists. Shuffle changes up a list that is already there. */
const VARIETY = 3;
function opts(extra){
  setSlayerCfg({on:!!settings.slayerCombat, style:settings.slayerStyle || 'MELEE', lim:Object.assign({}, DEFAULTS.slayerLim, settings.slayerLim), defPure:!!settings.defPure});
  return Object.assign({mode:settings.mode, variety:VARIETY, capMin:settings.capMin, minChunk:12,
    /* hardcore ironmen always train recommended stats (the bot goes into fights prepared) */
    questXp:settings.questXp, skipCanifis:settings.skipCanifis !== false, enforceRec:recOn(), partner:settings.partner, defPure:settings.defPure, hardcore:isHardcore(),
    questUnlock:true, questFactor:0.3,
    gatherReqs:settings.mode === 'iron' && settings.acquire, gatherMaxMin:300, combatRoute:!!settings.combatRoute, farmRoute:!!settings.farmRoute, farmRuns:!!settings.farmRuns, lampCfg:settings.lampCfg,
    startCoins:settings.startMode === 'custom' ? 1e6 : 25}, extra || {});
}
function recOn(){ return isHardcore(); }
function startState(){ return newState(settings.startMode === 'custom' ? settings.startLevels : null); }

/* Pure accounts: why a task can't go on the list ('' when it can). S: the account at that point. */
function pureReason(raw, S){
  const p = parseRaw(raw);
  if(p.kind === 'STARTER') return '';
  if(p.kind === 'SKILL' && p.skill === 'DEFENCE') return 'trains Defence';
  if(p.entry && p.key !== 'ACQUIRE'){ const b = pureBlocked(p.key, S); if(b) return b === p.key ? (p.entry.wearDef ? `is worn at ${p.entry.wearDef} Defence` : 'gives Defence XP or needs Defence') : `needs ${DB[b].name}, which gives Defence XP`; }
  if(p.lampSkill === 'DEFENCE') return 'puts lamp XP on Defence';
  if(/:(DEFENCE|DEF)\s*$/i.test(raw) && p.kind !== 'SKILL' && p.key !== 'ACQUIRE') return 'uses the Defence combat style';
  return '';
}
const pureToast = (name, why) => toast(`${name} ${why}: not added on a pure`, 'warn');

/* ---------------- Views ----------------
   Main, Ironman and Hardcore, each with or without Pure, are views of the same list. Switching takes
   out what the new view can't use (ACQUIRE tasks on a main, Imp Catcher on an ironman, Defence tasks on
   a pure, the tasks the hardcore opener replaces) and puts in what it needs (ACQUIRE tasks, the opener).
   The views form a tree with Ironman at the root (Main and Hardcore hang off it, each view's Pure off
   that view), and a switch walks the tree one step at a time. Each step is recorded: the list before it,
   and the tasks taken out (with the tasks around them) and put in. Stepping back undoes the record:
   exactly (the old list) when nothing changed since, otherwise by taking out what it put in and putting
   back what it took out, in the same places, so edits made in between are kept. Every task carries a
   uid for this. A new list (import, generate, clear) starts the records over. */
let uidN = 0;
function ensureUids(list){
  const seen = new Set();
  list.forEach(t => { if(!t.uid || seen.has(t.uid)) t.uid = Date.now().toString(36) + '.' + (uidN++).toString(36); seen.add(t.uid); });
}
function resetViews(){ views = {list:[]}; }
const modeName = () => isHardcore() ? 'hcim' : settings.mode;
const viewKey = () => modeName() + (settings.defPure ? '+pure' : '');
/* The ironman-only settings come on when switching to Ironman or Hardcore and go off when switching to
   Main or turning Pure on; in between they stay as set in Planner settings */
const IRON_SETTINGS = ['combatRoute', 'farmRoute', 'farmRuns', 'acquire'];
function ironDefaults(key){
  if(key === viewKey()) return;
  /* a neon sweep across the settings button: its settings just changed */
  const b = $('#settingsBtn');
  b.classList.remove('shine'); void b.offsetWidth; b.classList.add('shine');
  const on = !key.endsWith('+pure') && key !== 'main';
  IRON_SETTINGS.forEach(k => settings[k] = on);
}
function setView(k){ const [m, p] = k.split('+'); settings.mode = m === 'hcim' ? 'iron' : m; settings.hardcore = m === 'hcim'; settings.defPure = p === 'pure'; }
const viewParent = k => k.endsWith('+pure') ? k.slice(0, -5) : k === 'iron' ? null : 'iron';
function viewRoute(a, b){
  const up = k => { const l = [k]; while((k = viewParent(k))) l.push(k); return l; };
  const A = up(a), B = up(b), top = A.find(k => B.includes(k));
  return A.slice(0, A.indexOf(top) + 1).concat(B.slice(0, B.indexOf(top)).reverse());
}
/* fingerprint of a list (uids, tasks, notes, opener flags): tells whether it changed since a step */
function listSig(list){
  let h = 2166136261;
  const s = list.map(t => (t.uid || '') + '\u0001' + t.raw + (t.hc ? '\u0002' : '') + '\u0001' + (t.why || '')).join('\n');
  for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36) + ':' + list.length;
}
/* the current view's own rules, applied to the whole list */
function normalizeView(){
  const iron = settings.mode === 'iron', S0 = startState();
  tasks = tasks.flatMap(t => {
    const p = parseRaw(t.raw);
    if(!iron && p.key === 'ACQUIRE') return [];
    if(iron && p.entry && p.entry.noIron) return [];
    if(settings.defPure){
      /* a lamp on Defence goes back to an open lamp (a new task, so switching back restores the old one) */
      if(p.lampSkill === 'DEFENCE' && p.entry && !pureBlocked(p.key, S0)){ const parts = t.raw.split(':'); parts.splice(2, 1); return [{raw:parts.join(':'), why:t.why}]; }
      if(pureReason(t.raw, S0)) return [];
    }
    return [t];
  });
  const prev = tasks;
  tasks = addAcquires(tasks, S0, opts(iron && settings.acquire ? {} : {mode:'main'}));
  /* ACQUIRE tasks are made again each time: one that is the same as before keeps its uid (it is the same task) */
  const kept = new Set(tasks), pool = new Map(), key = t => t.raw + '|' + (t.why || '');
  prev.forEach(t => { if(t.uid && !kept.has(t)){ if(!pool.has(key(t))) pool.set(key(t), []); pool.get(key(t)).push(t.uid); } });
  const prevSet = new Set(prev);
  tasks.forEach(t => { if(!prevSet.has(t)){ const q = pool.get(key(t)); t.uid = q && q.length ? q.shift() : undefined; } });
}
function recordView(from, to, before){
  ensureUids(tasks);
  const now = new Map(tasks.map(t => [t.uid, t])), was = new Set(before.map(t => t.uid));
  const removed = [];
  before.forEach((t, i) => { if(!now.has(t.uid)) removed.push({t, i,
    prev:before.slice(Math.max(0, i - 8), i).map(x => x.uid).reverse(), next:before.slice(i + 1, i + 9).map(x => x.uid)}); });
  const added = tasks.filter(t => !was.has(t.uid)).map(t => t.uid);
  /* opener tasks that became normal tasks (leaving Hardcore) */
  const flags = before.filter(t => t.hc && now.has(t.uid) && !now.get(t.uid).hc).map(t => t.uid);
  /* a sample of the tasks that stayed (not ACQUIRE tasks, which other views take out): if most are gone
     later, the list was replaced and the records no longer apply */
  const keep = before.filter(t => now.has(t.uid) && !/^ACQUIRE:/i.test(t.raw)).slice(0, 60).map(t => t.uid);
  views.list.push({from, to, before, sig:listSig(tasks), removed, added, flags, keep});
  if(views.list.length > 16) views.list.shift();
}
function unwindRecord(rec){
  const added = new Set(rec.added);
  tasks = tasks.filter(t => !added.has(t.uid));
  rec.flags.forEach(u => { const t = tasks.find(x => x.uid === u); if(t) t.hc = true; });
  rec.removed.forEach(r => {
    if(tasks.some(t => t.uid === r.t.uid)) return;
    const at = (() => {
      for(const u of r.prev){ const i = tasks.findIndex(t => t.uid === u); if(i >= 0) return i + 1; }
      for(const u of r.next){ const i = tasks.findIndex(t => t.uid === u); if(i >= 0) return i; }
      return Math.min(r.i, tasks.length);
    })();
    tasks.splice(at, 0, JSON.parse(JSON.stringify(r.t)));
  });
}
/* one step along the tree, from view `from` to the next view `to` */
function viewStep(from, to){
  const st = views.list, top = st[st.length - 1];
  const fromList = JSON.parse(JSON.stringify(tasks));
  if(top && top.from === to && top.to === from){
    /* stepping back: exactly the old list if nothing changed since, otherwise undo the step's changes */
    st.pop();
    if(listSig(tasks) === top.sig){ tasks = JSON.parse(JSON.stringify(top.before)); setView(to); return; }
    unwindRecord(top);
    ensureUids(tasks);
  }
  setView(to);
  /* the view's own rules (after undoing a step they also pick up edits made since) */
  if(openerOn()) openerInto();
  else tasks.forEach(t => delete t.hc);
  normalizeView();
  recordView(from, to, fromList);
}
/* switch to view `target` (a viewKey). Returns {restored, out, in} for the toast, or null if no change. */
function goView(target, pushed){
  const from = viewKey();
  if(from === target){ renderAll(); return null; }
  ensureUids(tasks);
  if(!pushed) pushUndo();
  const st = views.list;
  /* records made in another view or on a different list (replaced since) are dropped */
  if(st.length && st[st.length - 1].to !== from) st.length = 0;
  const ids = new Set(tasks.map(t => t.uid));
  st.forEach(r => r.removed.forEach(x => ids.add(x.t.uid)));   /* set aside by a view */
  for(let k = st.length - 1; k >= 0; k--){
    const r = st[k];
    if(r.keep.length && r.keep.filter(u => ids.has(u)).length < r.keep.length / 2){ st.splice(0, k + 1); break; }
  }
  const start = tasks.slice(), was = new Set(start.map(t => t.uid));
  const sawBefore = st.some(r => r.from === target);
  const route = viewRoute(from, target);
  for(let i = 1; i < route.length; i++) viewStep(route[i - 1], route[i]);
  const now = new Set(tasks.map(t => t.uid));
  const res = {restored:sawBefore, out:start.filter(t => !now.has(t.uid)).length, in:tasks.filter(t => !was.has(t.uid)).length};
  renderAll();
  return res;
}

/* ---------------- Toasts ---------------- */
/* A warning flashes its border red once (a success, kind 'ok', green). The same message again doesn't stack
   a second card: the one showing flashes again (each repeat replays the flash) and stays up for the full
   time again. */
function flashToast(el){ el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
function toast(msg, kind, ms){
  const life = ms || 3200;
  const hide = el => {
    clearTimeout(el._out); clearTimeout(el._rm);
    el._out = setTimeout(() => el.classList.add('out'), life);
    el._rm = setTimeout(() => el.remove(), life + 400);
  };
  const same = [...$('#toasts').children].find(el => el._msg === msg && !el.classList.contains('out'));
  if(same){ flashToast(same); hide(same); return; }
  const el = document.createElement('div');
  el.className = 'toast' + (kind ? ' ' + kind : '');
  el.textContent = msg;
  el._msg = msg;
  $('#toasts').appendChild(el);
  if(kind === 'warn' || kind === 'ok') flashToast(el);
  hide(el);
}

/* ---------------- Formatting ---------------- */
function typeBadge(p){
  switch(p.kind){
    case 'QUEST': return p.entry && p.entry.mini ? {label:'MINIQUEST', cls:'b-quest'} : {label:'QUEST', cls:'b-quest'};
    case 'DIARY': return {label:'DIARY', cls:'b-diary'};
    case 'MILESTONE': return {label:'MILESTONE', cls:'b-mile'};
    case 'SKILL': return {label:'SKILL', cls:'b-skill'};
    case 'STARTER': return {label:'STARTER', cls:'b-mile'};
    case 'ACTIVITY': {
      const g = p.key.split(':')[0];
      if(g === 'REPEATING') return {label:'REPEATING', cls:'b-rep'};
      if(g === 'MINIGAME') return {label:'MINIGAME', cls:'b-mini'};
      return {label:g.replace('_', ' '), cls:'b-task'};
    }
    case 'HEADER': return {label:'HEADER', cls:'b-head'};
    default: return {label:'TASK', cls:'b-task'};
  }
}
function prettify(s){ return s.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase()); }
function titleText(p){
  if(p.entry && p.kind !== 'ACTIVITY') return p.entry.name;
  if(p.kind === 'SKILL') return p.skill ? `${SKILL_LABEL(p.skill)} ${p.level || ''}` : p.raw;
  if(p.kind === 'ACTIVITY' && p.key === 'ACQUIRE'){
    /* ACQUIRE:Item,min-max(&Item,min-max) -> Gather 10 x Item, or Gather 2-6 x Item (if under 2, up to 6) */
    return 'Gather ' + p.raw.slice(8).split('&').map(part => {
      const m = part.match(/^(.*),\s*(\d+)\s*-\s*(\d+)$/) || part.match(/^(.*),\s*(\d+)$/);
      return m ? `${m[3] && m[3] !== m[2] ? m[2] + '-' + m[3] : m[2]} x ${m[1].trim().replace(/_/g, ' ')}` : part.replace(/_/g, ' ');
    }).join(', ');
  }
  if(p.kind === 'ACTIVITY'){
    const rest = p.raw.slice(p.key.length).replace(/^:/, '');
    return p.entry.name + (rest ? ' ' + rest.replace(/:/g, ' ') : '');
  }
  if(p.kind === 'QUEST' || p.kind === 'DIARY' || p.kind === 'MILESTONE') return prettify(p.id || p.raw);
  return p.raw;
}
function titleHtml(p){
  if(p.kind === 'SKILL' && p.skill) return `<span class="skill-title">${skillImg(p.skill, 'sk-lg')}<span>${SKILL_LABEL(p.skill)}</span><span class="lv">Level ${p.level || '?'}</span></span>`;
  const sprite = spriteTag(spriteSrc(p.key, p.raw), 'sk-lg');
  if(p.kind === 'ACTIVITY' && p.skill && p.level) return `<span class="skill-title">${sprite || skillImg(p.skill, 'sk-lg')}<span>${esc(p.entry.name)}</span><span class="lv">Level ${p.level}</span></span>`;
  return sprite ? `<span class="skill-title">${sprite}<span>${esc(titleText(p))}</span></span>` : esc(titleText(p));
}
function missText(m){
  switch(m.t){
    case 'skill': return `${m.need} ${SKILL_LABEL(m.skill)}`;
    case 'qp': return `${m.need} QP`;
    case 'cb': return `Combat ${m.need}`;
    case 'sum': return `Attack + Strength ${m.need}`;
    case 'pre': return DB[m.key] ? DB[m.key].name : m.key;
    case 'any': return `${m.n - m.have} more kudos quests`;
    case 'text': return m.text;
  }
  return '';
}
/* First task index (at or after i) whose end state satisfies the missing requirement, or -1 */
function reachedAt(m, i){
  const ok = S => {
    if(m.t === 'skill') return lvl(S, m.skill) >= m.need;
    if(m.t === 'qp') return S.qp >= m.need;
    if(m.t === 'cb') return combatLevel(S) >= m.need;
    if(m.t === 'sum') return lvl(S, 'ATTACK') + lvl(S, 'STRENGTH') >= m.need;
    if(m.t === 'pre') return S.done.has(m.key);
    return false;
  };
  for(let j = i; j < tasks.length; j++) if(ok(sim.states[j + 1] || sim.end)) return j;
  return -1;
}
function whereNote(m, i){
  if(i === undefined || m.t === 'text' || m.t === 'any') return '';
  const j = reachedAt(m, i);
  return j >= 0 ? `reached after #${j + 1}` : 'not reached anywhere in this list';
}
function missHtml(m, i){
  const w = whereNote(m, i);
  const tail = (have) => `<span class="have">(${[have, w].filter(Boolean).join(', ')})</span>`;
  if(m.t === 'skill') return `${skillImg(m.skill)}<b>${m.need} ${SKILL_LABEL(m.skill)}</b>${tail('have ' + m.have)}`;
  if(m.t === 'qp') return `<img src="${QP_ICON}" class="sk-xs" alt="QP" onerror="this.remove()"><b>${m.need} QP</b>${tail('have ' + m.have)}`;
  if(m.t === 'cb') return `<img src="${CB_ICON}" class="sk-xs" alt="Combat" onerror="this.remove()"><b>Combat ${m.need}</b>${tail('have ' + m.have)}`;
  if(m.t === 'sum') return `<b>Attack + Strength ${m.need}</b>${tail('have ' + m.have)}`;
  if(m.t === 'pre') return `<b>${esc(missText(m))}</b>${w ? `<span class="have">(${w})</span>` : ''}`;
  return esc(missText(m));
}
/* Requirement chips for an entry at a given state */
function reqChips(e, S, max){
  if(!e) return '';
  const o = opts({showRec:true});
  const m = mergedReqs(e, o);
  const chips = [];
  for(const [k, {v, rec}] of Object.entries(m)){
    let ok, label;
    if(k === 'QP'){ ok = S.qp >= v; label = `<img src="${QP_ICON}" class="sk-xs" alt="QP" onerror="this.remove()">${v} QP`; }
    else if(k === 'CB'){ ok = combatLevel(S) >= v; label = `<img src="${CB_ICON}" class="sk-xs" alt="Combat" onerror="this.remove()">${v}`; }
    else if(k === 'ATTSTR'){ ok = lvl(S,'ATTACK') + lvl(S,'STRENGTH') >= v; label = `Att + Str ${v}`; }
    else if(SKILLS.includes(k)){ ok = lvl(S, k) >= v; label = `${skillImg(k)}${v}`; }
    else continue;
    chips.push(`<span class="chip ${ok ? 'ok' : (rec ? 'warn' : 'bad')}" title="${rec ? 'Recommended' : 'Required'}">${label}</span>`);
  }
  for(const p of e.pre){
    const ok = S.done.has(p);
    if(!ok) chips.push(`<span class="chip bad">${esc(DB[p] ? DB[p].name : p)}</span>`);
  }
  if(e.any){ const [n, list] = e.any; const have = list.filter(k => S.done.has(k)).length; if(have < n) chips.push(`<span class="chip bad">${n - have} kudos quests</span>`); }
  if(max && chips.length > max) return chips.slice(0, max).join('') + `<span class="chip">+${chips.length - max}</span>`;
  return chips.join('');
}

/* ---------------- Board ---------------- */
function renderBoard(){
  const board = $('#board');
  const q = $('#boardSearch').value.trim().toLowerCase();
  $('#boardClear').style.display = q ? 'block' : 'none';
  if(!tasks.length){
    board.innerHTML = `<div class="empty-state"><div class="es-title">No tasks yet</div>
      <div>Pick a goal, quest or diary from the library. With <b>Autofill</b> on, prerequisites, quest points and goal-based training are planned for you.</div>
      <div class="es-sub">Or set skill goals in the panel on the right and press Generate.</div></div>`;
    $('#boardCount').textContent = '0 tasks';
    return;
  }
  const n = tasks.length;
  let html = '', shown = 0;
  tasks.forEach((t, i) => {
    const row = sim.rows[i], p = row.p, S = sim.states[i];
    const b = typeBadge(p);
    const cls = ['card'];
    const manual = manualMode();
    if(row.dup) cls.push('card-duplicate');
    if(row.issues.length && !manual) cls.push('blocked');
    else if(row.redundant) cls.push('redundant');
    if(i === highlightIdx) cls.push('card-highlight');
    const hay = (t.raw + ' ' + titleText(p) + ' ' + (t.why || '') + ' ' + taskSkills(p)).toLowerCase();
    if(q && !hay.includes(q)) cls.push('hidden'); else shown++;
    const why = t.why ? t.why.split(' | ') : [];
    const chips = (p.entry && !row.redundant && p.kind !== 'STARTER' && !manual) ? reqChips(p.entry, S, 9) : '';
    const fixable = (p.entry && p.kind !== 'STARTER') || (p.skill && p.level);
    const issues = row.issues.length && !manual ? `<div class="issue-line">${ICON.warn}<span>Missing at this position:</span>${row.issues.map(m => `<span class="miss">${missHtml(m, i)}</span>`).join('')}${fixable ? `<button class="fix-btn" title="Plan the missing quests and training directly above this task">Fix here</button>` : ''}</div>` : '';
    const warns = row.warns.length && !manual ? `<div class="warn-line">${ICON.warn}<span>Recommended:</span>${row.warns.map(m => `<span class="miss">${missHtml(m, i)}</span>`).join('')}${!row.issues.length && fixable && recOn() ? `<button class="fix-btn warn" title="Plan the recommended stats directly above this task">Fix here</button>` : ''}</div>` : '';
    const ban = p.entry && p.entry.ban && !row.redundant ? `<div class="ban-line">${ICON.warn}<span><b>High ban risk:</b> ${esc(p.entry.ban)}</span></div>` : '';
    const red = row.redundant ? `<div class="muted-line">${esc(row.redundant)}</div>` : '';
    const slay = p.kind === 'SKILL' && p.skill === 'SLAYER' && !row.redundant ? slayReminder() : '';
    const note = p.entry && p.entry.note && !row.redundant && p.kind !== 'ACTIVITY' && p.kind !== 'STARTER' ? `<span class="note">${esc(p.entry.note)}</span>` : '';
    const xpl = !row.redundant && /^(QUEST|DIARY|MILESTONE|STARTER)$/.test(p.kind) ? xpLine(p, S, sim.states[i + 1] || sim.end) : '';
    const lampBtn = !row.redundant && p.entry && p.entry.lamps && p.entry.lamps.length && (p.kind === 'QUEST' || p.kind === 'DIARY')
      ? `<button class="lamp-btn${p.lampSkill ? ' set' : ''}" title="${p.lampSkill ? `Lamps on ${SKILL_LABEL(p.lampSkill)}: click to change` : 'Choose a skill for the lamps'}"><img src="${LAMP_ICON}" alt="Lamp" onerror="this.replaceWith(document.createTextNode('Lamp'))">${p.lampSkill ? `<span class="lamp-sk">${skillImg(p.lampSkill, 'sk-xs')}</span>` : ''}</button>` : '';
    html += `<div class="${cls.join(' ')}" draggable="true" data-i="${i}">
      <div class="card-left">
        <span class="drag-handle" title="Drag to reorder">${ICON.grip}</span>
        <input type="number" class="order-box" min="1" max="${n}" value="${i + 1}" title="Type a position and press Enter">
        <span class="badge ${b.cls}">${b.label}</span>
        ${row.dup ? '<span class="badge b-dup">DUPLICATE</span>' : ''}${p.entry && p.entry.ban ? '<span class="badge b-ban" title="High ban risk">BAN RISK</span>' : ''}
        <div class="card-content">
          <div class="card-title-row"><span class="card-title">${titleHtml(p)}</span>${lampBtn}<span class="card-raw">${esc(t.raw)}</span></div>
          ${why.length ? `<div class="why-line">${ICON.target}<span>${esc(why[0])}</span>${why[1] ? `<span class="method">${esc(why[1])}</span>` : ''}</div>` : ''}
          ${xpl}
          ${chips || note ? `<div class="card-meta">${chips}${note}</div>` : ''}
          ${ban}${issues}${warns}${red}${slay}
        </div>
      </div>
      <div class="card-right">
        ${row.minutes ? `<span class="time-chip" title="Estimated time">${ICON.clock}${fmtTime(row.minutes)}</span>` : ''}
        <button class="delete-btn" title="Remove this task">${ICON.x}</button>
      </div>
    </div>`;
  });
  board.innerHTML = html;
  $('#boardCount').textContent = q ? `Showing ${shown} of ${n} tasks` : `${n} task${n === 1 ? '' : 's'}`;
  if(highlightIdx >= 0){
    const el = board.querySelector(`.card[data-i="${highlightIdx}"]`);
    if(el && !isVisible(el, board)) el.scrollIntoView({block:'center'});
    highlightIdx = -1;
  }
}
/* Slayer task cards: a reminder to match the plugin's Slayer skiller settings to Planner settings (the plan
   counts Slayer's combat XP with them); clicking it opens Planner settings */
function slayReminder(){
  if(!settings.slayerCombat) return '';
  const lim = Object.assign({}, DEFAULTS.slayerLim, settings.slayerLim);
  const v = s => (s === 'DEFENCE' && settings.defPure) ? 1 : lim[s];
  const style = {MELEE:'Melee', RANGED:'Ranged', MAGIC:'Magic'}[settings.slayerStyle] || 'Melee';
  return `<button type="button" class="slay-line" title="The plan counts the combat XP from Slayer with these settings: set the plugin's Slayer skiller settings to match, or change them here (opens Planner settings)">${ICON.gear}<span><b>Plugin check:</b> Slayer skill limits Att ${v('ATTACK')}, Str ${v('STRENGTH')}, Def ${v('DEFENCE')}, Rng ${v('RANGED')}, Mag ${v('MAGIC')}; ${style} first</span></button>`;
}
/* ---------------- Lamp skill picker ----------------
   Skills in the order of the in-game skills tab. A skill the lamp can't go on at that point in
   the plan (not allowed, or below the lamp's minimum level) is greyed out. */
const LAMP_GRID = ['ATTACK','STRENGTH','RANGED','MAGIC','DEFENCE','SAILING','HITPOINTS','PRAYER','AGILITY','HERBLORE','THIEVING','CRAFTING',
  'RUNECRAFT','SLAYER','FARMING','MINING','SMITHING','FISHING','COOKING','FIREMAKING','WOODCUTTING','FLETCHING','CONSTRUCTION','HUNTER'];
let lampState = null;
function openLamp(i){
  const p = sim.rows[i].p, e = p.entry, S = sim.states[i];
  const after = cloneState(S); applyTask(after, parseRaw(e.raw));   /* quest XP first, then the lamps */
  lampState = {i, sel:p.lampSkill || null, busy:false};
  const total = e.lamps.reduce((a, l) => a + l.xp * l.n, 0);
  $('#lampTitle').textContent = e.name;
  $('#lampSub').textContent = e.lamp || `${total.toLocaleString()} XP`;
  $('#lampGrid').innerHTML = LAMP_GRID.map(s => {
    const g = lampGain(e, s, after);
    const l0 = lvl(after, s), l1 = lvlOf(after.xp[s] + g);
    return `<button class="lamp-tile${g ? '' : ' off'}${s === lampState.sel ? ' sel' : ''}" data-s="${s}" data-g="${g}" data-l0="${l0}" data-l1="${l1}"${g ? '' : ' disabled'}
      title="${SKILL_LABEL(s)}${g ? `: +${g.toLocaleString()} XP` : ': not allowed for this lamp here'}">${skillImg(s, 'lamp-ic')}<span class="lamp-lv">${l0}</span></button>`;
  }).join('');
  lampPreview();
  const m = $('#lampModal');
  m.classList.remove('lamp-fade', 'lamp-done');
  openModal('#lampModal');
}
function lampPreview(){
  const t = lampState.sel && $(`#lampGrid .lamp-tile[data-s="${lampState.sel}"]`);
  $('#lampConfirm').disabled = !t;
  $('#lampPreview').innerHTML = t
    ? `${skillImg(lampState.sel, 'sk-xs')}<b>${SKILL_LABEL(lampState.sel)}</b><span class="xp-amt">+${(+t.dataset.g).toLocaleString()} XP</span>`
      + (t.dataset.l1 !== t.dataset.l0 ? `<span class="xp-lv"><span class="from">${t.dataset.l0}</span>${ARROW}<span class="to">${t.dataset.l1}</span></span>` : `<span class="xp-lv"><span class="same">level ${t.dataset.l0}</span></span>`)
    : '<span class="lamp-hint">Choose the skill you wish to advance</span>';
}
function bindLamp(){
  $('#lampGrid').addEventListener('click', e => {
    const t = e.target.closest('.lamp-tile'); if(!t || t.disabled || lampState.busy) return;
    lampState.sel = t.dataset.s;
    $$('#lampGrid .lamp-tile').forEach(x => x.classList.toggle('sel', x === t));
    lampPreview();
  });
  $('#lampConfirm').addEventListener('click', () => {
    if(!lampState || !lampState.sel || lampState.busy) return;
    lampState.busy = true;
    const {i, sel} = lampState;
    const e = sim.rows[i].p.entry;
    pushUndo();
    tasks[i] = Object.assign({}, tasks[i], {raw:lampRaw(e, sel),
      why:(tasks[i].why ? tasks[i].why.split(' | ')[0] : 'Quest') + ` | Lamps on ${SKILL_LABEL(sel)} ${LAMP_PICK}`});
    const m = $('#lampModal');
    m.classList.add('lamp-done');
    renderAll();
    /* the fade starts right away; the green Confirm glow shows while it fades */
    void m.offsetWidth;   /* commit the current opacity so the fade transitions from it */
    m.classList.add('lamp-fade');
    setTimeout(() => { closeModal('#lampModal'); m.classList.remove('lamp-fade', 'lamp-done'); lampState = null; }, 1300);
  });
  $('#lampModal').addEventListener('click', e => { if(e.target.id === 'lampModal' && lampState && !lampState.busy) closeModal('#lampModal'); });
}

/* Skills a task involves, for the plan search ("crafting" finds every Crafting task): what it trains
   or gives XP in (lamps and background runs included), what it requires, and the skill used to gather
   an ACQUIRE item (molten glass, gold rings, logs...) */
function taskSkills(p){
  const out = new Set();
  if(p.skill) out.add(p.skill);
  if(p.lampSkill) out.add(p.lampSkill);
  const e = p.entry;
  if(e) [e.xp, e.req, e.ireq, e.rec, e.irec].forEach(o => Object.keys(o || {}).forEach(k => { if(SKILLS.includes(k)) out.add(k); }));
  if(p.kind === 'STARTER') Object.keys(STARTER.levels).forEach(s => out.add(s));
  if(p.key && BG_RATES[p.key]) out.add(BG_RATES[p.key].skill);
  if(p.key === 'ACQUIRE') p.raw.slice(8).split('&').forEach(part => {
    const n = part.replace(/,.*$/, '').trim().toLowerCase();
    for(const [k, v] of Object.entries(ACQUIRE_ITEMS)) if(acquireName(k).toLowerCase() === n) Object.keys(v.req).forEach(s => { if(SKILLS.includes(s)) out.add(s); });
    const g = Object.keys(GATHER_XP).find(k => acquireName(k).toLowerCase() === n);
    if(g) out.add(GATHER_XP[g][0]);
  });
  return [...out].map(s => SKILL_LABEL(s)).join(' ');
}

/* ---------------- Lamp priority window ----------------
   The order lamps are redeemed in: a numbered list (drag rows or use the arrows), each skill with an
   optional "until" level, a grid to add skills, and the two fixed rules. Saving re-checks every lamp the
   planner chose in the list (lamps picked by hand stay). */
let lpDraft = null, lpDrag = -1, lpDragList = '', lpBusy = false;
const LP_COMBAT = ['ATTACK', 'STRENGTH', 'DEFENCE', 'RANGED', 'MAGIC', 'HITPOINTS', 'PRAYER'];
const LP_LISTS = [
  {key:'order', list:'#lpList', add:'#lpAdd', pool:() => LAMP_GRID.filter(sk => !LAMP_COMBAT_ONLY.includes(sk)), empty:'No skills: lamps stay unassigned for you to pick by hand'},
  {key:'combat', list:'#lpCombat', add:'#lpAddCombat', pool:() => LAMP_GRID.filter(sk => LP_COMBAT.includes(sk)), empty:'No skills: combat lamps stay unassigned for you to pick by hand'}];
function openLampPrio(){
  lpDraft = JSON.parse(JSON.stringify(lampCfg({lampCfg:settings.lampCfg})));
  lpDraft.quests = lpDraft.quests || {};
  lpDraft.combat = lpDraft.combat || DEFAULT_LAMP_CFG.combat.map(x => Object.assign({}, x));
  lpBusy = false;
  const m = $('#lampPrioModal');
  m.classList.remove('lamp-fade', 'lamp-done');
  renderLampPrio();
  openModal('#lampPrioModal');
}
function renderLampPrio(){
  const d = lpDraft;
  /* the two priority cards: Lamp XP (every lamp not limited to combat skills) and Combat (lamps limited to combat skills) */
  for(const L of LP_LISTS){
    const arr = d[L.key];
    $(L.list).innerHTML = arr.length ? arr.map((x, i) => `
    <div class="lp-row" draggable="true" data-i="${i}" data-l="${L.key}">
      <span class="lp-rank">${i + 1}</span>
      <span class="lp-ic">${skillImg(x.s, 'lamp-ic')}</span>
      <span class="lp-name">${SKILL_LABEL(x.s)}</span>
      <label class="lp-until" title="Stop putting lamps here once the skill reaches this level (empty: never stop)">until
        <input type="number" min="2" max="99" placeholder="99" value="${x.until || ''}" data-i="${i}" data-l="${L.key}"></label>
      <span class="lp-btns">
        <button class="lp-mv" data-mv="-1" data-i="${i}" data-l="${L.key}" title="Move up"${i ? '' : ' disabled'}><svg viewBox="0 0 12 12"><path d="M2 8l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button class="lp-mv" data-mv="1" data-i="${i}" data-l="${L.key}" title="Move down"${i < arr.length - 1 ? '' : ' disabled'}><svg viewBox="0 0 12 12"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button class="lp-rm" data-i="${i}" data-l="${L.key}" title="Remove"><svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
      </span>
    </div>`).join('') : `<div class="lp-empty">${L.empty}</div>`;
    const used = new Set(arr.map(x => x.s));
    const left = L.pool().filter(sk => !used.has(sk));
    $(L.add).innerHTML = left.length ? left.map(sk =>
      `<button class="lp-add" data-s="${sk}" data-l="${L.key}" title="Add ${SKILL_LABEL(sk)}">${skillImg(sk, 'lamp-ic')}</button>`).join('')
      : '<div class="lp-allin">Every skill is in the list</div>';
  }
  /* Quest lamps: every quest and diary that gives lamps. Lamps limited to a few skills get a button per
     skill; any-skill lamps get a dropdown. "Priority" follows the order above. */
  const q = ($('#lpQuestFilter').value || '').trim().toLowerCase();
  const lampEntries = Object.values(DB).filter(e => (e.type === 'QUEST' || e.type === 'DIARY') && (e.lamps || []).length)
    .map(e => ({e, skills:e.lamps[0].skills, min:Math.max(...e.lamps.map(l => l.min))}))
    .sort((a, b) => (!!b.skills - !!a.skills) || (!!d.quests[b.e.id] - !!d.quests[a.e.id]) || a.e.name.localeCompare(b.e.name))
    .filter(x => !q || x.e.name.toLowerCase().includes(q) || (d.quests[x.e.id] || '').toLowerCase().includes(q));
  const xpText = e => e.lamps.map(l => `${l.n > 1 ? l.n + ' x ' : ''}${l.xp.toLocaleString()} XP`).join(' + ');
  $('#lpQuests').innerHTML = lampEntries.map(({e, skills, min}) => {
    const cur = d.quests[e.id] || '';
    const pick = skills
      ? `<button class="lpq-chip${cur ? '' : ' on'}" data-q="${e.id}" data-s="">Priority</button>` + skills.map(s =>
          `<button class="lpq-sk${cur === s ? ' on' : ''}" data-q="${e.id}" data-s="${s}" title="${SKILL_LABEL(s)}">${skillImg(s, 'lamp-ic')}</button>`).join('')
      : `<select class="lpq-sel${cur ? ' on' : ''}" data-q="${e.id}"><option value="">Priority</option>${LAMP_GRID.map(s => `<option value="${s}"${cur === s ? ' selected' : ''}>${SKILL_LABEL(s)}</option>`).join('')}</select>`
        + (cur ? `<span class="lpq-cur">${skillImg(cur, 'lamp-ic')}</span>` : '');
    return `<div class="lpq-row${cur ? ' set' : ''}"><div class="lpq-name"><b>${esc(e.name)}</b><span>${xpText(e)}${min > 1 ? `, skill ${min}+` : ''}${skills ? '' : ', any skill'}</span></div><div class="lpq-pick">${pick}</div></div>`;
  }).join('') || '<div class="lp-empty">No quest matches</div>';
  const nSet = Object.keys(d.quests).length;
  $('#lpQuestCount').textContent = nSet ? `${nSet} set` : 'all follow the priority';
  const words = arr => arr.map(x => SKILL_LABEL(x.s) + (x.until ? ` (until ${x.until})` : '')).join(', then ');
  $('#lpSummary').textContent = (d.order.length ? `Lamps: ${words(d.order)}. ` : '') + (d.combat.length ? `Combat lamps: ${words(d.combat)}.` : '');
}
function bindLampPrio(){
  for(const L of LP_LISTS){
    const list = $(L.list);
    list.addEventListener('click', e => {
      const mv = e.target.closest('.lp-mv'), rm = e.target.closest('.lp-rm');
      if(mv && !mv.disabled){ const i = +mv.dataset.i, j = i + +mv.dataset.mv; const o = lpDraft[L.key]; [o[i], o[j]] = [o[j], o[i]]; renderLampPrio(); }
      if(rm){ lpDraft[L.key].splice(+rm.dataset.i, 1); renderLampPrio(); }
    });
    list.addEventListener('change', e => {
      const inp = e.target.closest('.lp-until input'); if(!inp) return;
      const v = parseInt(inp.value, 10), x = lpDraft[L.key][+inp.dataset.i];
      if(v >= 2 && v <= 99) x.until = v; else delete x.until;
      renderLampPrio();
    });
    list.addEventListener('dragstart', e => { const r = e.target.closest('.lp-row'); if(!r) return; lpDrag = +r.dataset.i; lpDragList = L.key; r.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
    list.addEventListener('dragend', () => { lpDrag = -1; $$('.lp-row').forEach(r => r.classList.remove('dragging', 'over')); });
    list.addEventListener('dragover', e => { const r = e.target.closest('.lp-row'); if(!r || lpDrag < 0 || lpDragList !== L.key) return; e.preventDefault(); $$(L.list + ' .lp-row').forEach(x => x.classList.toggle('over', x === r)); });
    list.addEventListener('drop', e => {
      const r = e.target.closest('.lp-row'); if(!r || lpDrag < 0 || lpDragList !== L.key) return; e.preventDefault();
      const to = +r.dataset.i, o = lpDraft[L.key]; const [it] = o.splice(lpDrag, 1); o.splice(to, 0, it); lpDrag = -1; renderLampPrio();
    });
    $(L.add).addEventListener('click', e => { const b = e.target.closest('.lp-add'); if(!b) return; lpDraft[L.key].push({s:b.dataset.s}); renderLampPrio(); });
  }
  const setQuest = (id, s) => { if(s) lpDraft.quests[id] = s; else delete lpDraft.quests[id]; renderLampPrio(); };
  $('#lpQuests').addEventListener('click', e => { const b = e.target.closest('.lpq-chip, .lpq-sk'); if(b) setQuest(b.dataset.q, b.dataset.s); });
  $('#lpQuests').addEventListener('change', e => { const sel = e.target.closest('.lpq-sel'); if(sel) setQuest(sel.dataset.q, sel.value); });
  $('#lpQuestFilter').addEventListener('input', renderLampPrio);
  $('#lpReset').addEventListener('click', () => { lpDraft = JSON.parse(JSON.stringify(DEFAULT_LAMP_CFG)); renderLampPrio(); });
  $('#lpSave').addEventListener('click', () => {
    if(lpBusy) return;
    lpBusy = true;
    pushUndo();
    settings.lampCfg = JSON.parse(JSON.stringify(lpDraft));
    save();
    /* move every lamp the planner chose to the new priority (picked ones stay) and fit the training around it */
    const lampsOf = list => list.map(t => parseRaw(t.raw)).filter(p => (p.kind === 'QUEST' || p.kind === 'DIARY') && p.lampSkill).map(p => p.key + ':' + p.lampSkill);
    const beforeLamps = new Set(lampsOf(tasks)), beforeN = tasks.length, beforeT = tasks.length ? sim.total : 0;
    if(tasks.length){
      const next = relampList(tasks, startState(), opts());
      if(next !== tasks) tasks = next;
    }
    const changed = lampsOf(tasks).filter(k => !beforeLamps.has(k)).length;
    renderAll();
    const dt = tasks.length ? sim.total - beforeT : 0, dn = tasks.length - beforeN;
    const m = $('#lampPrioModal');
    m.classList.add('lamp-done');
    void m.offsetWidth;
    m.classList.add('lamp-fade');
    setTimeout(() => { closeModal('#lampPrioModal'); m.classList.remove('lamp-fade', 'lamp-done'); lpBusy = false; }, 1300);
    const extra = [dn ? `${Math.abs(dn)} training task${Math.abs(dn) === 1 ? '' : 's'} ${dn > 0 ? 'added' : 'removed'}` : '',
      Math.abs(dt) >= 1 ? `${dt < 0 ? '-' : '+'}${fmtTime(Math.abs(dt))}` : ''].filter(Boolean).join(', ');
    toast(changed ? `List updated: ${changed} lamp${changed === 1 ? '' : 's'} moved${extra ? ' (' + extra + ')' : ''}. Undo (Ctrl+Z) puts the old list back.` : 'Lamp priority saved (no lamps in your list change)');
  });
  $('#lampPrioModal').addEventListener('click', e => { if(e.target.id === 'lampPrioModal' && !lpBusy) closeModal('#lampPrioModal'); });
  $('#lampPrioBtn').addEventListener('click', openLampPrio);
}

/* XP a task gives, per skill: sprite, amount and the level it takes the account from and to */
const ARROW = '<svg class="xp-arrow" viewBox="0 0 18 10" aria-hidden="true"><path d="M1 5h13M10.5 1.5 14.5 5l-4 3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function xpLine(p, before, after){
  const gains = SKILLS.map(s => ({s, x:after.xp[s] - before.xp[s]})).filter(g => g.x >= 1).sort((a, b) => b.x - a.x);
  const dq = after.qp - before.qp;
  if(!gains.length && dq <= 0) return '';
  const lampFor = p.lampSkill && p.entry ? lampGain(p.entry, p.lampSkill, before) : 0;
  /* quest points first: what the quest gives and the running total down the list */
  const qp = dq > 0 ? `<span class="xp-pill up qp-pill" title="${esc(`Quest points: +${dq}, ${before.qp} to ${after.qp} in total`)}"><span class="xp-ic"><img src="${QP_ICON}" class="sk-xs" alt="Quest points" onerror="this.remove()"></span>`
    + `<span class="xp-amt">+${dq} QP</span><span class="xp-lv"><span class="from">${before.qp}</span>${ARROW}<span class="to">${after.qp}</span></span></span>` : '';
  return `<div class="xp-line">${qp}${gains.map(({s, x}) => {
    const l0 = lvl(before, s), l1 = lvl(after, s), up = l1 > l0;
    const lamp = s === p.lampSkill && lampFor > 0;
    const tip = `${SKILL_LABEL(s)}: +${Math.round(x).toLocaleString()} XP${lamp ? ` (${Math.round(lampFor).toLocaleString()} from lamps)` : ''}, level ${l0}${up ? ` to ${l1}` : ''}`;
    return `<span class="xp-pill${up ? ' up' : ''}" title="${esc(tip)}"><span class="xp-ic">${skillImg(s, 'sk-xs')}</span>`
      + `<span class="xp-amt">+${fmtXp(x)}</span>${lamp ? '<span class="xp-tag">lamp</span>' : ''}`
      + `<span class="xp-lv">${up ? `<span class="from">${l0}</span>${ARROW}<span class="to">${l1}</span>` : `<span class="same">${l0}</span>`}</span></span>`;
  }).join('')}</div>`;
}
/* XP the list's quests, diaries and milestones give (lamps included) */
function questXpTotal(){
  let t = 0;
  sim.rows.forEach((r, i) => {
    if(r.redundant || !/^(QUEST|DIARY|MILESTONE)$/.test(r.p.kind)) return;
    const a = sim.states[i], b = sim.states[i + 1] || sim.end;
    SKILLS.forEach(s => t += Math.max(0, b.xp[s] - a.xp[s]));
  });
  return t;
}
function fmtXp(x){ x = Math.round(x); return x >= 100000 ? Math.round(x / 1000) + 'k' : x.toLocaleString(); }
function isVisible(el, cont){ const r = el.getBoundingClientRect(), c = cont.getBoundingClientRect(); return r.top >= c.top && r.bottom <= c.bottom; }

function renderStats(){
  const S = sim.end;
  const quests = tasks.filter((t, i) => sim.rows[i].p.kind === 'QUEST' && !sim.rows[i].redundant).length;
  $('#topStats').innerHTML = `
    <div class="stat"><span class="sv">${tasks.length}</span><span class="sl">tasks</span></div>
    <div class="stat"><span class="sv">${fmtTime(sim.total)}</span><span class="sl">estimated</span></div>
    <div class="stat"><span class="sv">${fmtTime(sim.training)}</span><span class="sl">training</span></div>
    <div class="stat"><span class="sv">${quests}</span><span class="sl">quests</span></div>
    <div class="stat"><span class="sv">${S.qp}</span><span class="sl">quest points</span></div>
    ${manualMode() ? `<div class="stat" title="XP from the quests, diaries and milestones in the list"><span class="sv">${fmtXp(questXpTotal())}</span><span class="sl">quest XP</span></div>`
      : `<div class="stat ${sim.issues ? 'bad' : 'good'}"><span class="sv">${sim.issues}</span><span class="sl">unmet</span></div>`}`;
}

/* ---------------- Skill window ---------------- */
/* Stats: each skill shows the account's level now (top, a box: type your own levels to plan the list
   from your account; adds no tasks) and the level at the end of the list (bottom, green when the list
   raises it) */
const startLvl = s => s === 'HITPOINTS' ? 10 : 1;   /* a fresh account */
function renderSkills(){
  const end = sim.end, st = startState();
  let html = '', total = 0;
  SKILLS.forEach(s => {
    const pl = lvl(end, s), sl = lvl(st, s);
    total += pl;
    html += `<div class="sk${pl > sl ? ' up' : ''}" data-skill="${s}">
      <img src="${iconUrl(s)}" alt="${SKILL_LABEL(s)}" onerror="this.style.visibility='hidden'">
      <div class="sk-nums"><span class="sk-top"><input class="sk-input" data-skill="${s}" type="number" min="${startLvl(s)}" max="99" value="${sl}" aria-label="Your ${SKILL_LABEL(s)} level now"></span><span class="sk-slash"></span><span class="sk-bot" title="Level at the end of the list">${pl}</span></div></div>`;
  });
  $('#skillGrid').innerHTML = html;
  $('#skillFoot').innerHTML = `<span>Total level: ${total}</span><span>Combat ${combatLevel(end)}</span><span>QP ${end.qp}</span>`;
  renderBaseGoals();
}
/* a level typed into a skill's top box: the list starts from it (no tasks added) */
function setStartLevel(s, v){
  const min = startLvl(s);
  if(isNaN(v)) return false;
  v = Math.max(min, Math.min(99, v));
  const lv = Object.assign({}, settings.startMode === 'custom' ? settings.startLevels : {});
  if((lv[s] || min) === v) return false;
  if(v === min) delete lv[s]; else lv[s] = v;
  settings.startLevels = lv;
  settings.startMode = Object.keys(lv).length ? 'custom' : 'fresh';
  renderAll();
  return true;
}

/* ---------------- Hiscores lookup ---------------- */
/* Looking up an account sets the Stats from its hiscores levels, like RuneLite's hiscores panel: pick the
   account type, type the name, Enter (or click a type with a name typed). The official hiscores can't be
   read from another site, so this goes through Wise Old Man, whose API reads the same hiscores and allows
   it: a POST updates the account from the hiscores now (and has Wise Old Man track it), and when that
   fails (rate limited, hiscores down, name changed) a GET gives Wise Old Man's last copy, with its age.
   The type also sets the planner's account type (Normal is Main, Ultimate is planned as an Ironman), and is
   checked against the type Wise Old Man has for the account. A 1 Defence pure needs no button of its own:
   a normal account with 0 Defence XP and combat trained (Wise Old Man's build def1 or hp10) is set to Pure.
   Pure is a main account here, so an ironman with 1 Defence stays an Ironman (with a note). */
const HS_TYPES = [
  {key:'main', name:'Normal', view:'main', icon:'Infernal_cape'},
  {key:'iron', name:'Ironman', view:'iron', icon:'Ironman_chat_badge', ok:t => ['ironman', 'hardcore', 'ultimate'].includes(t)},
  {key:'hcim', name:'Hardcore', view:'hcim', icon:'Hardcore_ironman_chat_badge', ok:t => t === 'hardcore'},
  {key:'uim', name:'Ultimate', view:'iron', icon:'Ultimate_ironman_chat_badge', ok:t => t === 'ultimate'}];
const WOM_TYPE = {regular:'a normal account', ironman:'an Ironman', hardcore:'a Hardcore ironman', ultimate:'an Ultimate ironman'};
const hsType = () => HS_TYPES.find(t => t.key === settings.hsType)
  || HS_TYPES.find(t => t.key === (settings.defPure ? 'main' : isHardcore() ? 'hcim' : settings.mode)) || HS_TYPES[0];
const ago = iso => { const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return m < 2 ? 'just now' : m < 90 ? `${m} min ago` : m < 36 * 60 ? `${Math.round(m / 60)} hours ago` : `${Math.round(m / 1440)} days ago`; };
function hsMsg(html, cls){ const el = $('#hsMsg'); el.className = 'hs-msg' + (cls ? ' ' + cls : ''); el.innerHTML = html; }
function renderHs(){
  const cur = hsType().key;
  $('#hsTypes').innerHTML = HS_TYPES.map(t => `<button type="button" data-hs="${t.key}" class="${t.key === cur ? 'active' : ''}" aria-pressed="${t.key === cur}"
    title="${t.full || t.name} hiscores"><img src="${spriteUrl(t.icon)}" alt="" onerror="this.style.visibility='hidden'">${t.name}</button>`).join('');
}
let hsBusy = false;
async function hsLookup(){
  if(hsBusy) return;
  const name = $('#hsName').value.trim().replace(/\s+/g, ' ');
  if(!name){ $('#hsName').focus(); return; }
  if(!/^[A-Za-z0-9 _-]{1,12}$/.test(name)){ hsMsg('An account name is 1 to 12 letters, numbers, spaces, - or _', 'err'); return; }
  const T = hsType(), url = 'https://api.wiseoldman.net/v2/players/' + encodeURIComponent(name);
  hsBusy = true; $('#hsGo').disabled = true;
  hsMsg(`Looking up <b>${esc(name)}</b> on the ${T.full || T.name} hiscores`, 'busy');
  /* an account updated in the last minute can't be updated again (PLAYER_IS_RATE_LIMITED): its copy is
     that recent, so it's used as is; one not on the hiscores isn't read from an old copy */
  let d = null, fail = '', fresh = true, recent = false;
  try{
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 20000);
    const r = await fetch(url, {method:'POST', signal:ac.signal});
    clearTimeout(tm);
    if(r.ok) d = await r.json();
    else{
      const j = await r.json().catch(() => ({}));
      if(j.code === 'PLAYER_IS_RATE_LIMITED') recent = true;
      else if(j.code === 'HISCORES_USERNAME_NOT_FOUND'){ hsBusy = false; $('#hsGo').disabled = false;
        hsMsg(`<b>${esc(name)}</b> isn't on the hiscores. Check the name (an account shows up once it has a ranked skill).`, 'err'); return; }
      else fail = r.status === 429 ? 'too many lookups right now' : (j.message || `error ${r.status}`);
    }
  }catch(e){ fail = e.name === 'AbortError' ? 'the hiscores took too long' : 'Wise Old Man could not be reached'; }
  if(!d){
    try{ const r = await fetch(url); if(r.ok){ d = await r.json(); fresh = recent; } }catch(e){}
  }
  hsBusy = false; $('#hsGo').disabled = false;
  const snap = d && d.latestSnapshot && d.latestSnapshot.data && d.latestSnapshot.data.skills;
  if(!snap){ hsMsg(`Couldn't look up <b>${esc(name)}</b>: ${esc(fail || 'not on the hiscores')}`, 'err'); return; }
  const who = esc(d.displayName || name);
  if(T.ok && !T.ok(d.type)){
    hsMsg(`<b>${who}</b> isn't on the ${T.name} hiscores (Wise Old Man has ${WOM_TYPE[d.type] || 'its type as unknown'}). Pick another type.`, 'err'); return; }
  const lv = {}, unranked = [];
  SKILLS.forEach(s => {
    const x = snap[s === 'RUNECRAFT' ? 'runecrafting' : s.toLowerCase()];
    if(!x || x.experience < 0){ unranked.push(SKILL_LABEL(s)); return; }
    const l = Math.max(startLvl(s), Math.min(99, x.level || 1));
    if(l > startLvl(s)) lv[s] = l;
  });
  /* 1 Defence pure: 0 Defence XP (an unranked Defence, -1, could be anything) with combat trained past a
     level 3 skiller */
  const dx = snap.defence && snap.defence.experience;
  const def1 = ['def1', 'hp10'].includes(d.build) || (dx === 0 && !/lvl3/.test(d.build || '') && combatLevel(newState(lv)) > 3);
  settings.startLevels = lv;
  settings.startMode = Object.keys(lv).length ? 'custom' : 'fresh';
  const view = def1 && T.key === 'main' ? 'main+pure' : T.view;
  const kind = view === 'main+pure' ? 'Pure (1 Defence)' : T.full || T.name;
  const ironPure = def1 && T.key !== 'main' ? ' Defence is 1, but Pure here is for main accounts, so this is planned as an Ironman (Defence may be trained).' : '';
  if(view !== viewKey()){ pushUndo(); ironDefaults(view); goView(view, true); } else renderAll();
  const total = SKILLS.reduce((a, s) => a + (lv[s] || startLvl(s)), 0);
  hsMsg(`<b>${who}</b>, ${kind}: total level ${total.toLocaleString()}. `
    + (fresh ? `Hiscores checked ${recent ? ago(d.latestSnapshot.createdAt || d.updatedAt) : 'just now'}.`
      : `Wise Old Man's copy from ${ago(d.latestSnapshot.createdAt || d.updatedAt)} (update failed: ${esc(fail)}).`)
    + (unranked.length ? ` Not ranked, so check these by hand: ${unranked.join(', ')}.` : '') + ironPure, '');
  toast(`Stats set from ${d.displayName || name}'s hiscores`, 'ok');
}

/* ---------------- Library ---------------- */
function entryStatus(e, S){
  if(S.done.has(e.key) && e.type !== 'ACTIVITY') return {cls:'done', text:'Done'};
  if(e.noIron && settings.mode === 'iron') return {cls:'pure', text:'Not for ironmen', title:'Imp beads only drop from imps'};
  if(settings.defPure){ const b = pureBlocked(e.key, S); if(b) return {cls:'pure', text:'Not for pures', title: e.wearDef && b === e.key ? `Worn at ${e.wearDef} Defence` : b === e.key ? 'Gives Defence XP or needs Defence' : `Needs ${DB[b].name}, which gives Defence XP`}; }
  /* Autofill off: the user knows the account; no missing requirements are shown anywhere */
  if(manualMode()) return {cls:'ready', text:'Add', title:'Autofill is off: added as a single task (requirements are up to you)'};
  const m = missingReqs(e, S, opts());
  if(!m.length) return {cls:'ready', text:'Ready'};
  return {cls:'locked', text:`${m.length} missing`, title:m.map(missText).join(', ')};
}
/* Autofill off (single tasks): requirements are taken as met. Cards show only what a task gives (quest points,
   XP with the level it takes the account to), tallied down the list from the levels set in Stats. */
const manualMode = () => !settings.autofill;
function reqSummary(e){
  const parts = [];
  Object.entries(mergedReqs(e, opts({showRec:true}))).forEach(([k, {v}]) => {
    if(SKILLS.includes(k)) parts.push(`<span class="ls">${skillImg(k)}${v}</span>`);
    else if(k === 'QP') parts.push(`<span class="ls">${v} QP</span>`);
    else if(k === 'CB') parts.push(`<span class="ls">Cb ${v}</span>`);
    else if(k === 'ATTSTR') parts.push(`<span class="ls">Att+Str ${v}</span>`);
  });
  return parts.slice(0, 7).join('') + (parts.length > 7 ? `<span class="ls">+${parts.length - 7}</span>` : '');
}
/* ---- Combat XP quest filter ---- */
const COMBAT_XP_SKILLS = ['ATTACK','STRENGTH','DEFENCE','HITPOINTS','RANGED','MAGIC','PRAYER'];
/* XP a quest gives for the library's XP filter. sk 'ALL': combat XP (fixed rewards, plus lamps that can
   only go on combat skills). One skill: that skill's XP, plus lamps limited to a few skills that include it. */
function combatXpOf(e, sk){
  const one = sk && sk !== 'ALL' ? sk : null, skills = one ? [one] : COMBAT_XP_SKILLS;
  const fixed = {};
  skills.forEach(s => { if(e.xp[s]) fixed[s] = e.xp[s]; });
  let lamp = 0;
  (e.lamps || []).forEach(l => { if(l.skills && (one ? l.skills.includes(one) : l.skills.every(s => COMBAT_XP_SKILLS.includes(s)))) lamp += l.xp * l.n; });
  const lampText = !lamp && (one ? new RegExp(SKILL_LABEL(one) + (COMBAT_XP_SKILLS.includes(one) ? '|combat' : ''), 'i') : /combat/i).test(e.lamp || '');
  const total = Object.values(fixed).reduce((a, b) => a + b, 0) + lamp;
  return {fixed, lamp, lampText, total, any: total > 0 || lampText};
}
/* Every prerequisite quest in the chain, recursively */
function prereqChain(k, acc){
  acc = acc || new Set();
  const e = DB[k];
  if(!e) return acc;
  e.pre.forEach(p => { if(!acc.has(p)){ acc.add(p); prereqChain(p, acc); } });
  return acc;
}
/* Requirements still missing at state S: each unmet skill / QP / combat level, plus every
   prerequisite quest in the chain that is not done yet */
function missingCount(e, S){
  let n = missingReqs(e, S, opts()).filter(m => m.t !== 'pre').length;
  prereqChain(e.key).forEach(p => { if(!S.done.has(p)) n++; });
  return n;
}
function totalReqCount(e){
  return Object.keys(mergedReqs(e, opts())).length + prereqChain(e.key).size;
}

function libItems(){
  const tab = settings.libTab;
  const mode = settings.mode;
  const preset = i => ({id:'preset:' + i, name:PRESETS[i].name, sub:PRESETS[i].sub, preset:PRESETS[i]});
  if(tab === 'milestones'){
    /* milestones, then pure staples (gear and levels with no Defence XP), then unlock goals (quests that
       open something up); goals that are a milestone or set up a repeating task are listed there instead */
    const idx = PRESETS.map((p, i) => i);
    const pure = idx.filter(i => PRESETS[i].pure);
    const unlocks = idx.filter(i => { const p = PRESETS[i];
      return !p.pure && !p.all && !p.extra && !(p.skills || []).length && !(p.targets || []).some(k => k.startsWith('MILESTONE:')); });
    return [{header:'Milestones'}].concat(Object.values(DB).filter(e => e.type === 'MILESTONE').map(e => ({id:e.key, name:e.name, entry:e})),
      [{header:'For pures'}], pure.map(preset), [{header:'Unlocks'}], unlocks.map(preset));
  }
  if(tab === 'repeating'){
    const acts = Object.values(DB).filter(e => e.type === 'ACTIVITY'), item = e => ({id:e.key, name:e.name, entry:e});
    return [{header:'Runs and Kingdom'}].concat(acts.filter(e => e.group === 'Repeating').map(item),
      [{header:'Minigames'}], acts.filter(e => e.group === 'Minigames').map(item),
      [{header:'Other'}], acts.filter(e => e.group === 'Other').map(item));
  }
  if(tab === 'quests' && settings.libCombat){
    const S = sim.end, sk = settings.libCombat;
    return sortQuests(Object.values(DB).filter(e => e.type === 'QUEST' && !S.done.has(e.key) && combatXpOf(e, sk).any && !(settings.defPure && pureBlocked(e.key, S)) && !(e.noIron && settings.mode === 'iron'))
      .map(e => ({e, miss:missingCount(e, S), tot:totalReqCount(e), xp:combatXpOf(e, sk).total})))
      .map(x => ({id:x.e.key, name:x.e.name, entry:x.e, combat:true, miss:x.miss}));
  }
  if(tab === 'quests'){
    const list = sortQuests(Object.values(DB).filter(e => e.type === 'QUEST').map(e => ({e}))).map(x => x.e);
    const rfd = {id:'preset:rfd', name:'Recipe for Disaster (full quest)', sub:'All subquests, ends with Barrows gloves', preset:PRESETS[0], feature:true};
    const all = Object.assign(preset(PRESETS.findIndex(p => p.all)), {feature:true});
    /* ironman views: the two starters on top, ours first (normal tasks), then the original single task */
    const starters = mode === 'iron' ? [
      {id:'starter:custom', name:'Ironman starter (part 1)', starter:'custom'},
      {id:'IRON_STARTER_PART1', name:'Ironman starter (part 1)', starter:'ban'}] : [];
    return starters.concat([all, rfd], list.map(e => ({id:e.key, name:e.name, entry:e})));
  }
  if(tab === 'diaries') return Object.values(DB).filter(e => e.type === 'DIARY').map(e => ({id:e.key, name:e.name, entry:e}));
  return SKILLS.map(s => ({id:'skill:' + s, name:SKILL_LABEL(s), skill:s}));
}
/* The library's quest order (the Order dropdown). Items are {e, miss, tot, xp}; the last two sorts only
   apply with the Combat XP filter on (fewest missing requirements, most XP). */
const QUEST_SORTS_COMBAT = ['missing', 'cxp'];
function sortQuests(items){
  const by = settings.libSort, name = (a, b) => a.e.name.localeCompare(b.e.name);
  const rel = x => QUEST_RELEASE[x.e.key.split(':')[1]] || '9999';
  const cmp = {
    az: name, za: (a, b) => -name(a, b),
    optimal: (a, b) => guideIdx(a.e.key, 'main') - guideIdx(b.e.key, 'main') || name(a, b),
    optimal_iron: (a, b) => guideIdx(a.e.key, 'iron') - guideIdx(b.e.key, 'iron') || name(a, b),
    release: (a, b) => rel(a).localeCompare(rel(b)) || name(a, b),
    qp_asc: (a, b) => (a.e.qp || 0) - (b.e.qp || 0) || name(a, b),
    qp_desc: (a, b) => (b.e.qp || 0) - (a.e.qp || 0) || name(a, b),
    missing: (a, b) => a.miss - b.miss || a.tot - b.tot || b.xp - a.xp || name(a, b),
    cxp: (a, b) => b.xp - a.xp || a.miss - b.miss || name(a, b)}[by];
  return cmp ? items.sort(cmp) : items.sort(name);
}
/* the Combat XP button and its menu: all combat skills or one, each with its sprite */
const STATS_ICON = 'https://oldschool.runescape.wiki/images/Stats_icon.png';
function combatLabel(sk){
  if(!sk) return `<img src="${STATS_ICON}" alt="">XP filter`;
  if(sk === 'ALL') return `<img src="${CB_ICON}" alt="">Combat XP`;
  return `<img src="${iconUrl(sk)}" alt="">${SKILL_LABEL(sk)} XP`;
}
/* ---- XP filter picker: the lamp window's stone tablet, one tile per skill with the number of quests
   left that give XP in it; pick one (or all combat skills, or no filter) and Confirm ---- */
let xpfSel = null, xpfBusy = false;
function xpfCount(sk){
  const S = sim.end;
  return Object.values(DB).filter(e => e.type === 'QUEST' && !S.done.has(e.key) && combatXpOf(e, sk).any
    && !(settings.defPure && pureBlocked(e.key, S)) && !(e.noIron && settings.mode === 'iron')).length;
}
function openXpFilter(){
  xpfSel = settings.libCombat || '';
  xpfBusy = false;
  $('#xpfGrid').innerHTML = LAMP_GRID.map(s => {
    const n = xpfCount(s);
    return `<button class="lamp-tile${n ? '' : ' off'}${s === xpfSel ? ' sel' : ''}" data-s="${s}" data-n="${n}"${n ? '' : ' disabled'}
      title="${SKILL_LABEL(s)}: ${n} quest${n === 1 ? '' : 's'}">${skillImg(s, 'lamp-ic')}<span class="lamp-lv">${n}</span></button>`;
  }).join('');
  const nAll = xpfCount('ALL');
  $('#xpfOpts').innerHTML = `<button class="xpf-opt${xpfSel === 'ALL' ? ' sel' : ''}" data-s="ALL" data-n="${nAll}"><img src="${CB_ICON}" alt="">All combat skills</button>`
    + `<button class="xpf-opt${xpfSel === '' ? ' sel' : ''}" data-s="">No filter</button>`;
  xpfPreview();
  const m = $('#xpfModal');
  m.classList.remove('lamp-fade', 'lamp-done');
  openModal('#xpfModal');
}
function xpfPreview(){
  const t = $(`#xpfModal [data-s="${xpfSel}"]`);
  $('#xpfConfirm').disabled = !t;
  const n = t && +t.dataset.n;
  $('#xpfPreview').innerHTML = xpfSel === '' ? '<span class="lamp-hint">Every quest, in the order you picked</span>'
    : xpfSel === 'ALL' ? `<img src="${CB_ICON}" class="sk-xs" alt=""><b>All combat skills</b><span class="xp-amt">${n} quests</span>`
    : `${skillImg(xpfSel, 'sk-xs')}<b>${SKILL_LABEL(xpfSel)}</b><span class="xp-amt">${n} quest${n === 1 ? '' : 's'}</span>`;
}
/* the library numbers quests when the order means something to follow (the guides, fewest missing, most XP) */
const numbered = () => ['optimal', 'optimal_iron', 'missing', 'cxp'].includes(settings.libSort);
const fmtRelease = d => { const [y, m, day] = d.split('-').map(Number); return `${day} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m - 1]} ${y}`; };
function renderLibrary(){
  $$('#libTabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === settings.libTab));
  $('#libSortWrap').style.display = settings.libTab === 'quests' ? 'flex' : 'none';
  /* the two filter-only sorts (fewest missing requirements, most XP) are offered only while the XP filter is on */
  [...$('#libSort').options].forEach(op => { op.hidden = !!op.dataset.combat && !settings.libCombat; });
  if(!settings.libCombat && QUEST_SORTS_COMBAT.includes(settings.libSort)) settings.libSort = settings.libSortPrev || 'optimal_iron';
  $('#libSort').value = settings.libSort;
  $('#libCombat').classList.toggle('active', !!settings.libCombat);
  $('#libCombat').innerHTML = combatLabel(settings.libCombat);
  const q = $('#libSearch').value.trim().toLowerCase();
  const S = sim.end;
  const o = opts();
  let html = '', head = '';
  let idx = 0;
  for(const it of libItems()){
    /* a group heading is shown only above items that pass the search */
    if(it.header){ head = `<div class="lib-head">${esc(it.header)}</div>`; continue; }
    let sub = it.sub || '', status = null, left = '';
    if(it.entry){
      const e = it.entry;
      status = entryStatus(e, S);
      const bits = [];
      if(e.type === 'QUEST'){ if(e.qp) bits.push(`${e.qp} QP`); bits.push(fmtTime(entryMinutes(e, o)));
        if(settings.libSort === 'release'){ const r = QUEST_RELEASE[e.key.split(':')[1]]; if(r) bits.push(fmtRelease(r)); } }
      if(e.ban) bits.push('<span class="lib-ban">High ban risk: do 50 Firemaking yourself first</span>');
      if(e.type === 'ACTIVITY' && e.note) bits.push(esc(e.note));
      if(e.approx) bits.push('approx. reqs');
      sub = `<span class="lib-bits">${bits.join(' | ')}</span>${reqSummary(e)}`;
      if(it.combat){
        const c = combatXpOf(e, settings.libCombat);
        const parts = Object.entries(c.fixed).map(([s, x]) => `<span class="ls cxp">${skillImg(s)}${Math.round(x).toLocaleString()}</span>`);
        if(c.lamp) parts.push(`<span class="ls cxp">${Math.round(c.lamp).toLocaleString()} lamp</span>`);
        if(c.lampText) parts.push(`<span class="ls cxp">${esc(e.lamp)}</span>`);
        sub = `<span class="lib-xp">${parts.join('')}</span>` + sub;
        status = manualMode() ? status : it.miss ? {cls:'locked', text:`${it.miss} missing`, title:status.title || ''} : {cls:'ready', text:'Ready'};
        if(numbered()){ idx++; left = `<span class="lib-idx">${idx}</span>`; }
      } else if(e.type === 'QUEST' && numbered()){ idx++; left = `<span class="lib-idx">${idx}</span>`; }
      left += spriteTag(spriteSrc(e.key), 'lib-skill-icon');
    } else if(it.preset){
      const p = it.preset;
      left = spriteTag(p.icon ? spriteUrl(p.icon) : p.all ? QP_ICON : spriteSrc((p.targets || []).slice(-1)[0] || (p.extra || '').split('|')[0].split(':').slice(0, 2).join(':')), 'lib-skill-icon');
      const targets = p.all ? allQuestKeys() : (p.targets || []);
      const done = p.rfdPick ? RFD_SUBS.filter(k => S.done.has(k)).length >= p.rfdPick : targets.length && targets.every(k => S.done.has(k));
      const noPure = settings.defPure && !p.all && targets.length && targets.every(k => pureBlocked(k, S));
      status = done ? {cls:'done', text:'Done'} : noPure ? {cls:'pure', text:'Not for pures', title:'Gives or needs Defence XP'} : {cls:'goal', text:'Goal'};
    } else if(it.skill){
      const s = it.skill, l = lvl(S, s);
      const m = bestMethod(s, l, S, o);
      left = `<img src="${iconUrl(s)}" class="lib-skill-icon" alt="" onerror="this.style.visibility='hidden'">`;
      sub = s === 'HITPOINTS' ? 'Trained through Attack and Strength' : (m ? `${esc(methLabel(m, o))}, about ${Math.round(methRate(m, o) / 1000)}k XP/h` : 'Needs a quest unlock first');
      status = s === 'DEFENCE' && settings.defPure ? {cls:'pure', text:'Not for pures', title:'Defence stays at 1 on a pure'} : {cls:'lvl', text:`Lv ${l}`};
    }
    const hay = (it.name + ' ' + (it.sub || '') + ' ' + (it.entry ? it.entry.key : '') + (it.starter ? ' starter iron custom ban' : '')).toLowerCase();
    if(q && !hay.includes(q)) continue;
    html += head; head = '';
    /* the two starters: a card of their own (name and tag on top, the description full width below) */
    if(it.starter){
      const c = it.starter === 'custom';
      html += `<div class="lib-item st-card ${c ? 'st-custom' : 'st-ban'}" data-id="${esc(it.id)}" title="${c ? 'Planned task by task: quests and training you can move, shuffle and optimize' : 'One fixed task: the bot runs the whole route'}">
        <div class="st-top">${spriteTag(spriteSrc('IRON_STARTER_PART1'), 'lib-skill-icon')}<span class="st-name">Iron Starter <em>Part 1</em></span><span class="status ${c ? 'custom' : 'ban'}">${c ? 'Custom' : 'High Ban Risk'}</span></div>
        <div class="st-desc">${c ? '34 quests and their levels as <b>normal tasks</b>: move, shuffle and optimize them.' : 'One <b>fixed 10h task</b>. Do 50 Firemaking yourself first.'}</div>
      </div>`;
      continue;
    }
    html += `<div class="lib-item${it.feature ? ' feature' : ''}${it.starterCustom ? ' custom' : ''}" data-id="${esc(it.id)}">
      ${left}
      <div class="lib-main"><div class="lib-name">${esc(it.name)}</div><div class="lib-sub">${sub}</div></div>
      ${status ? `<span class="status ${status.cls}" title="${esc(status.title || '')}">${status.text}</span>` : ''}
    </div>`;
  }
  $('#libList').innerHTML = html || '<div class="lib-empty">Nothing matches that search.</div>';
}
function allQuestKeys(){ return Object.values(DB).filter(e => e.type === 'QUEST' && (settings.partner || !e.partner) && !(e.noIron && settings.mode === 'iron')).map(e => e.key); }

/* ---------------- Render all ---------------- */
function renderAll(){
  sim = simulate(tasks, startState(), opts());
  renderBoard();
  renderStats();
  renderSkills();
  renderLibrary();
  renderToolbar();
  save();
}
function renderToolbar(){
  /* Undo and Redo: dimmed when there is nothing to step to; the tooltip says how many steps there are */
  const u = undoStack.length, r = redoStack.length;
  $('#undoBtn').classList.toggle('dim', !u);
  $('#redoBtn').classList.toggle('dim', !r);
  $('#undoBtn').title = `Undo (Ctrl+Z): ${u ? `${u} step${u === 1 ? '' : 's'} back` : 'nothing to undo'}`;
  $('#redoBtn').title = `Redo (Ctrl+Y): ${r ? `${r} step${r === 1 ? '' : 's'} forward` : 'nothing to redo'}`;
  $('#autofillToggle').checked = settings.autofill;
  $('#pureBtn').classList.toggle('active', !!settings.defPure);
  $('#pureBtn').setAttribute('aria-pressed', String(!!settings.defPure));
  /* Pure is an account type of its own (a main with no Defence): the other three are only lit without it */
  $$('#modeSeg button[data-mode]').forEach(b => b.classList.toggle('active', !settings.defPure && b.dataset.mode === (isHardcore() ? 'hcim' : settings.mode)));
  $('#capSel').value = String(settings.capMin);
}

/* ---------------- Planning actions ---------------- */
/* Skills of the training tasks just before position `pos` (most recent last), for spacing */
function recentSkills(pos){
  const out = [];
  for(let k = Math.max(0, pos - 12); k < pos && k < tasks.length; k++){ const p = sim.rows[k].p; out.push(p.skill && p.level ? p.skill : null); }
  return out;
}
/* ---- Ironman opener ----
   Ironman and Hardcore plans start with Kharedst's memoirs and Witch's House's Hitpoints (24) before
   anything else (Waterfall Quest after Witch's House when the combat route is on: 30 Attack and
   Strength from quest XP), with no combat training: X Marks the Spot, Client of Kourend (the memoirs; its lamps take Magic to 9), Sheep
   Herder and the Natural History Quiz (1,000 Hunter XP each: 12 Hunter for The Ascent of Arceuus, a
   memoirs page, with no Hunter training or lamps; every other lamp follows the lamp settings), Witch's
   House (6,325 Hitpoints XP: 24 Hitpoints), then The Forsaken Tower (a memoirs page, 20 teleport
   charges). The other pages are woven in later (weaveMemoir).
   With the ironman starter in the list (it does these quests) only Hardcore keeps 9 Magic and Witch's
   House in front of it. Opener tasks are flagged (hc) and always stay at the front of the list. */
const isHardcore = () => settings.mode === 'iron' && !!settings.hardcore;
const openerOn = () => settings.mode === 'iron';
const hasStarterTask = () => tasks.some(t => parseRaw(t.raw).kind === 'STARTER');
function emitOpener(P, starter = false, route = false){
  const from = P.out.length, W = 'Opener: ';
  if(!starter){
    P.achieve([{key:'QUEST:X_MARKS_THE_SPOT', why:W + 'needed for Client of Kourend'}]);
    P.achieve([{key:'QUEST:CLIENT_OF_KOUREND', why:W + "Kharedst's memoirs (Kourend teleports); lamps take Magic to 9"}]);
    P.achieve([{key:'QUEST:SHEEP_HERDER', why:W + '1,000 Hunter XP toward 12 for The Ascent of Arceuus (and 3,100 coins)'}]);
    P.achieve([{key:'QUEST:NATURAL_HISTORY_QUIZ', why:W + '1,000 Hunter XP: Hunter 12 for The Ascent of Arceuus, no Hunter training'}]);
  }
  if(!starter || isHardcore()){
    P.addSkill('MAGIC', 9, W + "9 Magic for Witch's House");
    P.achieve([{key:'QUEST:WITCHS_HOUSE', why:W + "Witch's House (6,325 Hitpoints XP)"}]);
  }
  /* Ironman combat route on: Waterfall Quest (30 Attack and Strength from quest XP) right after Witch's
     House, so the early melee levels are never ground out */
  if(!starter && route) P.achieve([{key:'QUEST:WATERFALL_QUEST', why:W + 'Waterfall Quest: 30 Attack and Strength before any combat training (combat route)'}]);
  if(!starter){
    P.achieve([{key:'QUEST:THE_FORSAKEN_TOWER', why:W + "Kharedst's memoirs page: 20 teleport charges"}]);
  }
  for(let i = from; i < P.out.length; i++) P.out[i].hc = true;
}
/* index of the last opener task (everything up to it is the opener), or -1 */
function openerEnd(list){ for(let i = list.length - 1; i >= 0; i--) if(list[i].hc) return i; return -1; }
function spread(list, start, recent){
  list = assignLamps(list, start, opts());
  if(settings.spread){
    const h = openerEnd(list);
    if(h >= 0){
      /* the opener stays in front; only the rest is reordered */
      const head = list.slice(0, h + 1);
      const mid = simulate(head, start, opts()).end;
      list = head.concat(spreadTraining(list.slice(h + 1), mid, opts(), []));
    } else list = spreadTraining(list, start, opts(), recent);
  }
  list = finishPlan(list, start, opts(), settings.acquire);
  /* ironmen: the memoirs pages go in as the book runs down (weaveMemoir), timed on the finished list
     (gathers and coin tasks included); its gathers and coin tasks are then made again, which moves
     things, so it is checked again */
  for(let g = 0; g < 4; g++){
    const w = weaveMemoir(list, start, opts());
    if(w === list) break;
    list = finishPlan(w, start, opts(), settings.acquire);
  }
  /* no run of one skill (coin Thieving included) past the Max task */
  list = breakRuns(list, start, opts());
  /* training that nothing needs any more (birdhouse Hunter XP, logs chopped with their XP) out */
  return dropRedundant(list, start, opts());
}
/* Max task changed: the list follows it at once. Training tasks longer than the new Max task are split
   (splitLong), the other skills are woven between the pieces (Alternate training skills on; the opener
   stays in front), pieces of one skill left back to back are joined again up to the Max task, and the
   ironman gathers are made again. Undo puts the old list back. */
function applyCap(){
  if(!tasks.length) return;
  const start = startState(), o = opts();
  let list = splitLong(tasks, start, o);
  const n = list.splitCount || 0;
  list = list.slice();
  /* finished like a new plan (gathers and coin tasks made again, training made unneeded removed); the
     weave is kept only when it leaves nothing more unmet than the plain split */
  const fin = l => finishPlan(l, start, o, settings.mode === 'iron' && settings.acquire);
  const issues = l => simulate(l, start, o).issues;
  if(n){
  const plain = fin(list);
  list = plain;
  if(settings.spread){
    const h = openerEnd(list), head = list.slice(0, h + 1);
    const woven = fin(head.concat(spreadTraining(list.slice(h + 1), simulate(head, start, o).end, o, [])));
    if(issues(woven) <= issues(plain)) list = woven;
  }
  /* finishing can join or leave a task past the Max task again: split what is left (no new weave) */
  for(let g = 0; g < 3; g++){
    const again = splitLong(list, start, o);
    if(!again.splitCount) break;
    const f = fin(again.slice());
    if(issues(f) > issues(list)) break;
    list = f;
  }
  }
  /* runs of one skill back to back are broken up too (breakRuns) */
  list = breakRuns(list, start, o);
  if(list.length === tasks.length && list.every((t, i) => t === tasks[i])){ renderAll(); return; }
  pushUndo();
  tasks = list;
  highlightIdx = -1;
  renderAll();
  toast(`Max task ${fmtTime(settings.capMin)}: ${n ? `${n} long training task${n === 1 ? '' : 's'} split, and ` : ''}other tasks woven between runs of one skill. Undo (Ctrl+Z) puts the old list back.`, '', 5000);
}
/* Add or remove the ironman ACQUIRE tasks on the current list */
function refreshAcquires(on){
  const before = tasks.length;
  const next = on ? addAcquires(tasks, startState(), opts()) : addAcquires(tasks, startState(), opts({mode:'main'}));
  if(next.length === before) return 0;
  pushUndo();
  tasks = next;
  renderAll();
  return next.length - before;
}
/* The ironman starter as ordinary tasks: its quests and the levels it ends on, planned like any other
   goal (requirements first, training woven between quests), so every piece can be moved, shuffled and
   optimized. The single IRON_STARTER_PART1 task still works in imported lists. Hitpoints comes from the
   combat training. */
function starterGoals(){
  return {
    targets: STARTER.quests.filter(id => DB['QUEST:' + id]).map(id => ({key:'QUEST:' + id, why:'Ironman starter quest'})),
    skills: Object.entries(STARTER.levels).filter(([s]) => s !== 'HITPOINTS').map(([s, l]) => ({skill:s, level:l, why:`Ironman starter: ${l} ${SKILL_LABEL(s)}`}))
  };
}
/* Repeating tasks set up along with a big goal start as soon as the account can do them, not after it:
   a run the plan already started isn't set up twice, and each one moves up to the first task where its
   quests, levels and (ironmen) its supplies are in place. Moving a run earlier only adds background XP
   sooner, so nothing later loses a requirement. */
function startRepeatsEarly(list, acts, start){
  const keys = new Set(acts.filter(a => a.early).map(a => a.key)), seen = new Set(), o = opts();
  list = list.filter(t => { const k = parseRaw(t.raw).key; if(!keys.has(k)) return true; if(seen.has(k)) return false; seen.add(k); return true; });
  const move = list.filter(t => t.why === REP_WHY), rest = list.filter(t => t.why !== REP_WHY);
  const {states, end} = simulate(rest, start, o);
  states.push(end);
  const ok = (e, S) => !missingReqs(e, S, o).length && !(o.mode === 'iron' && (e.ipre || []).some(k => !S.done.has(k)));
  move.map((t, n) => { const e = DB[parseRaw(t.raw).key], i = states.findIndex(S => ok(e, S)); return [i < 0 ? rest.length : i, n, t]; })
    .sort((a, b) => b[0] - a[0] || b[1] - a[1]).forEach(([i, , t]) => rest.splice(i, 0, t));
  return rest;
}
/* targets: [{key, raw?, why}] for quests/diaries/milestones;
   skills: [{skill, level, why}]; acts: [{key, raw, why}] for activities.
   together: the skills are trained side by side by one job runner (not one skill after another), after
   the quests whose XP saves the most training toward all of them, with the acts set up first (Base levels,
   Max cape) */
function planBuild({start, targets = [], skills = [], acts = [], together = false, useOpener = false}){
  return rng => withCombatRoute(route => {
    const o = opts({rng}), P = createPlanner(start, o);
    if(useOpener) emitOpener(P, false, route);
    if(route) P.combatRoute();
    if(targets.length) P.achieve(targets);
    if(together){
      acts.forEach(a => { P.S.done.delete(a.key); P.addActivity(a.key, a.raw, a.why); });
      const goalMap = {};
      skills.forEach(s => goalMap[s.skill] = s.level);
      if(settings.questXp) P.achieve(pickXpQuests(P, goalMap, o));
      P.trainMany(skills.map(s => s.skill === 'HITPOINTS' ? {special:'hp', target:s.level, why:s.why}
        : {skill:s.skill, target:s.level, why:s.why, bgOk:true}));
      return P;
    }
    skills.forEach(s => P.addSkill(s.skill, s.level, s.why));
    acts.forEach(a => { P.S.done.delete(a.key); P.addActivity(a.key, a.raw, a.why); });
    return P;
  }, opts());
}
/* Duplicates: the same task twice (case and spaces aside), or the same quest, diary or milestone twice (a
   quest is done once, whatever skill its lamps go on). ACQUIRE tasks are never duplicates: the same gather
   can come before several quests. A list keeps the earliest of each (adding never puts a second copy in;
   an import drops the later copies) */
function taskSig(raw){
  const p = parseRaw(raw);
  if(p.key === 'ACQUIRE' || /^ACQUIRE:/i.test(raw.trim())) return null;
  if(p.kind === 'STARTER') return 'STARTER';
  if(p.entry && (p.kind === 'QUEST' || p.kind === 'DIARY' || p.kind === 'MILESTONE')) return p.key;
  return raw.trim().replace(/\s+/g, '').toUpperCase();
}
function dedupeList(list){
  const seen = new Set();
  return list.filter(t => { const k = taskSig(t.raw); if(k === null) return true; if(seen.has(k)) return false; seen.add(k); return true; });
}
/* Planning can take a few seconds (every candidate plan is simulated, then spread and gathered): an
   animated OSRS scene over the task plan says what is going on: skill icons circling a quest icon, XP
   drops floating up, an inventory filling with quest items and the old red "Loading - please wait." bar.
   It is built once at startup so its wiki sprites are loaded before any plan runs; it is painted before
   the planner starts (shown at once: a delayed fade-in would not run while the planner holds the page),
   and every animation is transform or opacity only, which keep running on the compositor meanwhile. */
const PL_SKILLS = ['ATTACK', 'STRENGTH', 'MAGIC', 'RANGED', 'PRAYER', 'WOODCUTTING', 'FISHING', 'CRAFTING', 'AGILITY', 'THIEVING'];
const PL_ITEMS = ['Spade', 'Feather', 'Rope', 'Logs', 'Bronze_pickaxe', 'Steel_axe', 'Bucket_of_water', 'Coins_10000'];
const PL_DROPS = [['WOODCUTTING', '+25'], ['ATTACK', '+3,000'], ['PRAYER', '+1,406'], ['FISHING', '+1,154'], ['MAGIC', '+325']];
function planningOverlay(){
  const host = $('#board').closest('.panel');
  let ov = host.querySelector('.planning');
  if(ov) return ov;
  ov = document.createElement('div');
  ov.className = 'planning';
  ov.setAttribute('role', 'status');
  const n = PL_SKILLS.length;
  const orbit = PL_SKILLS.map((sk, i) => `<span class="pl-orb" style="--a:${(360 / n * i).toFixed(1)}deg"><img src="${iconUrl(sk)}" alt=""></span>`).join('');
  const inv = PL_ITEMS.map((it, i) => `<span class="pl-slot"><img src="${spriteUrl(it)}" alt="" style="--d:${(i * 0.32).toFixed(2)}s"></span>`).join('');
  const drops = PL_DROPS.map(([sk, xp], i) => `<span class="pl-drop" style="--d:${(i * 0.7).toFixed(1)}s"><img src="${iconUrl(sk)}" alt="">${xp}</span>`).join('');
  ov.innerHTML = `<div class="pl-frame">
    <div class="pl-head"><span class="pl-title"></span></div>
    <div class="pl-scene">
      <div class="pl-ring"><div class="pl-spin">${orbit}</div><img class="pl-qp" src="${QP_ICON}" alt=""></div>
      <div class="pl-drops">${drops}</div>
    </div>
    <div class="pl-inv">${inv}</div>
    <div class="pl-load"><b></b><span>Loading - please wait.</span></div>
    <div class="pl-sub">Checking requirements, quests, training methods and gathers. Long plans can take a few seconds.</div>
  </div>`;
  host.appendChild(ov);
  return ov;
}
function withPlanning(title, fn){
  const ov = planningOverlay();
  ov.querySelector('.pl-title').textContent = title;
  ov.classList.add('on');
  /* after the overlay is painted (two frames), or after 150 ms: a hidden tab paints no frames */
  let ran = false;
  const go = () => { if(ran) return; ran = true;
    try { fn(); } finally { ov.classList.remove('on'); if(typeof renderBaseGoals === 'function') renderBaseGoals(); } };
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(go, 0)));
  setTimeout(go, 150);
}
function planAndInsert(args){ withPlanning(`Planning ${args.label || 'your tasks'}`, () => planAndInsertNow(args)); }
function planAndInsertNow({targets = [], skills = [], acts = [], label, at = null, together = false}){
  const atEnd = at === null || at >= tasks.length;
  let pos = atEnd ? tasks.length : at;
  const start = atEnd ? sim.end : sim.states[pos];
  let newTasks, mins = 0;
  if(!settings.autofill){
    newTasks = targets.map(t => ({raw:t.raw || DB[t.key].raw, why:''}))
      .concat(skills.map(s => ({raw:`SKILL:${RAW_SKILL(s.skill)}:${s.level}`, why:''})))
      .concat(acts.map(a => ({raw:a.raw, why:''})));
  } else {
    const useOpener = atEnd && !tasks.length && openerOn();
    const build = planBuild({start, targets, skills, acts, together, useOpener});
    const P = bestPlan(build, VARIETY, history());
    newTasks = spread(P.out, start, recentSkills(pos));
    if(acts.some(a => a.early)) newTasks = startRepeatsEarly(newTasks, acts, start);
    if(P.skipped && P.skipped.size){ const names = [...P.skipped.keys()].map(k => DB[k].name); setTimeout(() => toast(`Pure: skipped ${names.length} quest${names.length === 1 ? '' : 's'} that give or need Defence XP: ${names.slice(0, 4).join(', ')}${names.length > 4 ? ' and more' : ''}`, 'warn'), 50); }
    mins = P.minutes;
    if(newTasks.length > 3) pushHistory(newTasks.map(t => t.raw));
  }
  /* Pure: nothing that trains Defence, gives or needs Defence XP, or fights on Defence goes in */
  let pureOut = 0;
  if(settings.defPure){ const n = newTasks.length; newTasks = newTasks.filter(t => !pureReason(t.raw, start)); pureOut = n - newTasks.length; }
  if(!newTasks.length){ toast(pureOut ? `${label}: not for pures (gives or needs Defence XP)` : `${label}: already complete at that point in the plan`, pureOut ? 'warn' : ''); return; }
  /* no second copies: a new task already in the list earlier is left out (one inserted above an existing
     copy replaces it, the earliest copy is kept) */
  const merged = tasks.slice();
  merged.splice(pos, 0, ...newTasks);
  const kept = dedupeList(merged), keptSet = new Set(kept);
  const dupOut = newTasks.filter(t => !keptSet.has(t)).length;
  newTasks = newTasks.filter(t => keptSet.has(t));
  if(!newTasks.length){ toast(`${label}: already in the list`); return; }
  pushUndo();
  tasks = kept;
  /* ironman gathers and coin tasks made again over the whole list: a plan put in the middle of a list
     otherwise kept its own gathers (a second Feather gather, runes gathered after the quest that used them)
     and its own coin quests (Ernest the Chicken twice) */
  if(settings.autofill && settings.mode === 'iron' && settings.acquire){
    const S0 = startState(), o = opts();
    tasks = dropRedundant(addAcquires(tasks, S0, o), S0, o);
  }
  { const ns = new Set(newTasks); pos = Math.max(0, tasks.findIndex(t => ns.has(t))); }
  /* every generated list is also shuffled a little (safe moves only), so the same build never comes out
     the same twice */
  if(settings.autofill && newTasks.length > 5) tasks = reorderRandomly(tasks, {from:pos, to:pos + newTasks.length, frac:0.3, ms:1500}).list;
  highlightIdx = pos;
  renderAll();
  const earlier = settings.autofill ? sim.rows.slice(0, pos).filter(r => r.issues.length).length : 0;
  toast((settings.autofill
    ? `${label}: added ${newTasks.length} task${newTasks.length === 1 ? '' : 's'} (about ${fmtTime(mins)})`
 : `${label}: added`) + (dupOut ? `; ${dupOut} already in the list` : '') + (pureOut ? `; ${pureOut} Defence task${pureOut === 1 ? '' : 's'} left out (Pure)` : '') + (earlier ? `. ${earlier} earlier task${earlier === 1 ? ' is' : 's are'} still blocked: use Fix here on ${earlier === 1 ? 'it' : 'them'} or Optimize` : ''),
    earlier ? 'warn' : '');
}

/* ---------------- Base levels and Max cape ----------------
   Under the Stats: every skill to 70, 80 or 90, or 99 (Max cape), from the end of the list. The skills train
   side by side (planBuild's together), after the quests whose XP saves the most training toward all of
   them; ironman Farming is left to the farm runs while everything else trains, and Herblore goes last so
   the runs bank herbs first. The repeating tasks (birdhouses, Kingdom, Hespori, Tears of Guthix...) are
   started first only when that makes the whole plan faster: their unlocks cost time that only a long plan
   earns back. Pures leave Defence at 1 (no Max cape). */
const BASE_GOALS = [{n:70, name:'Base 70s', icon:'Stats_icon'}, {n:80, name:'Base 80s', icon:'Stats_icon'},
  {n:90, name:'Base 90s', icon:'Stats_icon'}, {n:99, name:'Max cape', icon:'Max_cape', max:true}];
const baseSkillList = () => SKILLS.filter(s => !(settings.defPure && s === 'DEFENCE'));
function renderBaseGoals(){
  const end = sim.end, list = baseSkillList();
  $('#baseGoals').innerHTML = BASE_GOALS.map((g, i) => {
    const have = list.filter(s => lvl(end, s) >= g.n).length, done = have === list.length;
    const nope = g.max && settings.defPure;
    const sub = nope ? 'Not for pures' : done ? 'Done' : `${have}/${list.length} skills`;
    const tip = nope ? 'A Max cape needs 99 Defence' : g.max ? 'Everything: every skill to 99, every quest, diary and milestone, and every repeating task, from the end of the list.'
      : `Every skill to ${g.n}${settings.defPure ? ' (Defence stays 1)' : ''}, from the end of the list. `
      + 'The skills train side by side, with the quests that save the most training first; repeating tasks start early when that is faster.';
    return `<button type="button" class="bg-btn${g.max ? ' max' : ''}${done ? ' done' : ''}${nope ? ' nope' : ''}" data-base="${i}" title="${esc(tip)}">
      <img src="${spriteUrl(g.icon)}" alt="" onerror="this.style.visibility='hidden'"><span><b>${g.name}</b><small>${sub}</small></span></button>`;
  }).join('');
}
/* Max cape: everything the account can do, not just the 99s: every quest, diary and milestone not done yet
   (no partner quests with "partner" off, no imp-bead quests on ironmen, no deep Wilderness on hardcore),
   and every repeating task */
function maxCapeTargets(start){
  const ok = e => !start.done.has(e.key) && (settings.partner || !e.partner) && !(e.noIron && settings.mode === 'iron')
    && !(isHardcore() && e.wild === 'deep');
  const pick = type => Object.values(DB).filter(e => e.type === type && ok(e)).map(e => e.key);
  return {quests:pick('QUEST'), diaries:pick('DIARY'), miles:pick('MILESTONE')};
}
function planBase(g){
  if(g.max && settings.defPure){ toast('A Max cape needs 99 Defence: not for pures', 'warn'); return; }
  const start = sim.end, need = baseSkillList().filter(s => lvl(start, s) < g.n);
  const mx = g.max ? maxCapeTargets(start) : null;
  const all = mx ? mx.quests.concat(mx.diaries, mx.miles) : [];
  const reps = g.max ? repeatingActs() : [];
  if(!need.length && !all.length && !reps.length){ toast(`${g.name}: every skill is already ${g.n} at the end of the list${g.max ? ', with every quest, diary, milestone and repeating task' : ''}`); return; }
  const why = `Goal: ${g.name}${g.max ? ' (every skill to 99)' : ''}`;
  const skills = need.map(s => ({skill:s, level:g.n, why}));
  if(g.max){
    const targets = all.map(k => ({key:k, why:`Goal: ${g.name} (everything: ${DB[k].type === 'QUEST' ? 'every quest' : DB[k].type === 'DIARY' ? 'every diary' : 'every milestone'})`}));
    const label = `${g.name} (${mx.quests.length} quests, ${mx.diaries.length} diaries, ${mx.miles.length} milestones, ${reps.length} repeating)`;
    planAndInsert({targets, skills, acts:reps, label, together:settings.autofill});
    return;
  }
  if(!settings.autofill){ planAndInsert({skills, label:g.name}); return; }
  /* repeating tasks first, or not: one plan each way (same seed), the one that reaches every level
     with nothing unmet in less time wins */
  const acts = repeatingActs();
  let use = [];
  if(acts.length){
    const score = a => {
      const P = planBuild({start, skills, acts:a, together:true})(mulberry32(1));
      const S = simulate(P.out.map(t => ({raw:t.raw, why:t.why})), start, opts());
      const ok = need.every(s => lvl(S.end, s) >= g.n) && !S.rows.some(r => r.issues.length);
      return ok ? S.total : Infinity;
    };
    if(score(acts) < score([])) use = acts;
  }
  planAndInsert({skills, acts:use, label:g.name, together:true});
}

/* "All supported quests" also sets up every repeating task (farm runs, birdhouses, Hespori, Tears of Guthix,
   the Kingdom) that isn't already in the list, with its default setting. Compost runs first: herb and tree
   runs use the super compost */
const REP_WHY = 'Goal: every repeating task';
function repeatingActs(){
  const inList = new Set(tasks.map(t => parseRaw(t.raw).key));
  return Object.values(DB).filter(e => e.type === 'ACTIVITY' && e.group === 'Repeating' && !inList.has(e.key))
    .sort((a, b) => (b.key === 'REPEATING:COMPOST_RUNS') - (a.key === 'REPEATING:COMPOST_RUNS'))
    .map(e => ({key:e.key, raw:e.defaultParam ? `${e.key}:${e.defaultParam}` : e.key, why:REP_WHY, early:true}))
    .filter(a => !(settings.defPure && pureReason(a.raw, sim.end)));
}
/* RFD glove tiers: the chest's gloves unlock by how many subquests are done (Another Cook's Quest is the
   first). rfdSubquests(n) picks the quickest freeing subquests that bring the count to n at the end of the
   list: every combination is planned from there and the fewest minutes wins. Pures skip any that give or
   need Defence XP. */
const RFD_SUBS = ['RFD_COOK', 'RFD_DWARF', 'RFD_GOBLINS', 'RFD_PIRATE', 'RFD_EVIL_DAVE', 'RFD_OGRE', 'RFD_GUIDE', 'RFD_MONKEY', 'RFD_AMIK_VARZE'].map(k => 'QUEST:' + k);
function rfdSubquests(n){
  const S = sim.end, have = RFD_SUBS.filter(k => S.done.has(k)).length;
  const cook = S.done.has(RFD_SUBS[0]) ? [] : [RFD_SUBS[0]];
  const need = n - have - cook.length;
  if(need + cook.length <= 0) return {done:true};
  const pool = RFD_SUBS.slice(1).filter(k => !S.done.has(k) && !(settings.defPure && pureBlocked(k, S)));
  if(pool.length < need) return {short:true};
  const combos = [], pick = (i, cur) => { if(cur.length === need){ combos.push(cur.slice()); return; }
    for(let j = i; j < pool.length; j++){ cur.push(pool[j]); pick(j + 1, cur); cur.pop(); } };
  pick(0, []);
  const cost = c => { const P = createPlanner(S, opts({rng:() => 0.5})); P.achieve(cook.concat(c).map(k => ({key:k, why:''}))); return P.minutes; };
  const best = combos.map(c => [cost(c), c]).sort((a, b) => a[0] - b[0])[0][1];
  const mode = settings.mode === 'main' ? 'main' : 'iron';
  return {keys:cook.concat(best.sort((a, b) => guideIdx(a, mode) - guideIdx(b, mode)))};
}
function onLibClick(id){
  if(id === 'starter:custom'){ planAndInsert(Object.assign(starterGoals(), {label:'Ironman starter (Custom)'})); return; }
  if(id.startsWith('preset:')){
    const p = id === 'preset:rfd' ? PRESETS[0] : PRESETS[+id.split(':')[1]];
    if(p.rfdPick){
      const r = rfdSubquests(p.rfdPick);
      if(r.done){ toast(`${p.name}: already unlocked (${p.rfdPick} RFD subquests done at the end of the list)`); return; }
      if(r.short){ toast(`${p.name}: not enough RFD subquests left that a pure can do`, 'warn'); return; }
      planAndInsert({targets:r.keys.map(k => ({key:k, why:`Goal: ${p.name} (${p.rfdPick} RFD subquests)`})), label:`${p.name} (${r.keys.map(k => DB[k].name.replace(/^RFD: (Freeing )?/, '')).join(', ')})`});
      return;
    }
    const targets = (p.all ? allQuestKeys() : (p.targets || [])).map(k => ({key:k, why:`Goal: ${p.name}`}));
    const skills = (p.skills || []).map(([s, l]) => ({skill:s, level:l, why:`Goal: ${p.name}`}));
    const acts = (p.all ? repeatingActs() : p.extra ? p.extra.split('|').map(raw => ({key:parseRaw(raw).key, raw, why:`Goal: ${p.name}`})) : []);
    /* Autofill off: every quest not already done goes in as single tasks, in the guide's order with each
       quest's prerequisites always ahead of it (requirements are still up to the user) */
    if(!settings.autofill && p.all){
      const mode = settings.mode === 'main' ? 'main' : 'iron';
      const todo = targets.filter(t => !sim.end.done.has(t.key))
        .filter(t => !(settings.defPure && pureReason(DB[t.key].raw, sim.end)))
        .sort((x, y) => guideIdx(x.key, mode) - guideIdx(y.key, mode) || DB[x.key].name.localeCompare(DB[y.key].name));
      const want = new Set(todo.map(t => t.key)), placed = new Set(), out = [];
      const put = t => { if(placed.has(t.key)) return; placed.add(t.key);
        DB[t.key].pre.forEach(k => { if(want.has(k)) put(todo.find(x => x.key === k)); }); out.push(t); };
      todo.forEach(put);
      /* each repeating task goes right after the last of its prerequisites in the new list (its quests, and
         compost runs for herb and tree runs), or at the top when it needs nothing from the list */
      const rows = out.map(t => ({key:t.key, raw:DB[t.key].raw}));
      acts.forEach(a => {
        const e = DB[a.key], need = new Set(e.pre.concat(e.ipre || []));
        let at = 0;
        rows.forEach((r, i) => { if(need.has(r.key)) at = i + 1; });
        rows.splice(at, 0, {key:a.key, raw:a.raw});
      });
      if(!rows.length){ toast(`${p.name}: every quest and repeating task is already in the list`); return; }
      planAndInsert({targets:rows, label:`${p.name} (${out.length} quests, ${acts.length} repeating)`});
      return;
    }
    if(settings.defPure && targets.length && !p.all){
      const blocked = targets.map(t => [t.key, pureBlocked(t.key, sim.end)]).filter(([, b]) => b);
      if(blocked.length === targets.length){
        const [k, b] = blocked[0];
        toast(b === k ? `${p.name}: ${DB[k].name} gives Defence XP, not possible on a pure`
          : `${p.name}: needs ${DB[b].name}, which gives Defence XP, not possible on a pure`, 'warn');
        return;
      }
    }
    if(settings.defPure && !settings.autofill){
      const ok = t => !pureReason(t.raw || DB[t.key].raw, sim.end);
      planAndInsert({targets:targets.filter(ok), skills:skills.filter(s => s.skill !== 'DEFENCE'), acts:acts.filter(ok), label:p.name});
      return;
    }
    planAndInsert({targets, skills, acts, label:p.name});
    return;
  }
  if(id.startsWith('skill:')){
    const s = id.split(':')[1];
    if(s === 'DEFENCE' && settings.defPure){ toast('Defence stays at 1 on a pure: not added', 'warn'); return; }
    openParam({title:`Train ${SKILL_LABEL(s)}`, desc: settings.autofill
      ? 'Training is split at gear and method milestones and capped at the max task length. Quest unlocks are added when they save time.'
      : 'Adds a single SKILL task.', kind:'level', value:Math.min(99, lvl(sim.end, s) + 10),
      onOk: v => {
        if(s === 'HITPOINTS' && !settings.autofill){ toast('Hitpoints has no backend task; turn Autofill on to train it through combat'); return; }
        planAndInsert({skills:[{skill:s, level:+v, why:`Goal: ${v} ${SKILL_LABEL(s)}`}], label:`${SKILL_LABEL(s)} ${v}`});
      }});
    return;
  }
  const e = DB[id];
  if(!e) return;
  if(e.type === 'ACTIVITY'){
    /* the fixed (High Ban Risk) starter is one backend task: it goes in as is, never autofilled, at the top
       of the list (it runs on a fresh account, before anything else) */
    if(e.key === 'IRON_STARTER_PART1'){
      if(tasks.some(t => parseRaw(t.raw).kind === 'STARTER')){ toast('The ironman starter is already in the list'); return; }
      pushUndo(); tasks.unshift({raw:'IRON_STARTER_PART1', why:''}); highlightIdx = 0; renderAll();
      toast(`${e.name}: added as one task at the top of the list`); return; }
    if(!e.param){ planAndInsert({acts:[{key:e.key, raw:e.key, why:`Goal: ${e.name}`}], label:e.name}); return; }
    openParam({title:e.name, desc:e.note || '', kind:e.param, value:e.defaultParam, options:e.options,
      onOk: v => {
        const raw = `${e.key}:${v}`;
        planAndInsert({acts:[{key:e.key, raw, why:`Goal: ${e.name} ${v}`}], label:e.name});
      }});
    return;
  }
  if(sim.end.done.has(e.key)){ toast(`${e.name} is already in the plan`); return; }
  if(e.noIron && settings.mode === 'iron'){ toast(`${e.name} is not possible on an ironman: imp beads only drop from imps`, 'warn'); return; }
  if(settings.defPure){ const why = pureReason(e.raw || e.key, sim.end); if(why){ pureToast(e.name, why); return; } }
  planAndInsert({targets:[{key:e.key, why:`Goal: ${e.name}`}], label:e.name});
}

/* Plan whatever a blocked task is missing, directly above it, from the account state at that position */
function fixRow(i){
  const t = tasks[i], p = sim.rows[i].p, S = sim.states[i];
  let replace = false;
  const P = createPlanner(S, opts({variety:0}));
  if(p.entry && (p.kind === 'QUEST' || p.kind === 'DIARY' || p.kind === 'MILESTONE')){
    P.achieve([{key:p.key, raw:t.raw, why:t.why}]);
    for(let k = P.out.length - 1; k >= 0; k--) if(P.out[k].raw === t.raw){ P.out.splice(k, 1); break; }
  } else if(p.kind === 'ACTIVITY'){
    P.S.done.delete(p.key); P.addActivity(p.key, t.raw, t.why); replace = true;
  } else if(p.skill && p.level){
    P.addSkill(p.skill, p.level, t.why || `Goal: ${p.level} ${SKILL_LABEL(p.skill)}`); replace = true;
  } else return;
  if(!P.out.length){ toast('Nothing could be planned for this task'); return; }
  P.out = spread(P.out, S, recentSkills(i));
  pushUndo();
  const wasRedundant = new Set(tasks.filter((x, k) => sim.rows[k].redundant));
  if(replace) tasks.splice(i, 1, ...P.out); else tasks.splice(i, 0, ...P.out);
  /* Later tasks that the fix made redundant (repeated quests, training already reached) are removed */
  const end = i + P.out.length;
  const fresh = simulate(tasks, startState(), opts());
  tasks = tasks.filter((x, k) => {
    if(k < end || wasRedundant.has(x)) return true;
    const r = fresh.rows[k];
    if(!r.redundant) return true;
    return !(r.p.kind === 'QUEST' || r.p.kind === 'DIARY' || r.p.kind === 'MILESTONE' || r.p.kind === 'SKILL');
  });
  tasks = dedupeList(tasks);
  highlightIdx = i;
  renderAll();
  const left = sim.rows[i + P.out.length - (replace ? 1 : 0)];
  toast(`Planned ${P.out.length} task${P.out.length === 1 ? '' : 's'} above #${i + 1}${left && left.issues.length ? '; some requirements still need attention' : ''}`);
}

/* Quests whose XP (including lamps) toward the goal skills saves at least half the time they,
   their prerequisites and any extra training they need cost. Greedy: best value first, then
   re-evaluated with that XP credited, so overlapping rewards are not double counted. */
function pickXpQuests(P, goalMap, o){
  if(o.defPure){ goalMap = Object.assign({}, goalMap); delete goalMap.DEFENCE; }
  const T = cloneState(P.S);
  const picks = [];
  const chosen = new Set();
  const goalOf = s => Math.max(goalMap[s] || 0, lvl(T, s));
  for(let round = 0; round < 60; round++){
    let best = null;
    for(const e of Object.values(DB)){
      if(e.type !== 'QUEST' || T.done.has(e.key) || chosen.has(e.key) || P.excluded(e.key, true)) continue;
      let saved = 0, lampSkill = null;
      const gains = [];
      /* XP in a skill the quest itself needs at the goal level or more is no help reaching it
         (Sleeping Giants needs 15 Smithing: no use toward a 15 Smithing goal) */
      const reqs = mergedReqs(e, o);
      const useless = s => reqs[s] && !reqs[s].rec && reqs[s].v >= (goalMap[s] || 0);
      for(const [s, x] of Object.entries(e.xp)){
        if(useless(s)) continue;
        const need = Math.max(0, xpFor(goalMap[s] || 0) - T.xp[s]);
        if(!need) continue;
        const use = Math.min(x, need);
        saved += xpMinutes(T, s, use, o);
        gains.push(`+${Math.round(use).toLocaleString()} ${SKILL_LABEL(s)}`);
      }
      if(e.lamps && e.lamps.length){
        let bl = null;
        for(const s of Object.keys(goalMap)){
          if(useless(s)) continue;
          const lx = lampGainFor(e, s, T, o);
          if(!lx) continue;
          const use = Math.min(lx, Math.max(0, xpFor(goalMap[s]) - T.xp[s] - (e.xp[s] || 0)));
          if(use <= 0) continue;
          const sv = xpMinutes(T, s, use, o);
          if(!bl || sv > bl.sv) bl = {s, sv, use};
        }
        if(bl){ saved += bl.sv; lampSkill = bl.s; gains.push(`+${Math.round(bl.use).toLocaleString()} ${SKILL_LABEL(bl.s)} from lamps`); }
      }
      if(!saved) continue;
      const c = P.closure(e.key, '', new Map());
      let cost = 0, ok = true;
      const needMax = {};
      for(const k of c.keys()){
        if(P.excluded(k, true)){ ok = false; break; }
        if(T.done.has(k) || chosen.has(k)) continue;
        cost += entryMinutes(DB[k], o);
        for(const [s, {v}] of Object.entries(mergedReqs(DB[k], o))) if(SKILLS.includes(s)) needMax[s] = Math.max(needMax[s] || 0, v);
      }
      if(!ok) continue;
      /* training beyond what the goals already require counts against the quest */
      for(const [s, v] of Object.entries(needMax)){
        const g = goalOf(s);
        if(v > g){
          /* the closure's own quests give XP first (Druidic Ritual for Herblore and so on) */
          const C = cloneState(T); for(const k of c.keys()) if(!C.done.has(k)) applyTask(C, parseRaw(DB[k].raw));
          const t = reqTrainMinutes(C, s, v, o) - (g > lvl(C, s) ? reqTrainMinutes(C, s, g, o) : 0);
          if(!isFinite(t)){ ok = false; break; }
          cost += Math.max(0, t) * REQ_TRAIN_WEIGHT;
        }
      }
      if(!ok || saved < cost * (o.questFactor === undefined ? 0.5 : o.questFactor)) continue;
      const ratio = saved / Math.max(1, cost);
      if(!best || ratio > best.ratio) best = {e, c, ratio, lampSkill, why:`Quest XP toward your goals: ${gains.join(', ')}`};
    }
    if(!best) break;
    chosen.add(best.e.key);
    picks.push({key:best.e.key, why:best.why, raw: best.lampSkill ? lampRaw(best.e, best.lampSkill) : undefined});
    for(const k of best.c.keys()){
      if(T.done.has(k)) continue;
      T.done.add(k); chosen.add(k);
      for(const [s, x] of Object.entries(DB[k].xp)) T.xp[s] += x;
    }
    if(best.lampSkill) T.xp[best.lampSkill] += lampGain(best.e, best.lampSkill, T);
  }
  return picks;
}

/* Generate from the skill goals */

/* ---------------- Optimize ---------------- */
/* Optimize rebuilds the list from what you added; everything the planner added (prerequisites, quest XP,
   routes, coin quests, farm runs, gathers, training for requirements) is planned again with the current
   settings, so switching a setting on or off and pressing Optimize applies it. Your tasks: no reason
   (imported or typed) or a goal reason ("Goal: ...", "Your goal: ..."). */
const userTask = t => { const w = (t.why || '').trim(); return !w || w.startsWith('Goal') || w.startsWith('Your goal') || w === 'From your list'; };
function buildOptimized(){
  const start = startState();
  const items = tasks.map(t => ({t, p:parseRaw(t.raw)}));
  const hasStarter = items.some(i => i.p.kind === 'STARTER');
  const goals = [], skillGoals = [], anchors = [];
  const seen = new Set();
  let last = null;
  items.forEach(({t, p}, i) => {
    /* a lamp picked with the lamp button stays: its quest is kept as your task, with its skill */
    const picked = (t.why || '').includes(LAMP_PICK);
    if(p.kind === 'STARTER' || t.hc || (!userTask(t) && !picked)) return;
    /* with Acquire on, ironman gathers are rebuilt from the list: imported ones (no reason) go too */
    if(p.key === 'ACQUIRE' && settings.acquire && settings.mode === 'iron' && !(t.why || '').startsWith('Goal')) return;
    if(p.entry && (p.kind === 'QUEST' || p.kind === 'DIARY' || p.kind === 'MILESTONE')){
      /* lamp skills follow the lamp rules again, except one picked with the lamp button */
      const raw = p.lampSkill && !(t.why || '').includes(LAMP_PICK) ? p.entry.raw : t.raw;
      if(!seen.has(p.key)){ seen.add(p.key); goals.push({key:p.key, raw, why: picked ? t.why : (t.why || 'From your list').split(' | ')[0]}); }
      last = p.key; return;
    }
    /* ironman farm runs (compost, herb, tree) are set up by the planner itself, after Bone Voyage and
       Wintertodt: your own copies are not re-anchored */
    if(settings.mode === 'iron' && settings.farmRuns && /^REPEATING:(COMPOST_RUNS|HERB_RUNS|TREE_RUNS)/.test(p.key || '')) return;
    /* ironmen: Thieving above 50 (stealing valuables) in an imported list is the planner's own coin and
       shard stealing from an earlier list; it is planned again (spread out), not kept as a goal */
    if(settings.mode === 'iron' && p.kind === 'SKILL' && p.skill === 'THIEVING' && p.level > 50 && !(t.why || '').trim()) return;
    if((p.kind === 'SKILL' || p.kind === 'ACTIVITY') && p.skill && p.level){ skillGoals.push({skill:p.skill, level:p.level, methodId:p.methodId, i}); return; }
    anchors.push({raw:t.raw, why:t.why || '', after:last});
  });
  const maxPer = {}, goalMap = {};
  skillGoals.forEach(g => {
    const k = g.skill + '|' + (g.methodId || '');
    if(!maxPer[k] || g.level > maxPer[k].level) maxPer[k] = g;
    goalMap[g.skill] = Math.max(goalMap[g.skill] || 0, g.level);
  });
  /* Quests may only need levels the current list reaches anyway */
  const cap = {};
  SKILLS.forEach(sk => cap[sk] = Math.max(goalMap[sk] || 0, lvl(sim.end, sk), lvl(start, sk)));
  const o = opts({variety:0, capLevels:cap, capCombat:combatLevel(newState(cap))});
  const make = route => {
    const flushed = new Set();
    const flush = (P, key) => anchors.forEach((a, ai) => { if(!flushed.has(ai) && a.after === key){ flushed.add(ai); P.out.push({raw:a.raw, why:a.why}); applyTask(P.S, parseRaw(a.raw)); } });
    const P = createPlanner(start, Object.assign({}, o, {onEmit:(p, P2) => { if(p.key) flush(P2, p.key); }}));
    if(openerOn()) emitOpener(P, hasStarter, route);
    if(hasStarter) P.emit('IRON_STARTER_PART1', tasks.find(t => parseRaw(t.raw).kind === 'STARTER').why || 'Ironman starter route');
    if(route) P.combatRoute();
    flush(P, null);
    const xpQuests = settings.includeQuests && Object.keys(goalMap).length
      ? pickXpQuests(P, goalMap, o).filter(x => !goals.some(g => g.key === x.key)) : [];
    P.achieve(goals.concat(xpQuests));
    const jobs = Object.values(maxPer).sort((a, b) => a.i - b.i).filter(g => lvl(P.S, g.skill) < g.level)
      .map(g => g.skill === 'HITPOINTS' ? {special:'hp', target:g.level, why:`Your goal: ${g.level} Hitpoints`}
        : {skill:g.skill, target:g.level, why:`Your goal: ${g.level} ${SKILL_LABEL(g.skill)}`, forced:g.methodId || undefined, bgOk:true});
    P.trainMany(jobs);
    anchors.forEach((a, ai) => { if(!flushed.has(ai)) P.out.push({raw:a.raw, why:a.why}); });
    return P;
  };
  /* the combat route follows its setting (and is only kept when the plan needs combat or it is no slower) */
  const P = withCombatRoute(make, o);
  return spread(P.out, start, []);
}
function lisIndices(seq){
  const n = seq.length, tails = [], prev = new Array(n), tailIdx = [];
  for(let i = 0; i < n; i++){
    let lo = 0, hi = tails.length;
    while(lo < hi){ const mid = (lo + hi) >> 1; if(tails[mid] < seq[i]) lo = mid + 1; else hi = mid; }
    tails[lo] = seq[i]; tailIdx[lo] = i; prev[i] = lo ? tailIdx[lo - 1] : -1;
  }
  const keep = new Set();
  let k = tailIdx[tails.length - 1];
  while(k !== undefined && k >= 0){ keep.add(k); k = prev[k]; }
  return keep;
}
let pendingOptimized = null;
function openOptimize(){
  if(!tasks.length){ toast('Add some tasks first'); return; }
  withPlanning('Optimizing your task list', openOptimizeNow);
}
function openOptimizeNow(){
  const before = sim;
  const newTasks = buildOptimized();
  const after = simulate(newTasks, startState(), opts());
  const norm = r => r.trim().toUpperCase();
  const pos = new Map();
  tasks.forEach((t, i) => { const k = norm(t.raw); if(!pos.has(k)) pos.set(k, []); pos.get(k).push(i); });
  const used = new Array(tasks.length).fill(false);
  const matchNew = newTasks.map(t => { const qd = pos.get(norm(t.raw)); if(qd && qd.length){ const i = qd.shift(); used[i] = true; return i; } return -1; });
  const added = [], removed = [], moved = [];
  newTasks.forEach((t, j) => { if(matchNew[j] < 0) added.push({j, t, p:after.rows[j].p}); });
  tasks.forEach((t, i) => {
    if(used[i]) return;
    const r = before.rows[i];
    let why = 'Not needed for your goals';
    if(r.dup) why = 'Duplicate of an earlier task';
    else if(r.redundant) why = r.redundant;
    else if(settings.defPure && (r.p.skill === 'DEFENCE' || (r.p.entry && pureBlocked(r.p.key)))) why = 'Gives Defence XP (pure)';
    else if(r.p.kind === 'SKILL' || (r.p.kind === 'ACTIVITY' && r.p.skill)) why = 'Replaced by goal-based training or quest XP';
    removed.push({i, t, p:r.p, why});
  });
  const common = []; newTasks.forEach((t, j) => { if(matchNew[j] >= 0) common.push({j, i:matchNew[j]}); });
  const keep = lisIndices(common.map(c => c.i));
  common.forEach((c, ci) => { if(!keep.has(ci)) moved.push({from:c.i, to:c.j, t:newTasks[c.j], p:after.rows[c.j].p}); });
  pendingOptimized = newTasks;

  const metric = (label, a, b, fmt, lowerBetter = true, oldPartial = false) => {
    const fa = fmt(a) + (oldPartial ? '+' : ''), fb = fmt(b);
    if(oldPartial && b > a) lowerBetter = null;
    const better = lowerBetter === null ? false : lowerBetter ? b < a : b > a;
    const worse = lowerBetter === null ? false : lowerBetter ? b > a : b < a;
    return `<div class="metric"><div class="m-label">${label}</div><div class="m-vals"><span class="m-old">${fa}</span><span class="m-arrow">${ICON.down}</span><span class="m-new ${better ? 'good' : worse ? 'bad' : ''}">${fb}</span></div></div>`;
  };
  const id = x => String(x);
  const rowHtml = (tag, cls, name, why, pos) => `<div class="chg"><span class="chg-tag ${cls}">${tag}</span><span class="chg-name">${name}</span>${pos ? `<span class="chg-pos">${pos}</span>` : ''}<span class="chg-why">${esc(why)}</span></div>`;
  const nameOf = (p) => esc(titleText(p));
  const groupHtml = (title, cls, list, render) => list.length ? `<details class="chg-group" open><summary><span class="dot ${cls}"></span>${title}<span class="cnt">${list.length}</span></summary><div class="chg-list">${list.map(render).join('')}</div></details>` : '';
  const quests = list => list.filter(x => x.p.kind !== 'SKILL' && !(x.p.kind === 'ACTIVITY' && x.p.skill));
  const skillsL = list => list.filter(x => x.p.kind === 'SKILL' || (x.p.kind === 'ACTIVITY' && x.p.skill));
  const nothing = !added.length && !removed.length && !moved.length;
  const body = nothing ? `<div class="opt-empty">Your list already follows the optimal order. No changes suggested.</div>` : `
    <div class="metrics">
      ${metric('Tasks', before.rows.length, after.rows.length, id, null)}
      ${metric('Estimated time', before.total, after.total, fmtTime, true, before.untimed > 0)}
      ${metric('Training time', before.training, after.training, fmtTime, true, before.untimed > 0)}
      ${metric('Unmet requirements', before.issues, after.issues, id)}
    </div>
    ${before.untimed ? `<div class="desc">The current list has ${before.untimed} task${before.untimed > 1 ? 's' : ''} the bot cannot train with its current unlocks, so its time estimate is incomplete.</div>` : ''}
    <div class="opt-groups">
      ${groupHtml('Added quests and tasks', 'add', quests(added), x => rowHtml('ADD', 'add', nameOf(x.p), x.t.why || 'Prerequisite', '#' + (x.j + 1)))}
      ${groupHtml('Added training', 'add', skillsL(added), x => rowHtml('ADD', 'add', nameOf(x.p), (x.t.why || '').split(' | ')[0], '#' + (x.j + 1)))}
      ${groupHtml('Reordered', 'move', moved, x => rowHtml('MOVE', 'move', nameOf(x.p), x.t.why ? x.t.why.split(' | ')[0] : 'Optimal quest order', `#${x.from + 1} to #${x.to + 1}`))}
      ${groupHtml('Removed', 'rem', removed, x => rowHtml('DROP', 'rem', nameOf(x.p), x.why, '#' + (x.i + 1)))}
    </div>
    <details class="chg-group preview"><summary><span class="dot"></span>Resulting list<span class="cnt">${newTasks.length}</span></summary>
      <ol class="preview-list">${newTasks.map((t, j) => `<li class="${matchNew[j] < 0 ? 'p-add' : moved.some(m => m.to === j) ? 'p-move' : ''}"><span class="p-raw">${esc(t.raw)}</span></li>`).join('')}</ol>
    </details>`;
  /* a red card on every Optimize: an optimized list can raise the ban risk; reordering it by hand makes a unique list */
  $('#optBody').innerHTML = `<div class="opt-ban">${ICON.warn || ''}<span><b>Warning:</b> optimizing your task list may increase the chance of a ban. Results may vary. For antiban, changing your task list yourself is better (moving tasks around, changing the levels): that makes a truly unique list.</span></div>` + body;
  $('#optSub').textContent = `Based on the OSRS Wiki optimal quest guide${settings.mode === 'iron' ? ' (Ironman)' : ''}, training split at goals and capped at ${fmtTime(settings.capMin)} per task.`;
  $('#optQuests').checked = settings.includeQuests;
  $('#optApply').style.display = nothing ? 'none' : '';
  openModal('#optModal');
}
function applyOptimize(){
  if(!pendingOptimized) return;
  pushUndo();
  tasks = pendingOptimized;
  pendingOptimized = null;
  closeModal('#optModal');
  renderAll();
  toast('Optimized list applied. Undo (Ctrl+Z) puts the old list back.');
}

/* ---------------- Modals ---------------- */
function openModal(sel){ $(sel).classList.remove('modal-hidden'); }
function closeModal(sel){ $(sel).classList.add('modal-hidden'); }
let paramCb = null;
function openParam({title, desc, kind, value, options, onOk}){
  $('#paramTitle').textContent = title;
  $('#paramDesc').textContent = desc || '';
  const wrap = $('#paramField');
  if(kind === 'level' || kind === 'number'){
    const extra = options ? `<select id="paramOpt" class="modal-input"><option value="">Use level</option>${options.map(x => `<option>${x}</option>`).join('')}</select>` : '';
    wrap.innerHTML = `<label class="modal-label">${kind === 'level' ? 'Target level' : 'Target'}</label><input id="paramInput" class="modal-input" type="number" min="1" max="${kind === 'level' ? 99 : 99999}" value="${esc(value)}">${extra}`;
  } else if(kind === 'option'){
    wrap.innerHTML = `<label class="modal-label">Option</label><select id="paramInput" class="modal-input">${options.map(x => `<option ${x === value ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
  } else {
    wrap.innerHTML = `<label class="modal-label">Value</label><input id="paramInput" class="modal-input" type="text" value="${esc(value)}">`;
  }
  paramCb = () => {
    const opt = $('#paramOpt') && $('#paramOpt').value;
    let v = opt || $('#paramInput').value.trim();
    if(!v) return;
    if(kind === 'level' && !opt){ v = Math.max(1, Math.min(99, parseInt(v, 10) || 1)); }
    closeModal('#paramModal');
    onOk(v);
  };
  openModal('#paramModal');
  setTimeout(() => { const i = $('#paramInput'); i.focus(); if(i.select) i.select(); }, 20);
}

let editIdx = -1;
function reqPreview(raw, S){
  const p = parseRaw(raw);
  if(p.entry && p.kind !== 'STARTER'){
    const chips = reqChips(p.entry, S);
    const pres = p.entry.pre.map(k => `<span class="chip ${S.done.has(k) ? 'ok' : 'bad'}">${esc(DB[k].name)}</span>`).join('');
    return (chips + pres) || 'No requirements.';
  }
  if(p.kind === 'SKILL' && p.skill && p.level){
    const m = trainMinutes(S, p.skill, p.level, opts());
    return `Currently ${lvl(S, p.skill)} ${SKILL_LABEL(p.skill)}. Estimated ${fmtTime(m)} to reach ${p.level}.`;
  }
  return 'No requirements known for this task.';
}
function openEdit(i){
  editIdx = i;
  $('#editInput').value = tasks[i].raw;
  $('#editWhy').value = tasks[i].why || '';
  $('#editReqs').innerHTML = reqPreview(tasks[i].raw, sim.states[i]);
  openModal('#editModal');
  setTimeout(() => { $('#editInput').focus(); $('#editInput').select(); }, 20);
}
function saveEdit(){
  const v = $('#editInput').value.trim();
  if(!v || editIdx < 0) return;
  const bad = settings.defPure && pureReason(v, sim.states[editIdx] || sim.end);
  if(bad){ pureToast(titleText(parseRaw(v)), bad); return; }
  pushUndo();
  tasks[editIdx] = {raw:v, why:$('#editWhy').value.trim(), uid:tasks[editIdx].uid};
  highlightIdx = editIdx;
  closeModal('#editModal');
  renderAll();
}
let insertAt = 0;
function openInsert(i, dir){
  insertAt = dir === 'above' ? i : i + 1;
  $('#insertTitle').textContent = `Insert task ${dir === 'above' ? 'above' : 'below'} #${i + 1}`;
  $('#insertInput').value = '';
  $('#insertNote').textContent = settings.autofill ? 'Autofill is on: missing prerequisites and training are inserted with it.' : 'Autofill is off: only this task is inserted.';
  $('#insertReqs').innerHTML = 'Type a task to see its requirements.';
  openModal('#insertModal');
  setTimeout(() => $('#insertInput').focus(), 20);
}
function confirmInsert(){
  const raw = $('#insertInput').value.trim();
  if(!raw) return;
  const p = parseRaw(raw);
  const bad = settings.defPure && pureReason(raw, sim.states[insertAt] || sim.end);
  if(bad){ pureToast(titleText(p), bad); return; }
  closeModal('#insertModal');
  if(settings.autofill){
    if(p.entry && (p.kind === 'QUEST' || p.kind === 'DIARY' || p.kind === 'MILESTONE')){ planAndInsert({targets:[{key:p.key, raw, why:''}], label:p.entry.name, at:insertAt}); return; }
    if(p.kind === 'SKILL' && p.skill && p.level){ planAndInsert({skills:[{skill:p.skill, level:p.level, why:`Goal: ${p.level} ${SKILL_LABEL(p.skill)}`}], label:titleText(p), at:insertAt}); return; }
    if(p.kind === 'ACTIVITY'){ planAndInsert({acts:[{key:p.key, raw, why:''}], label:p.entry.name, at:insertAt}); return; }
  }
  /* no second copy: one already earlier in the list stays; one later is replaced by this earlier one */
  const k = taskSig(raw), at = k === null ? -1 : tasks.findIndex(t => taskSig(t.raw) === k);
  if(at >= 0 && at < insertAt){ toast(`${titleText(p)} is already in the list (task ${at + 1})`); return; }
  pushUndo();
  tasks.splice(insertAt, 0, {raw, why:''});
  tasks = dedupeList(tasks);
  highlightIdx = insertAt;
  renderAll();
}

/* Import / export */
function parseLines(text){
  return text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#') && !l.startsWith('//'))
    .map(l => l.replace(/^[-*]\s+/, '').replace(/^:\w+:\s*/, '').replace(/\s+-\s+(QUEST|DIARY|SKILL)/, ' $1').trim())
    .map(l => { const a = l.match(/(ACQUIRE:.+)$/i); if(a) return fixAcquireRaw(a[1].trim());   /* item names have spaces */
      const m = l.match(/((?:QUEST|DIARY|SKILL|MINIGAME|REPEATING|MILESTONE|HUNTER_FARM|SLAYER_FARM):[^\s]+)/i); return m ? m[1] : l; });
}
function doImport(mode){
  const lines = parseLines($('#importText').value);
  if(!lines.length){ toast('Paste a task list first'); return; }
  pushUndo();
  let list = lines.map(raw => ({raw, why:''}));
  let left = 0;
  if(settings.defPure){
    /* a pure list takes no Defence tasks */
    const S0 = mode === 'replace' ? startState() : sim.end, n = list.length;
    list = list.filter(t => !pureReason(t.raw, S0));
    left = n - list.length;
  }
  /* duplicates are removed, the earliest copy kept (appended tasks already in the list are left out) */
  const all = mode === 'replace' ? list : tasks.concat(list), deduped = dedupeList(all), dups = all.length - deduped.length;
  const loaded = list.filter(t => deduped.includes(t)).length;
  tasks = deduped;
  if(mode === 'replace') resetViews();
  closeModal('#importModal');
  renderAll();
  toast(`Loaded ${loaded} task${loaded === 1 ? '' : 's'}${dups ? `; ${dups} duplicate${dups === 1 ? '' : 's'} removed (the earliest copy kept)` : ''}${left ? `; ${left} left out (they give or need Defence XP, and Pure is on)` : ''}`, left ? 'warn' : '');
}
function openExport(){
  $('#exportText').value = tasks.map(t => t.raw).join('\n');
  openModal('#exportModal');
}

/* Context menu */
let ctxIdx = -1;
function openCtx(e, i){
  ctxIdx = i;
  const m = $('#ctxMenu');
  m.style.display = 'block';
  const w = 210, h = 170;
  let x = e.clientX, y = e.clientY;
  if(x + w > innerWidth) x = innerWidth - w - 8;
  if(y + h > innerHeight) y = innerHeight - h - 8;
  m.style.left = x + 'px'; m.style.top = y + 'px';
}
function closeCtx(){ $('#ctxMenu').style.display = 'none'; }

/* Tooltip */
function showTip(html, x, y){
  const t = $('#tip');
  t.innerHTML = html; t.style.display = 'block';
  const r = t.getBoundingClientRect();
  t.style.left = Math.min(x + 14, innerWidth - r.width - 8) + 'px';
  t.style.top = Math.min(y + 14, innerHeight - r.height - 8) + 'px';
}
function hideTip(){ $('#tip').style.display = 'none'; }

/* ---------------- Events ---------------- */
function moveTask(from, to){
  to = Math.max(0, Math.min(tasks.length - 1, to));
  if(from === to){ renderAll(); return; }
  pushUndo();
  const [t] = tasks.splice(from, 1);
  tasks.splice(to, 0, t);
  highlightIdx = to;
  renderAll();
}

function bind(){
  const board = $('#board');
  board.addEventListener('click', e => {
    const card = e.target.closest('.card'); if(!card) return;
    const i = +card.dataset.i;
    if(e.target.closest('.delete-btn')){ pushUndo(); tasks.splice(i, 1); renderAll(); return; }
    if(e.target.closest('.fix-btn')){ fixRow(i); return; }
    if(e.target.closest('.slay-line')){ $('#settingsBtn').click(); setTimeout(() => { const el = $('#slayLims'); if(el) el.scrollIntoView({block:'center'}); }, 30); return; }
    if(e.target.closest('.lamp-btn')){ openLamp(i); return; }
    if(e.target.closest('.order-box, .drag-handle')) return;
    openEdit(i);
  });
  board.addEventListener('change', e => {
    if(!e.target.classList.contains('order-box')) return;
    const i = +e.target.closest('.card').dataset.i;
    const v = parseInt(e.target.value, 10);
    if(isNaN(v)) { renderAll(); return; }
    moveTask(i, v - 1);
  });
  board.addEventListener('keydown', e => { if(e.target.classList.contains('order-box') && e.key === 'Enter') e.target.blur(); });
  board.addEventListener('mousedown', e => {
    const card = e.target.closest('.card'); if(!card) return;
    card.draggable = !e.target.closest('input, button');
  });
  board.addEventListener('contextmenu', e => {
    const card = e.target.closest('.card'); if(!card) return;
    e.preventDefault(); openCtx(e, +card.dataset.i);
  });
  /* Drag to reorder. Long lists (500+ tasks) stay smooth: the drop marker only changes when it moves to
     another card or side, and the list scrolls itself (#boardScroll, the element that scrolls) while the
     pointer is near its top or bottom edge, faster the closer it gets. */
  let dragFrom = null, dropT = null, marked = null, dragY = 0, scrollRaf = 0;
  const scroller = $('#boardScroll');
  const clearDrop = () => { if(marked){ marked.classList.remove('drop-before', 'drop-after'); marked = null; } };
  const autoScroll = () => {
    scrollRaf = 0;
    if(dragFrom === null) return;
    const br = scroller.getBoundingClientRect(), edge = 70;
    let v = 0;
    if(dragY < br.top + edge) v = -Math.ceil((br.top + edge - dragY) / 3);
    else if(dragY > br.bottom - edge) v = Math.ceil((dragY - (br.bottom - edge)) / 3);
    if(v){ scroller.scrollTop += v; scrollRaf = requestAnimationFrame(autoScroll); }
  };
  const endDrag = () => {
    dragFrom = null; dropT = null; clearDrop();
    if(scrollRaf){ cancelAnimationFrame(scrollRaf); scrollRaf = 0; }
    $$('#board .dragging').forEach(x => x.classList.remove('dragging'));
  };
  board.addEventListener('dragstart', e => {
    const c = e.target.closest('.card'); if(!c) return;
    dragFrom = +c.dataset.i; c.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    try{ e.dataTransfer.setData('text/plain', String(dragFrom)); }catch(err){}
  });
  board.addEventListener('dragover', e => {
    if(dragFrom === null) return;
    e.preventDefault();
    dragY = e.clientY;
    if(!scrollRaf) scrollRaf = requestAnimationFrame(autoScroll);
    const c = e.target.closest('.card');
    if(!c) return;   /* (in a gap between cards: the marker stays where it was) */
    const r = c.getBoundingClientRect();
    const after = e.clientY > r.top + r.height / 2;
    if(c !== marked || !dropT || dropT.after !== after){
      clearDrop();
      c.classList.add(after ? 'drop-after' : 'drop-before');
      marked = c;
    }
    dropT = {i:+c.dataset.i, after};
  });
  board.addEventListener('drop', e => {
    e.preventDefault();
    if(dragFrom === null || !dropT) return endDrag();
    let to = dropT.i + (dropT.after ? 1 : 0);
    if(to > dragFrom) to--;
    const f = dragFrom;
    endDrag();
    moveTask(f, to);
  });
  board.addEventListener('dragend', endDrag);

  $('#boardSearch').addEventListener('input', renderBoard);
  $('#boardClear').addEventListener('click', () => { $('#boardSearch').value = ''; renderBoard(); });

  /* Library */
  $('#libTabs').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; settings.libTab = b.dataset.tab; renderLibrary(); save(); });
  $('#libSort').addEventListener('change', e => { settings.libSort = e.target.value; if(!QUEST_SORTS_COMBAT.includes(settings.libSort)) settings.libSortPrev = settings.libSort; renderLibrary(); save(); });
  /* Combat XP: opens a menu of all combat skills or one skill; picking one filters the list */
  $('#libCombat').addEventListener('click', openXpFilter);
  $('#xpfModal').addEventListener('click', e => {
    if(e.target.id === 'xpfModal'){ if(!xpfBusy) closeModal('#xpfModal'); return; }
    const t = e.target.closest('[data-s]'); if(!t || t.disabled || xpfBusy || t.closest('#xpfConfirm')) return;
    xpfSel = t.dataset.s;
    $$('#xpfModal [data-s]').forEach(x => x.classList.toggle('sel', x === t));
    xpfPreview();
  });
  /* Confirm: the filter applies with the lamp window's green glow and fade; the Order dropdown keeps
     its choice (the filtered list is sorted by it too) */
  $('#xpfConfirm').addEventListener('click', () => {
    if(xpfBusy || xpfSel === null) return;
    xpfBusy = true;
    settings.libCombat = xpfSel || false;
    renderLibrary(); save();
    const m = $('#xpfModal');
    m.classList.add('lamp-done');
    void m.offsetWidth;
    m.classList.add('lamp-fade');
    setTimeout(() => { closeModal('#xpfModal'); m.classList.remove('lamp-fade', 'lamp-done'); xpfBusy = false; }, 1300);
  });
  $('#libSearch').addEventListener('input', renderLibrary);
  $('#libList').addEventListener('click', e => { const it = e.target.closest('.lib-item'); if(it) onLibClick(it.dataset.id); });
  $('#libList').addEventListener('mousemove', e => {
    const it = e.target.closest('.lib-item');
    if(!it){ hideTip(); return; }
    const e2 = DB[it.dataset.id];
    if(!e2 || e2.type === 'ACTIVITY'){ hideTip(); return; }
    const S = sim.end;
    const xp = Object.entries(e2.xp).map(([s, x]) => `${skillImg(s)}${x.toLocaleString()}`).join(' ');
    const pres = e2.pre.length ? e2.pre.map(k => `<span class="${S.done.has(k) ? 'ok' : 'bad'}">${esc(DB[k].name)}</span>`).join(', ') : 'None';
    showTip(`<div class="tip-title">${esc(e2.name)}</div>
      <div class="tip-row"><span>Requirements</span><div>${reqChips(e2, S) || 'None'}</div></div>
      <div class="tip-row"><span>Quests</span><div>${pres}</div></div>
      ${xp ? `<div class="tip-row"><span>XP reward</span><div>${xp}</div></div>` : ''}
      ${e2.lamp ? `<div class="tip-row"><span>Reward</span><div>${esc(e2.lamp)}</div></div>` : ''}
      ${e2.note ? `<div class="tip-row"><span>Note</span><div>${esc(e2.note)}</div></div>` : ''}
      <div class="tip-foot">Click to add${settings.autofill ? ' with prerequisites and training' : ' as a single task'}</div>`, e.clientX, e.clientY);
  });
  $('#libList').addEventListener('mouseleave', hideTip);

  /* Toolbar */
  $('#autofillToggle').addEventListener('change', e => { settings.autofill = e.target.checked; renderAll(); toast(settings.autofill ? 'Autofill on: goals load full optimized task lists' : 'Autofill off: clicks add single tasks, requirements are up to you (cards show what each task gives)'); });
  $('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button[data-mode]'); if(!b) return;
    const key = b.dataset.mode;
    /* the undo step is taken before the ironman settings change with the account type */
    if(key !== viewKey()) pushUndo();
    ironDefaults(key);
    const res = goView(key, true);
    if(!res) return;
    const name = {main:'Main', iron:'Ironman', hcim:'Hardcore ironman'}[modeName()];
    const what = [res.in ? `${res.in} task${res.in === 1 ? '' : 's'} ${res.restored ? 'back' : 'added'}` : '', res.out ? `${res.out} set aside` : ''].filter(Boolean).join(', ');
    if(what) toast(`${name} view: ${what}. ${res.restored ? 'Restored as you left it.' : 'Switching back restores the list.'}`);
    else if(modeName() === 'hcim' && !tasks.length) toast('Hardcore: new plans start with 9 Magic and Witch\'s House'); });
  $('#capSel').addEventListener('change', e => { settings.capMin = +e.target.value; save(); applyCap(); });
  $('#undoBtn').addEventListener('click', undo);
  $('#redoBtn').addEventListener('click', redo);
  /* an empty list just imports (no Append, and the button says Import); with tasks it is Append or Replace list */
  $('#importBtn').addEventListener('click', () => { $('#importText').value = '';
    $('#importReplace').textContent = tasks.length ? 'Replace list' : 'Import';
    $('#importAppend').style.display = tasks.length ? '' : 'none';
    openModal('#importModal'); setTimeout(() => $('#importText').focus(), 20); });
  $('#exportBtn').addEventListener('click', openExport);
  $('#clearBtn').addEventListener('click', () => { if(!tasks.length) return; pushUndo(); tasks = []; resetViews(); renderAll(); toast('List cleared. Undo (Ctrl+Z) brings it back.'); });
  $('#optimizeBtn').addEventListener('click', openOptimize);
  $('#shuffleBtn').addEventListener('click', shuffleList);
  $('#settingsBtn').addEventListener('click', () => {
    ['questXp','partner','spread','acquire','combatRoute','farmRoute','farmRuns'].forEach(k => $('#set_' + k).checked = !!settings[k]);
    $('#set_skipCanifis').checked = settings.skipCanifis !== false;
    openModal('#settingsModal');
  });
  ['questXp','partner','spread','combatRoute','farmRoute','farmRuns','skipCanifis'].forEach(k => $('#set_' + k).addEventListener('change', e => { settings[k] = e.target.checked; renderAll(); }));
  /* Slayer combat XP: on/off, main style, and the plugin's skill limits */
  const slayUi = () => {
    const lim = Object.assign({}, DEFAULTS.slayerLim, settings.slayerLim);
    $('#set_slayerCombat').checked = !!settings.slayerCombat;
    $('#set_slayerStyle').value = settings.slayerStyle || 'MELEE';
    $$('#slayLims input').forEach(i => { i.value = lim[i.dataset.skill]; i.disabled = !settings.slayerCombat || (i.dataset.skill === 'DEFENCE' && settings.defPure); });
    $('#set_slayerStyle').disabled = !settings.slayerCombat;
  };
  $('#settingsBtn').addEventListener('click', slayUi);
  $('#set_slayerCombat').addEventListener('change', e => { settings.slayerCombat = e.target.checked; slayUi(); renderAll(); });
  $('#set_slayerStyle').addEventListener('change', e => { settings.slayerStyle = e.target.value; renderAll(); });
  $('#slayLims').addEventListener('change', e => { const i = e.target.closest('input[data-skill]'); if(!i) return;
    let v = parseInt(i.value, 10);
    v = isNaN(v) ? DEFAULTS.slayerLim[i.dataset.skill] : v < 1 ? -1 : Math.min(v, 120);
    settings.slayerLim = Object.assign({}, DEFAULTS.slayerLim, settings.slayerLim, {[i.dataset.skill]:v});
    i.value = v; renderAll(); });
  $('#set_acquire').addEventListener('change', e => {
    settings.acquire = e.target.checked; save();
    const d = refreshAcquires(settings.acquire && settings.mode === 'iron');
    toast(settings.acquire ? (settings.mode === 'iron' ? `Quest item gathering on: ${d > 0 ? 'added ' + d + ' ACQUIRE tasks' : 'no gatherable items in this list'}` : 'Quest item gathering on (applies to ironman lists)')
      : `Quest item gathering off${d < 0 ? ': removed ' + (-d) + ' ACQUIRE tasks' : ''}`); });
  /* Pure: an account type like Main (a main account with no Defence), picked like the others, not toggled */
  $('#pureBtn').addEventListener('click', () => {
    const key = 'main+pure';
    if(key !== viewKey()) pushUndo();
    ironDefaults(key);
    const res = goView(key, true);
    if(!res){ renderToolbar(); return; }
    toast(`Pure: no Defence training, no Defence XP from quests or lamps${res.out ? `. ${res.out} task${res.out === 1 ? '' : 's'} set aside; switching back puts them back` : ''}`); });

  /* Skill window */
  /* typing your levels: Enter or Tab sets the level and moves to the next skill (the grid re-renders, so
     the box that should have the cursor gets it back) */
  const focusSkill = s => { const b = s && $(`#skillGrid .sk-input[data-skill="${s}"]`); if(b){ b.focus(); b.select(); } };
  const commitSkill = (box, next) => {
    const s = box.dataset.skill, v = parseInt(box.value, 10);
    const changed = setStartLevel(s, v);
    if(!changed) box.value = lvl(startState(), s);
    if(next !== undefined) focusSkill(next);
  };
  $('#skillGrid').addEventListener('keydown', e => {
    if(!e.target.classList.contains('sk-input')) return;
    if(e.key === 'Escape'){ e.target.value = lvl(startState(), e.target.dataset.skill); e.target.blur(); return; }
    if(e.key !== 'Enter' && e.key !== 'Tab') return;
    e.preventDefault();
    const i = SKILLS.indexOf(e.target.dataset.skill), step = e.shiftKey ? -1 : 1;
    commitSkill(e.target, SKILLS[(i + step + SKILLS.length) % SKILLS.length]);
  });
  $('#skillGrid').addEventListener('focusout', e => {
    if(!e.target.classList.contains('sk-input')) return;
    const box = e.target, to = e.relatedTarget && e.relatedTarget.classList && e.relatedTarget.classList.contains('sk-input') ? e.relatedTarget.dataset.skill : null;
    setTimeout(() => { if(box.isConnected && String(lvl(startState(), box.dataset.skill)) !== box.value) commitSkill(box, to || undefined); }, 0);
  });
  $('#skillGrid').addEventListener('focusin', e => { if(e.target.classList.contains('sk-input')) e.target.select(); });
  /* clicking anywhere on a skill puts the cursor in its level box */
  $('#skillGrid').addEventListener('click', e => {
    const t = e.target.closest('.sk'); if(!t || e.target.classList.contains('sk-input')) return;
    t.querySelector('.sk-input').focus();
  });
  $('#skillGrid').addEventListener('mousemove', e => {
    const t = e.target.closest('.sk'); if(!t){ hideTip(); return; }
    const s = t.dataset.skill, S = sim.end, xp = Math.floor(S.xp[s]), l = lvl(S, s);
    const nxt = l < 99 ? `${(xpFor(l + 1) - xp).toLocaleString()} XP to level ${l + 1}` : 'Max level';
    const m = bestMethod(s, l, S, opts());
    showTip(`<div class="tip-title">${skillImg(s)} ${SKILL_LABEL(s)}</div>
      <div class="tip-row"><span>XP</span><div>${xp.toLocaleString()}</div></div>
      <div class="tip-row"><span>Next</span><div>${nxt}</div></div>
      <div class="tip-row"><span>Method</span><div>${m ? esc(methLabel(m, opts())) + ', ' + Math.round(methRate(m, opts()) / 1000) + 'k/h' : (s === 'HITPOINTS' ? 'Trained with combat' : 'Needs unlock')}</div></div>
      <div class="tip-foot">At the end of the list. Type your level now in the box (adds no tasks)</div>`, e.clientX, e.clientY);
  });
  $('#skillGrid').addEventListener('mouseleave', hideTip);
  /* Base levels and Max cape: planning a long list takes a moment, so the button shows it first */
  $('#baseGoals').addEventListener('click', e => { const b = e.target.closest('button[data-base]'); if(!b || b.classList.contains('busy')) return;
    const g = BASE_GOALS[+b.dataset.base];
    b.classList.add('busy'); b.querySelector('small').textContent = 'Planning...';
    setTimeout(() => { try{ planBase(g); } finally { renderBaseGoals(); } }, 30); });
  /* Hiscores lookup: Enter or Look up searches; a type click picks the type, and searches when a name is typed */
  /* the box starts empty on every visit (the last name looked up isn't filled in) */
  $('#hsName').value = '';
  renderHs();
  $('#hsForm').addEventListener('submit', e => { e.preventDefault(); hsLookup(); });
  $('#hsTypes').addEventListener('click', e => { const b = e.target.closest('button[data-hs]'); if(!b) return;
    settings.hsType = b.dataset.hs; renderHs(); save();
    if($('#hsName').value.trim()) hsLookup(); else $('#hsName').focus(); });
  $('#startResetBtn').addEventListener('click', () => { settings.startMode = 'fresh'; settings.startLevels = {}; renderAll(); toast('Stats reset to a fresh account'); });

  /* Modals */
  $$('[data-close]').forEach(b => b.addEventListener('click', () => closeModal('#' + b.dataset.close)));
  bindLamp();
  bindLampPrio();
  $$('.modal-backdrop').forEach(m => m.addEventListener('mousedown', e => { if(e.target === m) m.classList.add('modal-hidden'); }));
  $('#paramOk').addEventListener('click', () => paramCb && paramCb());
  $('#paramModal').addEventListener('keydown', e => { if(e.key === 'Enter') paramCb && paramCb(); });
  $('#editSave').addEventListener('click', saveEdit);
  $('#editInput').addEventListener('input', () => { $('#editReqs').innerHTML = reqPreview($('#editInput').value, sim.states[editIdx] || sim.end); });
  $('#editModal').addEventListener('keydown', e => { if(e.key === 'Enter') saveEdit(); });
  $('#insertOk').addEventListener('click', confirmInsert);
  $('#insertInput').addEventListener('input', () => { $('#insertReqs').innerHTML = reqPreview($('#insertInput').value, sim.states[insertAt] || sim.end); });
  $('#insertInput').addEventListener('keydown', e => { if(e.key === 'Enter') confirmInsert(); });
  $('#importReplace').addEventListener('click', () => doImport('replace'));
  $('#importAppend').addEventListener('click', () => doImport('append'));
  $('#exportCopy').addEventListener('click', () => {
    const v = $('#exportText').value;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast('Copied to clipboard'))
      .catch(() => { $('#exportText').select(); document.execCommand('copy'); toast('Copied to clipboard'); });
  });
  $('#exportDownload').addEventListener('click', () => {
    const blob = new Blob([$('#exportText').value], {type:'text/plain'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tasklist.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#optApply').addEventListener('click', applyOptimize);
  $('#optQuests').addEventListener('change', e => { settings.includeQuests = e.target.checked; renderToolbar(); save(); openOptimize(); });

  /* Context menu */
  $('#ctxAbove').addEventListener('click', () => openInsert(ctxIdx, 'above'));
  $('#ctxBelow').addEventListener('click', () => openInsert(ctxIdx, 'below'));
  $('#ctxEdit').addEventListener('click', () => openEdit(ctxIdx));
  $('#ctxDelete').addEventListener('click', () => { pushUndo(); tasks.splice(ctxIdx, 1); renderAll(); });
  $('#ctxTop').addEventListener('click', () => moveTask(ctxIdx, 0));
  document.addEventListener('click', closeCtx);
  window.addEventListener('resize', closeCtx);
  document.addEventListener('scroll', closeCtx, true);
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape'){ closeCtx(); $$('.modal-backdrop').forEach(m => m.classList.add('modal-hidden')); hideTip(); }
    /* Ctrl+Z undo; Ctrl+Y or Ctrl+Shift+Z redo (not while typing in a field) */
    if((e.ctrlKey || e.metaKey) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){
      const k = e.key.toLowerCase();
      if(k === 'z' && !e.shiftKey){ e.preventDefault(); undo(); }
      else if(k === 'y' || (k === 'z' && e.shiftKey)){ e.preventDefault(); redo(); }
    }
  });

  /* Autocomplete */
  const opts2 = Object.values(DB).map(e => `<option value="${esc(e.raw)}">${esc(e.name)}</option>`).join('')
    + SKILLS.filter(s => s !== 'HITPOINTS').map(s => `<option value="SKILL:${RAW_SKILL(s)}:">${SKILL_LABEL(s)} training</option>`).join('');
  $('#taskList').innerHTML = opts2;
}

/* Any error while planning shows as a message instead of the click silently doing nothing */
window.addEventListener('error', e => {
  try {
    /* the functions it happened in (Firefox: name@file, Chrome: at name (file)), repeats folded, so a
       screenshot shows where to look */
    const names = ((e.error && e.error.stack) || '').split(/\r?\n/).filter(l => l.trim().startsWith('at ') || l.includes('@')).map(l => { const f = l.trim(); return f.startsWith('at ') ? f.slice(3).split(' ')[0] : f.split('@')[0]; }).filter(Boolean);
    const chain = [];
    names.forEach(n => { if(chain[chain.length - 1] !== n && !chain.includes(n)) chain.push(n); });
    toast(`Something went wrong: ${e.message}${chain.length ? ` (in ${chain.slice(0, 8).join(' < ')})` : ''}. Reload the page; if it keeps happening, share this message.`, 'warn', 20000);
    console.error(e.error || e.message);
  } catch(x){}
});
load();
loadUndo();
bind();
renderAll();
planningOverlay();   /* built now so its sprites are loaded before the first plan */

/* ---------------- Shopping list ---------------- */
function buildShoppingList(){
  const o = opts();
  const questItems = new Map(), questRows = [], gear = [];
  const supplies = new Map(), tools = new Map(), reach = {};
  const addSup = (name, qty, src) => {
    const a = supplies.get(name) || {name, qty:0, src:new Set()};
    a.qty += qty; a.src.add(src); supplies.set(name, a);
  };
  tasks.forEach((t, i) => {
    const r = sim.rows[i], p = r.p;
    if(r.redundant) return;
    if(p.kind === 'QUEST' && p.entry){
      const items = QUEST_ITEMS[p.entry.id] || [];
      questRows.push({name:p.entry.name, items, gear:QUEST_GEAR[p.entry.id] || ''});
      items.forEach(it => {
        const tool = TOOL_ITEMS.has(it.name);
        const a = questItems.get(it.name) || {name:it.name, qty:0, tool, quests:[]};
        a.qty = tool ? Math.max(a.qty, it.qty) : a.qty + it.qty;
        a.quests.push(p.entry.name);
        questItems.set(it.name, a);
      });
      if(QUEST_GEAR[p.entry.id]) gear.push({quest:p.entry.name, text:QUEST_GEAR[p.entry.id]});
      return;
    }
    if(!(p.skill && p.level) || (p.kind !== 'SKILL' && p.kind !== 'ACTIVITY')) return;
    const S = sim.states[i];
    const startXp = S.xp[p.skill];
    if(xpFor(p.level) <= startXp) return;
    const rr = reach[p.skill] || (reach[p.skill] = {from:lvl(S, p.skill), to:0});
    rr.from = Math.min(rr.from, lvl(S, p.skill)); rr.to = Math.max(rr.to, p.level);
    for(let l = lvlOf(startXp); l < p.level; l++){
      const lo = Math.max(startXp, XP[l]), hi = XP[l + 1];
      if(hi <= lo) continue;
      const m = p.methodId ? methodById(p.methodId, l) : bestMethod(p.skill, l, S, o, false, p.kind === 'SKILL');
      if(!m) continue;
      const def = SUPPLIES[p.skill + '|' + m.label];
      if(!def) continue;
      const gain = hi - lo, src = `${SKILL_LABEL(p.skill)}: ${methLabel(m, o)}`;
      (def.items || []).forEach(([n, per, a, b]) => { if(a !== undefined && !(l >= a && l < (b || 99))) return; addSup(n, gain / per, src); });
      const rate = methRate(m, o);
      if(rate) (def.hourly || []).forEach(([n, ph]) => addSup(n, gain / rate * ph, src));
      (def.tools || []).forEach(n => { if(!tools.has(n)) tools.set(n, src); });
    }
  });
  const upgrades = [];
  Object.entries(TOOL_UPGRADES).forEach(([s, full]) => {
    const rr = reach[s];
    if(!rr) return;
    /* ironmen stop at steel (bought with ACQUIRE); better tools are not worth the coins */
    const list = settings.mode === 'iron' ? full.filter(([lv]) => lv <= 6) : full;
    let current = null;
    list.forEach(([lv, n]) => { if(lv <= rr.from) current = [lv, n]; else if(lv <= rr.to) upgrades.push({name:n, lvl:lv, skill:s}); });
    if(current) upgrades.unshift({name:current[1], lvl:current[0], skill:s, now:true});
  });
  upgrades.sort((x, y) => x.skill.localeCompare(y.skill) || (y.now ? 1 : 0) - (x.now ? 1 : 0) || x.lvl - y.lvl);
  return {questItems:[...questItems.values()], questRows, gear, supplies:[...supplies.values()], tools:[...tools.entries()], upgrades};
}
/* The shopping list: every item the task list needs as one ACQUIRE task (each item as 1-amount), and the
   coins it needs. Tools are a
   list of their own: they are gathered once and kept, so copying them is optional. */
const COIN_STACKS = [[10000, 'Coins_10000'], [1000, 'Coins_1000'], [250, 'Coins_250'], [100, 'Coins_100'], [25, 'Coins_25'],
  [5, 'Coins_5'], [4, 'Coins_4'], [3, 'Coins_3'], [2, 'Coins_2'], [1, 'Coins_1']];
/* coins the way the game shows a stack: the stack sprite for the amount, yellow up to 99,999, white K from
   100K, green M from 10M */
function gpHtml(n){
  n = Math.max(0, Math.round(n));
  const [cls, txt] = n >= 1e7 ? ['m', Math.floor(n / 1e6) + 'M'] : n >= 1e5 ? ['k', Math.floor(n / 1e3) + 'K'] : ['', String(n)];
  const img = (COIN_STACKS.find(([v]) => n >= v) || COIN_STACKS[COIN_STACKS.length - 1])[1];
  return `<span class="gp" title="${n.toLocaleString()} coins"><img src="${spriteUrl(img)}" alt="Coins"><span class="gp-amt ${cls}">${txt}</span></span>`;
}
const wikiName = n => ACQUIRE_AS[n] || n;
const itemIc = n => `<img class="sl-ic" src="${spriteUrl(wikiName(n).replace(/ /g, '_'))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
const forList = q => q.length > 2 ? `${q.slice(0, 2).join(', ')} +${q.length - 2} more` : q.join(', ');
const slRow = (n, note, qty, cls) => `<div class="sl-row${cls ? ' ' + cls : ''}">${itemIc(n)}<div class="sl-txt"><div class="sl-name">${esc(n)}</div>${note ? `<div class="sl-for" title="${esc(note)}">${esc(note)}</div>` : ''}</div>${qty ? `<div class="sl-qty">${qty}</div>` : ''}</div>`;
/* each item as 1-amount: the backend runs it when the bank has none and gathers up to the amount (amount-amount doesn't run) */
const acqString = list => list.length ? 'ACQUIRE:' + list.map(x => `${acquireName(x.name)},1-${x.qty}`).join('&') : '';
/* Tools in blocks by where they're bought, so one trip to a shop gets everything it sells: the farming
   tools together, then the skilling tools (general store items, crafting, fishing, axes, pickaxes), the
   desert clothing (Shantay Pass), then the rest. The tools' ACQUIRE task lists them in the same order. */
const TOOL_GROUPS = [
  {name:'Farming tools', sub:'Farming shop', items:['Rake', 'Seed dibber', 'Secateurs', 'Watering can', 'Gardening trowel', 'Spade']},
  {name:'Skilling tools', sub:'General store and skill shops', items:['Hammer', 'Chisel', 'Knife', 'Saw', 'Tinderbox', 'Shears', 'Pestle and mortar',
    'Cake tin', 'Iron spit', 'Needle', 'Ring mould', 'Necklace mould', 'Glassblowing pipe', 'Fishing rod', 'Fly fishing rod', 'Small fishing net',
    'Lobster pot', 'Barbarian rod', 'Bird snare', 'Butterfly net'], match:/(^|\s)(axe|pickaxe)$/i},
  {name:'Desert clothing', sub:'Shantay Pass shop', items:['Desert shirt', 'Desert robe', 'Desert boots']},
  {name:'Quest equipment', sub:'Everything else', items:[]}];
function toolGroup(n){
  for(let g = 0; g < TOOL_GROUPS.length - 1; g++){
    const G = TOOL_GROUPS[g], i = G.items.indexOf(n);
    if(i >= 0) return [g, i];
    if(G.match && G.match.test(n)) return [g, G.items.length + (/pickaxe$/i.test(n) ? 50 : 0)];
  }
  return [TOOL_GROUPS.length - 1, 0];
}
let shopData = null;
function openShopping(){
  if(!tasks.length){ toast('Add some tasks first'); return; }
  const L = buildShoppingList();
  const items = new Map();
  let coins = 0;
  const add = (name, qty, why) => {
    if(name === 'Coins'){ coins += qty; return; }
    const it = items.get(name) || {name, qty:0, why:[]};
    it.qty += qty;
    why.forEach(w => { if(!it.why.includes(w)) it.why.push(w); });
    items.set(name, it);
  };
  L.questItems.filter(x => !x.tool).forEach(x => add(x.name, x.qty, x.quests));
  L.supplies.filter(x => x.qty >= 0.5).forEach(x => add(x.name, x.qty, [...x.src]));
  const all = [...items.values()].map(x => Object.assign(x, {qty:Math.ceil(x.qty)})).sort((p, q) => p.name.localeCompare(q.name));
  const can = all.filter(x => ACQUIRE_ITEMS[x.name]), cant = all.filter(x => !ACQUIRE_ITEMS[x.name]);
  coins += all.reduce((t, x) => t + (SHOP_PRICE[x.name] || 0) * x.qty, 0);
  /* tools: quest tools, skilling tools and the tool upgrades the levels in the list reach */
  const tools = new Map();
  L.questItems.filter(x => x.tool).forEach(x => tools.set(x.name, {name:x.name, qty:1, note:`For ${forList(x.quests)}`}));
  L.upgrades.forEach(u => { if(!tools.has(u.name)) tools.set(u.name, {name:u.name, qty:1, note:`${SKILL_LABEL(u.skill)} ${u.now ? '(your level now)' : `at ${u.lvl}`}`}); });
  L.tools.forEach(([n, src]) => { if(!tools.has(n) && !L.upgrades.some(u => u.name.endsWith(' ' + n.toLowerCase()))) tools.set(n, {name:n, qty:1, note:src}); });
  const toolList = [...tools.values()].map(x => Object.assign(x, {grp:toolGroup(x.name)}))
    .sort((a, b) => a.grp[0] - b.grp[0] || a.grp[1] - b.grp[1] || a.name.localeCompare(b.name));
  const toolCoins = toolList.reduce((t, x) => t + (SHOP_PRICE[x.name] || 0), 0);
  shopData = {acq:acqString(can), n:can.length, tools:toolList, toolAcq:acqString(toolList.filter(x => ACQUIRE_ITEMS[x.name] || ACQUIRE_ITEMS[GENERIC_TOOL[x.name]] || ACQUIRE_AS[x.name])), toolCoins};
  let html = `<div class="sl-top"><div class="sl-count"><b>${can.length}</b> item${can.length === 1 ? '' : 's'} to gather${cant.length ? `, <b>${cant.length}</b> to get yourself` : ''}</div>`
    + (coins ? `<div class="sl-gp-box"><span class="sl-gp-l">Coins needed</span>${gpHtml(coins)}</div>` : '') + '</div>';
  if(!all.length) html += '<div class="sl-empty">Nothing to gather: the tasks in this list need no items.</div>';
  if(shopData.acq) html += `<div class="sl-code"><code>${esc(shopData.acq)}</code></div>`;
  if(can.length) html += `<div class="sl-list">${can.map(x => slRow(x.name, forList(x.why), '\u00d7 ' + x.qty.toLocaleString())).join('')}</div>`;
  if(cant.length) html += `<div class="sl-h">Get these yourself<span>ACQUIRE can't gather them, so they're not in the copy</span></div>`
    + `<div class="sl-list">${cant.map(x => slRow(x.name, forList(x.why), '\u00d7 ' + x.qty.toLocaleString(), 'cant')).join('')}</div>`;
  $('#shopBody').innerHTML = html;
  $('#shopToolsBtn').innerHTML = `<img src="${spriteUrl('Hammer')}" alt="">Tools <span class="sl-n">${toolList.length}</span>`;
  $('#shopToolsBtn').disabled = !toolList.length;
  $('#shopCopy').disabled = !shopData.acq;
  openModal('#shopModal');
}
function openShopTools(){
  if(!shopData) return;
  const T = shopData.tools;
  let html = `<div class="sl-top"><div class="sl-count"><b>${T.length}</b> tool${T.length === 1 ? '' : 's'}: gathered once and kept</div>`
    + (shopData.toolCoins ? `<div class="sl-gp-box"><span class="sl-gp-l">Coins needed</span>${gpHtml(shopData.toolCoins)}</div>` : '') + '</div>';
  if(shopData.toolAcq) html += `<div class="sl-code"><code>${esc(shopData.toolAcq)}</code></div>`;
  TOOL_GROUPS.forEach((G, g) => {
    const rows = T.filter(x => x.grp[0] === g);
    if(rows.length) html += `<div class="sl-h">${G.name}<span>${G.sub}</span></div><div class="sl-list">${rows.map(x => slRow(x.name, x.note, '')).join('')}</div>`;
  });
  $('#toolsBody').innerHTML = html;
  $('#toolsCopy').disabled = !shopData.toolAcq;
  closeModal('#shopModal');
  openModal('#toolsModal');
}
function copyText(v, msg){
  const done = () => toast(msg, 'ok');
  (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(done)
    .catch(() => { const ta = document.createElement('textarea'); ta.value = v; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); });
}
$('#shopBtn').addEventListener('click', openShopping);
$('#shopCopy').addEventListener('click', () => { if(shopData && shopData.acq) copyText(shopData.acq, `Copied: ACQUIRE task for ${shopData.n} item${shopData.n === 1 ? '' : 's'}`); });
$('#shopToolsBtn').addEventListener('click', openShopTools);
$('#toolsBack').addEventListener('click', () => { closeModal('#toolsModal'); openModal('#shopModal'); });
$('#toolsCopy').addEventListener('click', () => { if(shopData && shopData.toolAcq) copyText(shopData.toolAcq, 'Copied: ACQUIRE task for the tools'); });


/* ---------------- Shuffle ----------------
   Moves tasks a few places at a time and keeps a move only if the list stays valid and efficient:
   no new unmet requirements or redundant tasks, total time within 1% of the current list, and no new
   back-to-back training of one skill. Gather / coin tasks stay attached to the task they are for,
   and the ironman starter stays first. */
/* Random safe moves inside list[from..to): returns {list, moved, m0, measure}. frac: share of the
   blocks to move; ms: time budget. */
/* Big shop buys: an ironman's ACQUIRE of SHOP_BIG or more of an item an NPC shop sells (bronze bars, feathers,
   raw fish, molten glass). Shop stock is shared by everyone on a world, so accounts running copies of one
   list should reach the shop at different times. */
const SHOP_BIG = 50;
function isShopItem(name){
  const base = Object.keys(ACQUIRE_AS).find(k => ACQUIRE_AS[k] === name);
  const e = ACQUIRE_ITEMS[name] || (base && ACQUIRE_ITEMS[base]);
  return !!e && !Object.keys(e.req).length && !e.pre.length;
}
function bigShopBuys(t){
  if(!/^ACQUIRE:/i.test(t.raw)) return [];
  return t.raw.slice(8).split('&').map(x => { const m = x.match(/^(.*),(\d+)-(\d+)$/); return m ? {name:m[1].trim(), n:+m[3]} : null; })
    .filter(x => x && x.n >= SHOP_BIG && isShopItem(x.name)).map(x => x.name);
}
function reorderRandomly(list, {from = 0, to = list.length, frac = 0.1, ms = 2500} = {}){
  const start = startState(), o = opts();
  const isGather = t => { const w = t.why || ''; return w.startsWith(ACQUIRE_WHY) || isCoinWhy(w) || w.startsWith(GP_WHY); };
  const b2b = s => s.rows.filter((r, i) => i && r.p.skill && r.p.level && s.rows[i - 1].p.skill === r.p.skill && s.rows[i - 1].p.level).length;
  /* quests giving Agility XP placed after Canifis rooftop training (40-49 Agility): they go before it */
  const canLate = s => {
    let seen = false, n = 0;
    s.rows.forEach((r, i) => {
      const p = r.p, a = lvl(s.states[i], 'AGILITY');
      if(p.kind === 'SKILL' && p.skill === 'AGILITY' && a >= 40 && a < 50) seen = true;
      else if(seen && p.kind === 'QUEST' && p.entry && p.entry.xp.AGILITY) n++;
    });
    return n;
  };
  const measure = l => { const s = simulate(l, start, o); return {issues:s.issues, red:s.rows.filter(r => r.redundant).length, total:s.total, b2b:b2b(s), late:canLate(s)}; };
  const m0 = measure(list);
  /* blocks: each task with the gather tasks right before it; only the from..to range can move */
  const head = list.slice(0, from), tail = list.slice(to), mid = list.slice(from, to);
  const blocks = [];
  let cur = [];
  mid.forEach(t => { cur.push(t); if(!isGather(t)){ blocks.push(cur); cur = []; } });
  if(cur.length) blocks.push(cur);
  const locked = b => b.some(t => parseRaw(t.raw).kind === 'STARTER');
  /* the opener keeps its order (memoirs, then Hitpoints, then The Forsaken Tower) */
  const hEnd = openerEnd(list);
  let seen = from;
  blocks.forEach(b => { b.inOpener = seen <= hEnd; seen += b.length; });
  let order = blocks.slice();
  const want = Math.max(3, Math.round(blocks.length * frac));
  let moved = 0;
  const t0 = performance.now();
  const better = m => !(m.issues > m0.issues || m.red > m0.red || m.total > m0.total * 1.01 + 5 || (settings.spread && m.b2b > m0.b2b) || m.late > m0.late);
  /* big shop buys first, each moved to a random place 3 to 20 tasks away (either way) that keeps the list
     valid and about as quick, so shuffled copies of one list reach the shop at different times. Random rather
     than the farthest: copies would all pick the same farthest place. */
  const shopMoved = new Set();
  const shopBlocks = shuffle(order.filter(b => !locked(b) && b.some(t => bigShopBuys(t).length)), Math.random);
  for(const b of shopBlocks){
    if(performance.now() - t0 > ms * 0.6) break;
    const ds = [];
    for(let k = 3; k <= 20; k++) ds.push(k, -k);
    shuffle(ds, Math.random);
    let tries = 0;
    for(const d of ds.concat([2, -2, 1, -1])){
      if(tries >= 14) break;
      const i = order.indexOf(b), j = i + d;
      if(j < 0 || j >= order.length || locked(order[j]) || order[i].inOpener || order[j].inOpener) continue;
      tries++;
      const cand = order.slice();
      cand.splice(i, 1);
      cand.splice(j, 0, b);
      if(!better(measure(head.concat(cand.flat(), tail)))) continue;
      order = cand;
      moved++;
      b.forEach(t => bigShopBuys(t).forEach(n => shopMoved.add(n)));
      break;
    }
  }
  for(let tries = 0; tries < want * 30 && moved < want + shopMoved.size && performance.now() - t0 < ms; tries++){
    const i = Math.floor(Math.random() * order.length);
    if(locked(order[i])) continue;
    const d = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 4));
    const j = i + d;
    if(j < 0 || j >= order.length || locked(order[j]) || order[i].inOpener || order[j].inOpener) continue;
    const cand = order.slice();
    const [b] = cand.splice(i, 1);
    cand.splice(j, 0, b);
    if(!better(measure(head.concat(cand.flat(), tail)))) continue;
    order = cand;
    moved++;
  }
  let next = head.concat(order.flat(), tail);
  if(moved && settings.acquire && settings.mode === 'iron'){
    /* the gathers made again for the new order: kept only if that leaves the list as valid and quick */
    next = dropRedundant(addAcquires(next, start, o), start, o);
    const m1 = measure(next);
    if(m1.issues > m0.issues || m1.red > m0.red || m1.total > m0.total * 1.01 + 5) return {list, moved:0, m0, measure, shops:[]};
  }
  return {list:next, moved, m0, measure, shops:[...shopMoved]};
}
function shuffleList(){
  if(tasks.length < 3){ toast('Add some tasks first'); return; }
  const {list:next, moved, m0, measure, shops} = reorderRandomly(tasks);
  if(!moved){ toast('No safe reorder found: this list is already tightly ordered'); return; }
  const changed = next.filter((t, i) => t !== tasks[i]).length;
  pushUndo();
  tasks = next;
  renderAll();
  const m1 = measure(tasks);
  const dt = m1.total - m0.total;
  const shopTxt = shops.length ? ` Big shop buys moved: ${shops.slice(0, 3).join(', ')}${shops.length > 3 ? ` and ${shops.length - 3} more` : ''}.` : '';
  toast(`Shuffled: ${changed} task${changed === 1 ? '' : 's'} changed position, time ${dt <= 0 ? 'unchanged' : '+' + fmtTime(dt)}.${shopTxt} Undo (Ctrl+Z) puts the old order back.`, '', shops.length ? 5000 : 0);
}


/* Switching an existing list to Ironman or Hardcore: put the opener in front and drop what it replaces
   (recorded by viewStep, so switching back puts them back) */
function openerInto(){
  if(!tasks.length || tasks.some(t => t.hc)) return false;
  const start = startState();
  const P = createPlanner(start, opts({variety:0}));
  emitOpener(P, hasStarterTask(), !!settings.combatRoute);
  const keys = new Set(P.out.map(t => parseRaw(t.raw).key).filter(Boolean));
  const rest = tasks.filter(t => { const p = parseRaw(t.raw); return !(p.kind === 'QUEST' && keys.has(p.key)); });
  let list = P.out.concat(rest);   /* ACQUIRE tasks: normalizeView, after this */
  const s2 = simulate(list, start, opts());
  list = list.filter((t, i) => !(levelTask(s2.rows[i].p) && s2.rows[i].redundant && !t.hc));
  tasks = list;
  highlightIdx = 0;
  return true;
}
