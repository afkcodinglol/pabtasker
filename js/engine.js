/* ==========================================================================
   pTaskBuilder - simulation and planning engine
   ========================================================================== */
'use strict';

/* ---------------- XP ---------------- */
const XP = [0, 0];
(function(){ let pts = 0; for(let l = 1; l < 99; l++){ pts += Math.floor(l + 300 * Math.pow(2, l / 7)); XP[l + 1] = Math.floor(pts / 4); } })();
function xpFor(l){ return XP[Math.max(1, Math.min(99, l))]; }
function lvlOf(xp){ for(let l = 99; l > 1; l--) if(xp >= XP[l]) return l; return 1; }

const SKILL_LABEL = s => s === 'RUNECRAFT' ? 'Runecraft' : s.charAt(0) + s.slice(1).toLowerCase();
const RAW_SKILL = s => s === 'RUNECRAFT' ? 'RUNECRAFTING' : s;
/* XP a quest's lamps can put into skill s at state S */
function lampGain(e, s, S){
  let t = 0;
  for(const l of (e && e.lamps) || []) if((!l.skills || l.skills.includes(s)) && lvl(S, s) >= l.min) t += l.xp * l.n;
  return t;
}
/* Quests that unlock a skill with no training method yet (ironmen have their own list) */
function unlockKeys(m, o){ return (o.mode === 'iron' && m.iunlock && m.iunlock.length) ? m.iunlock : m.unlock; }
/* Pure accounts: anything that gives Defence XP or needs Defence above 1 */
function pureBad(e){
  if(!e) return false;
  if((e.xp.DEFENCE || 0) > 0) return true;
  if((e.wearDef || 0) > 1) return true;   /* gear worn at more than 1 Defence (defenders) */
  for(const r of [e.req, e.ireq, e.rec, e.irec]) if(r && (r.DEFENCE || 0) > 1) return true;
  return false;
}
/* The task, or an unfinished quest it depends on, would give Defence XP */
function pureBlocked(k, S, seen){
  seen = seen || new Set();
  if(seen.has(k)) return null;
  seen.add(k);
  const e = DB[k];
  if(!e || (S && S.done.has(k))) return null;
  if(pureBad(e)) return k;
  for(const p of e.pre){ const b = pureBlocked(p, S, seen); if(b) return b; }
  return null;
}
/* ---------------- Lamp rules ----------------
   The user sets these in the Lamp priority window (settings.lampCfg, passed as o.lampCfg):
   - order: skills in priority order, each with an optional "until" level (Prayer until 43 by default).
     Ironmen's lamps, and any-skill lamps that need the skill at 30+ on every account, go on the first
     skill in the order the lamp allows at the account's level and that is still under its "until".
   - combat: the order for lamps limited to some skills (combat lamps: Demon Slayer, Black Knights' Fortress,
     Mudfoot's Big Adventure, The Ides of Milk, Shadow of the Storm, Monkey Madness II, The Fremennik Isles),
     on every account; pures never put lamps on Defence.
   - quests: a skill per quest or diary that overrides the order for its lamps (default: The Tourist
     Trap on Agility, Client of Kourend on Magic for 1 to 9 Magic and Witch's House, Shadow of the Storm
     on Ranged).
   Slayer is skipped while its XP quests are still to do. A lamp with no skill it can go on yet stays
   unassigned (no suffix, nothing counted), so it can be picked by hand with the lamp button. A suffix
   typed or picked by hand is always kept. Regular accounts' other lamps go where they save the most
   training (never Slayer). */
/* combat skills belong to the combat list only; Prayer can be in both */
const LAMP_COMBAT_ONLY = ['ATTACK', 'STRENGTH', 'DEFENCE', 'RANGED', 'MAGIC', 'HITPOINTS'];
const DEFAULT_LAMP_CFG = {order:[{s:'PRAYER', until:43}, {s:'HERBLORE'}, {s:'SAILING'}],
  combat:[{s:'PRAYER', until:43}, {s:'RANGED'}, {s:'MAGIC'}, {s:'STRENGTH'}, {s:'ATTACK'}, {s:'DEFENCE'}, {s:'HITPOINTS'}],
  quests:{THE_TOURIST_TRAP:'AGILITY', CLIENT_OF_KOUREND:'MAGIC', SHADOW_OF_THE_STORM:'RANGED'}};
const PRAYER_VALUE = 3;
const LAMP_NEED = 'lamps needed here';   /* reason text of lamps the account can't do without (kept by every lamp pass) */      /* ironmen: weight of Prayer XP from quests and lamps against training it */
const SLAYER_QUESTS = ['NATURAL_HISTORY_QUIZ', 'A_PORCINE_OF_INTEREST', 'RFD_DWARF'];
function lampCfg(o){
  const c = o && o.lampCfg;
  if(!c || !Array.isArray(c.order)) return DEFAULT_LAMP_CFG;
  if(!c.quests){
    /* settings saved before per-quest choices: the two switches become quest choices */
    c.quests = {};
    if(c.tourist !== false) c.quests.THE_TOURIST_TRAP = 'AGILITY';
    if(c.client !== false) c.quests.CLIENT_OF_KOUREND = 'MAGIC';
    c.quests.SHADOW_OF_THE_STORM = 'RANGED';
  }
  if(!Array.isArray(c.combat)) c.combat = DEFAULT_LAMP_CFG.combat.map(x => Object.assign({}, x));
  /* the lamp XP list never holds combat skills (kept apart for organisation) */
  if(c.order.some(x => LAMP_COMBAT_ONLY.includes(x.s))) c.order = c.order.filter(x => !LAMP_COMBAT_ONLY.includes(x.s));
  return c;
}
/* the "until" level of Prayer in the order (0 when Prayer isn't in it): Prayer quests are pulled forward,
   and Prayer XP from quests counts extra, until it */
function prayerTop(o){ const e = lampCfg(o).order.find(x => x.s === 'PRAYER'); return e ? (e.until || 99) : 0; }
function lamp30(e){ const ls = e && e.lamps || []; return !!(ls.length && ls.every(l => !l.skills && l.min >= 30)); }
/* the order a lamp follows ([{s, until}]): the Lamp XP priority on every account (any-skill lamps too) */
function lampOrder(e, o){
  if(!e || !(e.lamps || []).length) return null;
  const c = lampCfg(o);
  if(o && o.mode === 'iron' && e.id === 'CLIENT_OF_KOUREND' && !c.quests[e.id] && !((o && o.mode === 'iron') || lamp30(e))) return [{s:'MAGIC'}];
  if(c.quests[e.id]) return [{s:c.quests[e.id]}];
  if(e.lamps.some(l => l.skills)) return c.combat;   /* combat lamps, every account */
  return c.order;
}
function fixedLampSkill(e, o, S){
  /* ironmen have no way to train Magic below 7 except quest XP: Client of Kourend's two lamps (1 to 9
     Magic) always go on Magic while it is under 7, whatever the lamp settings say */
  if(e && e.id === 'CLIENT_OF_KOUREND' && o && o.mode === 'iron' && (!S || lvl(S, 'MAGIC') < 7) && (!S || lampGain(e, 'MAGIC', S) > 0)) return 'MAGIC';
  const order = lampOrder(e, o);
  if(!order || !order.length) return null;
  if(!S) return order[0].s;
  const slayerQuests = lvl(S, 'SLAYER') < 20 && SLAYER_QUESTS.some(id => !S.done.has('QUEST:' + id));
  const pick = order.find(x => !(order.length > 1 && ((x.s === 'SLAYER' && slayerQuests) || (x.until && lvl(S, x.s) >= x.until)))
    && !(o && o.defPure && x.s === 'DEFENCE') && lampGain(e, x.s, S) > 0);
  return pick ? pick.s : null;
}
/* the skill lamps that need 30+ would go on next (the first entry still under its "until"), for the
   "bring it to 30 first" step */
function lampNextSkill(o, S){
  const x = lampCfg(o).order.find(x => !(x.until && lvl(S, x.s) >= x.until));
  return x ? x.s : null;
}
function lampOrdered(e, o){ return !!lampOrder(e, o); }
/* lampGain, respecting the fixed choices */
function lampGainFor(e, s, S, o){
  const f = fixedLampSkill(e, o, S);
  if(!f && lampOrdered(e, o)) return 0;
  return f && f !== s ? 0 : lampGain(e, s, S);
}
/* Task string that tells the backend which skill to use the lamps on */
function lampRaw(e, s){ return `${e.raw}:${s === 'RUNECRAFT' ? 'RC' : s}`; }

/* ---------------- RNG ---------------- */
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(arr, rng){ for(let i = arr.length - 1; i > 0; i--){ const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

/* ---------------- State ---------------- */
function newState(levels){
  const xp = {};
  SKILLS.forEach(s => xp[s] = 0);
  xp.HITPOINTS = XP[10];
  if(levels) Object.entries(levels).forEach(([s, l]) => { if(s in xp && l) xp[s] = Math.max(xp[s], XP[Math.max(1, Math.min(99, l))]); });
  return {xp, done:new Set(), qp:0, items:{}, bg:{}};
}
/* items: bank stock of gathered items (lowercase backend name -> amount), for ACQUIRE min-max */
/* gp: a main account (farm runs with bought saplings earn more: BG_RATES grates) */
function cloneState(S){ return {xp:{...S.xp}, done:new Set(S.done), qp:S.qp, items:{...(S.items || {})}, gp:!!S.gp,
  bg:Object.fromEntries(Object.entries(S.bg || {}).map(([k, v]) => [k, {...v}]))}; }
/* Runs to a target level earn half a level past it (a task waiting on what the runs earn waits for
   that margin: see miss() in the planner); runs to 99 stop at 99 */
function bgTop(target){ return target >= 99 ? xpFor(99) : Math.round((xpFor(target) + xpFor(target + 1)) / 2); }
/* Background XP from repeating tasks over `minutes` of list time, up to each task's target level */
function bgRate(S, skill){
  let r = 0;
  for(const [k, b] of Object.entries(S.bg || {})){
    const d = BG_RATES[k];
    if(!d || d.skill !== skill || S.xp[skill] >= bgTop(b.target)) continue;
    const band = (S.gp && d.grates || d.rates).filter(([l]) => l <= lvl(S, skill)).pop();
    if(band) r += band[1];
  }
  return r;
}
/* Herbs banked per hour of list time while herb runs go, by Farming level (a few patches every 80
   minutes, about 6 to 9 herbs each: OSRS Wiki herb patch and Farming pages) */
/* Herblore the quests alone reach (OSRS Wiki ironman guide: all Herblore quests give 9,350 XP, to 26):
   below this, a Herblore requirement does not wait for herb runs */
const HERB_QUEST_LEVEL = 25;
const HERB_RUN_YIELD = [[9, 14], [32, 26], [62, 40]];
function herbRate(S){
  if(!S.bg || !S.bg['REPEATING:HERB_RUNS']) return 0;
  let r = 0;
  for(const [l, h] of HERB_RUN_YIELD) if(lvl(S, 'FARMING') >= l) r = h;
  return r;
}
function tickBg(S, minutes){
  if(!S.bg || !(minutes > 0)) return;
  const hr = herbRate(S);
  if(hr){ if(!S.items) S.items = {}; S.items.herbs = (S.items.herbs || 0) + hr * minutes / 60; }
  const skills = new Set(Object.keys(S.bg).map(k => BG_RATES[k] && BG_RATES[k].skill).filter(Boolean));
  for(const s of skills){
    const top = Math.max(...Object.entries(S.bg).filter(([k]) => BG_RATES[k] && BG_RATES[k].skill === s).map(([, b]) => bgTop(b.target)));
    let left = minutes;
    /* level by level, so a new tree or herb tier speeds things up */
    for(let g = 0; g < 50 && left > 0 && S.xp[s] < top; g++){
      const r = bgRate(S, s);
      if(!r) break;
      const nextXp = Math.min(top, XP[Math.min(99, lvl(S, s) + 1)] || top);
      const need = nextXp - S.xp[s];
      const t = need / r * 60;
      if(t >= left){ S.xp[s] += r * left / 60; left = 0; }
      else { S.xp[s] = nextXp; left -= t; }
    }
  }
}
function lvl(S, s){ return lvlOf(S.xp[s]); }
function combatLevel(S){
  const L = s => lvl(S, s);
  const base = 0.25 * (L('DEFENCE') + L('HITPOINTS') + Math.floor(L('PRAYER') / 2));
  const melee = 0.325 * (L('ATTACK') + L('STRENGTH'));
  const range = 0.325 * Math.floor(L('RANGED') * 1.5);
  const mage = 0.325 * Math.floor(L('MAGIC') * 1.5);
  return Math.floor(base + Math.max(melee, range, mage));
}
function raise(S, s, l){
  const t = xpFor(l), before = S.xp[s];
  if(t > before){ S.xp[s] = t; if(COMBAT_TRAIN.has(s)) S.xp.HITPOINTS += (t - before) / 3; if(s === 'SLAYER') slayerCombat(S, t - before); }
}
/* Slayer tasks train combat too. Slayer XP is the monsters' Hitpoints, so each Slayer XP is about one damage
   dealt: 4 XP in the style used (Magic 2) and 1.33 Hitpoints XP. The backend picks the style (by DPS, biased
   by the plugin's style priorities) and never trains a skill past the plugin's skill limit (-1: never
   trains it; the plugin caps Defence at 1 unless changed). Here: the main style set in Settings first, then
   the others (melee, ranged, magic) once its skills are at their limits; melee XP goes to the lowest of
   Attack, Strength and Defence that is under its limit. Pures never get Defence. Set by the page (opts). */
let SLAYER_CFG = null;
const SLAYER_STYLES = {MELEE:['ATTACK', 'STRENGTH', 'DEFENCE'], RANGED:['RANGED'], MAGIC:['MAGIC']};
function setSlayerCfg(c){ SLAYER_CFG = c; }
function slayerCombat(S, d){
  const c = SLAYER_CFG;
  if(!c || !c.on || !(d > 0)) return;
  const cap = s => { const l = c.lim[s]; return (s === 'DEFENCE' && c.defPure) || l == null || l < 1 ? 0 : l >= 100 ? 2e8 : xpFor(Math.min(99, l)); };
  let dmg = d;
  const order = [c.style, ...Object.keys(SLAYER_STYLES).filter(x => x !== c.style)];
  for(const st of order){
    if(!SLAYER_STYLES[st]) continue;
    const per = st === 'MAGIC' ? 2 : 4, step = Math.max(5000, d * per / 40);
    for(let g = 0; dmg > 0.5 && g < 400; g++){
      const room = SLAYER_STYLES[st].filter(s => S.xp[s] < cap(s));
      if(!room.length) break;
      const s = room.reduce((a, b) => S.xp[b] < S.xp[a] ? b : a);
      const next = Math.min(...room.filter(x => x !== s).map(x => S.xp[x]).filter(x => x > S.xp[s]), Infinity);
      const give = Math.min(dmg * per, cap(s) - S.xp[s], Math.max(next - S.xp[s], step));
      S.xp[s] += give; dmg -= give / per;
    }
    if(dmg <= 0.5) break;
  }
  S.xp.HITPOINTS = Math.min(2e8, S.xp.HITPOINTS + d * 4 / 3);
}
const slayerTrainsCombat = () => !!(SLAYER_CFG && SLAYER_CFG.on);
function applyStarter(S){
  STARTER.quests.forEach(id => { const k = 'QUEST:' + id; if(!S.done.has(k)){ S.done.add(k); S.qp += (DB[k] ? DB[k].qp : 0); } });
  /* levels are floors; the starter's quests may give more XP than the floor (RFD Goblins: 1,000 Farming) */
  const qx = {};
  STARTER.quests.forEach(id => { const e = DB['QUEST:' + id]; if(e) Object.entries(e.xp).forEach(([s, x]) => qx[s] = (qx[s] || 0) + x); });
  Object.entries(STARTER.levels).forEach(([s, l]) => { S.xp[s] = Math.max(S.xp[s], XP[l], qx[s] || 0); });
  S.done.add('IRON_STARTER_PART1');
}

/* ---------------- Parsing ---------------- */
function parseRaw(raw){
  const r = (raw || '').trim();
  const U = r.toUpperCase();
  const parts = U.split(':');
  if(U === 'IRON_STARTER_PART1') return {kind:'STARTER', key:'IRON_STARTER_PART1', entry:DB.IRON_STARTER_PART1, raw:r};
  if(DB[U] && DB[U].type === 'ACTIVITY' && U.startsWith('SKILL:')) return {kind:'ACTIVITY', key:U, entry:DB[U], raw:r, group:DB[U].group};
  if(parts[0] === 'QUEST' || parts[0] === 'DIARY' || parts[0] === 'MILESTONE'){
    let id = parts[1] || '';
    if(QUEST_ALIAS[id]) id = QUEST_ALIAS[id];
    const key = parts[0] + ':' + id;
    return {kind:parts[0], key, entry:DB[key] || null, raw:r, id, lampSkill:(parts[2] && SKILL_ALIASES[parts[2]]) || null};
  }
  if(parts[0] === 'SKILL'){
    const s = SKILL_ALIASES[parts[1]] || null;
    const l = parseInt(parts[2], 10);
    return {kind:'SKILL', skill:s, level: isNaN(l) ? null : Math.max(1, Math.min(99, l)), raw:r, mod:parts[3] || ''};
  }
  for(let n = parts.length; n >= 1; n--){
    const k = parts.slice(0, n).join(':');
    const e = DB[k];
    if(e && e.type === 'ACTIVITY'){
      const p = {kind:'ACTIVITY', key:k, entry:e, raw:r, group:e.group};
      if(e.skill){
        const lv = parseInt(parts[n], 10);
        if(!isNaN(lv)){
          p.level = Math.max(1, Math.min(99, lv)); p.skill = e.skill; p.methodId = e.method;
          if(k === 'MINIGAME:LIBRARY' && parts[n + 1] === 'RC'){ p.skill = 'RUNECRAFT'; p.methodId = 'LIB_RC'; }
        }
      }
      return p;
    }
  }
  if(!U.includes(':')) return {kind:'HEADER', raw:r};
  return {kind:'OTHER', raw:r};
}

/* ---------------- Requirements ---------------- */
function mergedReqs(e, o){
  const out = {};
  const add = (obj, rec) => Object.entries(obj || {}).forEach(([k, v]) => {
    if(!out[k] || v > out[k].v) out[k] = {v, rec};
  });
  add(e.req, false);
  if(o.mode === 'iron') add(e.ireq, false);
  /* the bot does most quest fights with magic; a melee-only fight (Holy Grail: Excalibur, Shadow of
     the Storm: Silverlight) needs its melee levels first, on every account */
  if(e.melee) add(e.melee, false);
  /* a recommended Prayer level (43 for Protect from Melee) is always required: the quest waits for it */
  const pr = Math.max((e.rec || {}).PRAYER || 0, o.mode === 'iron' ? (e.irec || {}).PRAYER || 0 : 0);
  if(pr) add({PRAYER:pr}, false);
  /* recommended levels a quest's boss needs (Song of the Elves: Magic 80, Prayer 43) are required on every account */
  (e.recReq || []).forEach(k => { if((e.rec || {})[k]) add({[k]:e.rec[k]}, false); });
  if(o.enforceRec || o.showRec){ add(e.rec, true); if(o.mode === 'iron') add(e.irec, true); }
  return out;
}
/* Returns a list of unmet requirements. Types: skill, qp, cb, sum, pre, any */
function missingReqs(e, S, o){
  const out = [];
  if(!e) return out;
  const m = mergedReqs(e, o);
  for(const [k, {v, rec}] of Object.entries(m)){
    if(k === 'QP'){ if(S.qp < v) out.push({t:'qp', need:v, have:S.qp, rec}); }
    else if(k === 'CB'){ const c = combatLevel(S); if(c < v) out.push({t:'cb', need:v, have:c, rec}); }
    else if(k === 'ATTSTR'){ const h = lvl(S,'ATTACK') + lvl(S,'STRENGTH'); if(h < v) out.push({t:'sum', need:v, have:h, rec}); }
    else if(SKILLS.includes(k)){ const h = lvl(S, k); if(h < v) out.push({t:'skill', skill:k, need:v, have:h, rec}); }
  }
  for(const p of e.pre) if(!S.done.has(p)) out.push({t:'pre', key:p});
  if(o.mode === 'iron') for(const p of (e.ipre || [])) if(!S.done.has(p)) out.push({t:'pre', key:p});
  if(e.any){ const [n, list] = e.any; const have = list.filter(k => S.done.has(k)).length; if(have < n) out.push({t:'any', n, have, list}); }
  return out;
}

/* ---------------- Methods and time ---------------- */
function methRate(m, o){ return o.mode === 'iron' ? m.irate : m.rate; }
function methLabel(m, o){ return (o.mode === 'iron' && m.ilabel) ? m.ilabel : m.label; }
/* XP an ironman can get from banked items with a stock-limited method: gold bars at the Blast Furnace
   give 22.5 XP each, 56.2 with goldsmith gauntlets (Family Crest); banked blessed bone shards 5 each */
function stockXp(m, S){
  if(!m.stock || !S.items) return 0;
  const per = m.stockPer || (S.done.has('QUEST:FAMILY_CREST') ? 56.2 : 22.5);
  return Math.floor(S.items[m.stock.toLowerCase()] || 0) * per;
}
/* Highest level the banked ore takes the skill to */
function stockLevel(m, S){ return lvlOf(S.xp[m.skill] + stockXp(m, S)); }
/* planning keeps some stock in reserve, so later changes to the list (gathers, coin chunks) never
   leave a chunk short */
function stockLevelSafe(m, S){ return lvlOf(S.xp[m.skill] + stockXp(m, S) * 0.85); }
function methodUsable(m, l, S, o, ignoreQuests){
  if(!(m.from <= l && l < m.to)) return false;
  if(!methRate(m, o)) return false;
  if(m.stock && o.mode === 'iron' && stockLevel(m, S) <= lvl(S, m.skill)) return false;
  if(m.ifallback && o.mode === 'iron' && o.farmRoute !== false && o.farmRuns !== false) return false;
  for(const [k, v] of Object.entries(m.req)) if(lvl(S, k) < v) return false;
  if(!ignoreQuests && m.pre.some(p => !S.done.has(p))) return false;
  return true;
}
/* Alternatives are only picked for variety; 'main' alternatives are the default on ironmen */
function isAlt(m, o){ return m.alt === true || (m.alt === 'main' && o.mode !== 'iron'); }
/* plainOnly: only methods a plain SKILL:X task uses (minigame methods need their own task string) */
/* Ironmen take a gp-free method over one that needs gp whenever one is usable, even if slower */
function methodBetter(m, best, o){
  if(!best) return true;
  if(o.mode === 'iron' && m.gp !== best.gp) return !m.gp;
  /* ironman-preferred methods (Motherlode Mine banks ores) win over faster ones that bank nothing */
  if(o.mode === 'iron' && m.ipref !== best.ipref) return m.ipref;
  return methRate(m, o) > methRate(best, o);
}
function bestMethod(s, l, S, o, ignoreQuests, plainOnly, noStock){
  let best = null;
  for(const m of (METHODS[s] || [])){
    if(isAlt(m, o) || noStock && m.stock) continue;
    if(plainOnly && m.raw) continue;
    if(!methodUsable(m, l, S, o, ignoreQuests)) continue;
    if(methodBetter(m, best, o)) best = m;
  }
  return best;
}
function trainMinutes(S, s, target, o, methodId){
  const cur = S.xp[s], goal = xpFor(target);
  if(goal <= cur) return 0;
  let t = 0;
  for(let l = lvlOf(cur); l < target; l++){
    const lo = Math.max(cur, XP[l]), hi = XP[l + 1];
    if(hi <= lo) continue;
    let m = methodId ? methodById(methodId, l) : bestMethod(s, l, S, o, false, true);
    /* banked stock only covers the levels it reaches */
    if(!methodId && m && m.stock && o.mode === 'iron' && l >= stockLevel(m, S)) m = bestMethod(s, l, S, o, false, true, true);
    const r = m ? methRate(m, o) : 0;
    if(!r) return Infinity;
    t += (hi - lo) / r * 60;
  }
  return t;
}
function entryMinutes(e, o){
  if(!e) return 0;
  if(e.type === 'ACTIVITY') return 0;
  const base = LEN_MIN[e.len] || 30;
  return Math.round(base * (o.mode === 'iron' ? 1.3 : 1));
}
function taskMinutes(S, p, o){
  if(p.kind === 'QUEST' || p.kind === 'DIARY' || p.kind === 'MILESTONE'){
    if(!p.entry || S.done.has(p.key)) return 0;
    return entryMinutes(p.entry, o);
  }
  if(p.kind === 'STARTER') return S.done.has('IRON_STARTER_PART1') ? 0 : 600;
  if(p.key === 'ACQUIRE' && typeof acquireMinutes === 'function') return acquireMinutes(S, p.raw);
  if((p.kind === 'SKILL' || p.kind === 'ACTIVITY') && p.skill && p.level) return trainMinutes(S, p.skill, p.level, o, p.methodId);
  return 0;
}
function applyTask(S, p){
  switch(p.kind){
    case 'STARTER': applyStarter(S); break;
    case 'QUEST': case 'DIARY': case 'MILESTONE':
      if(p.entry && !S.done.has(p.key)){
        S.done.add(p.key); S.qp += p.entry.qp || 0;
        for(const [s, x] of Object.entries(p.entry.xp)) S.xp[s] += x;
        if(p.lampSkill){ const g = lampGain(p.entry, p.lampSkill, S); if(g) S.xp[p.lampSkill] += g; }
        if(p.kind === 'QUEST' && typeof consumeQuestItems === 'function') consumeQuestItems(S, p.entry);
      }
      break;
    case 'ACTIVITY':
      S.done.add(p.key);
      if(BG_RATES[p.key]){ if(!S.bg) S.bg = {}; S.bg[p.key] = {target:parseInt(p.raw.split(':')[2], 10) || 99}; }
      if(p.skill && p.level && p.methodId === 'MLM' && typeof mlmOres === 'function') mlmOres(S, p.level);
      if(p.skill && p.level && p.methodId === 'VALE' && lvl(S, p.skill) < p.level && typeof consumeVale === 'function') consumeVale(S, p.level);
      if(p.skill && p.level) raise(S, p.skill, p.level);
      if(p.key === 'ACQUIRE' && typeof acquireXp === 'function') acquireXp(S, p.raw);
      break;
    case 'SKILL':
      if(p.skill === 'THIEVING' && p.level && typeof valuablesShards === 'function') valuablesShards(S, p.level);
      if(p.skill && p.level && lvl(S, p.skill) < p.level && typeof consumeTraining === 'function') consumeTraining(S, p.skill, xpFor(p.level) - S.xp[p.skill]);
      if(p.skill && p.level) raise(S, p.skill, p.level);
      break;
  }
}

/* ---------------- Guide order ---------------- */
const GUIDE_IDX = {iron:{}, main:{}};
GUIDE_IRON.forEach((k, i) => GUIDE_IDX.iron[normKey(k)] = i);
GUIDE_MAIN.forEach((k, i) => GUIDE_IDX.main[normKey(k)] = i);
const GUIDE_FALLBACK = {iron:{}, main:{}};
function guideIdx(k, mode){
  const g = GUIDE_IDX[mode];
  if(k in g) return g[k];
  const f = GUIDE_FALLBACK[mode];
  if(k in f) return f[k];
  f[k] = 400;
  const e = DB[k];
  if(e && e.pre.length) f[k] = Math.max(...e.pre.map(p => guideIdx(p, mode))) + 0.5;
  return f[k];
}

/* ---------------- Simulation ---------------- */
/* a task that trains a skill to a level and does nothing once it is reached: SKILL tasks and training
   minigames (Arceuus Library, Wintertodt...) */
const levelTask = p => p.kind === 'SKILL' || (p.kind === 'ACTIVITY' && /^MINIGAME:/.test(p.key || '') && !!p.methodId && !!p.level);
function simulate(tasks, start, o){
  const S = cloneState(start);
  S.gp = o.mode !== 'iron';
  const rows = [], states = [];
  let total = 0, training = 0, issues = 0, warns = 0, untimed = 0;
  const seen = new Map();
  tasks.forEach(t => {
    states.push(cloneState(S));
    const p = parseRaw(t.raw);
    const row = {p, issues:[], warns:[], redundant:'', minutes:0, dup:false};
    const ku = t.raw.trim().toUpperCase();
    if(seen.has(ku) && !ku.startsWith('ACQUIRE:')) row.dup = true;   /* the same gather task may repeat before several quests */
    seen.set(ku, true);
    if(p.entry && p.kind !== 'STARTER'){
      if((p.kind === 'QUEST' || p.kind === 'DIARY' || p.kind === 'MILESTONE') && S.done.has(p.key)) row.redundant = 'Already completed earlier';
      else {
        const miss = missingReqs(p.entry, S, Object.assign({}, o, {showRec:true}));
        row.issues = miss.filter(m => !m.rec);
        row.warns = miss.filter(m => m.rec);
      }
    } else if(p.kind === 'STARTER' && S.done.has('IRON_STARTER_PART1')) row.redundant = 'Starter already applied';
    /* a gather the account can't do yet at this point (oak logs below 15 Woodcutting) */
    if(p.key === 'ACQUIRE' && typeof acquireBlocked === 'function')
      for(const x of acquireBlocked(p.raw, S)) row.issues.push({t:'text', text:x.never ? `The bot's ACQUIRE can't get ${x.item}: ${x.never}. Remove this task (the quest gets it itself)` : `Can't gather ${x.item} yet: needs ${x.needs}`});
    if(p.skill && p.level){
      const cur = lvl(S, p.skill);
      if(cur >= p.level){ if(levelTask(p)) row.redundant = `Already level ${cur}`; }
      else {
        if(p.kind === 'SKILL' && COMBAT_TRAIN.has(p.skill) === false && !METHODS[p.skill].length)
          row.issues.push({t:'text', text:'No supported training method for this skill'});
        const plain = p.kind === 'SKILL';
        const best = bestMethod(p.skill, cur, S, o, false, plain), any = bestMethod(p.skill, cur, S, o, true, plain);
        if(!p.methodId && !best){
          const zero = (METHODS[p.skill] || []).find(m => m.from <= cur && cur < m.to && m.unlock.length);
          if(zero) row.issues.push({t:'text', text:`No training method below ${zero.to}: use ${unlockKeys(zero, o).map(k => DB[k].name).join(' / ')}`});
          else if(any) row.issues.push({t:'text', text:`Needs ${any.pre.filter(k => !S.done.has(k)).map(k => DB[k].name).join(', ')} for ${any.label}`});
          else if(METHODS[p.skill] && METHODS[p.skill].length) row.issues.push({t:'text', text:'No supported training method at this level'});
        } else if(!p.methodId && best && any && any !== best && methRate(any, o) > methRate(best, o) * 1.25){
          row.warns.push({t:'text', text:`Faster with ${any.pre.filter(k => !S.done.has(k)).map(k => DB[k].name).join(', ')} (${any.label})`});
        }
        /* a minigame task string would train this faster */
        if(plain){
          const mg = bestMethod(p.skill, cur, S, o);
          const gpFree = o.mode === 'iron' && best && best.gp && mg && !mg.gp;
          if(mg && mg.raw && (!best || gpFree || methRate(mg, o) > methRate(best, o) * 1.25))
            row.warns.push({t:'text', text:`${gpFree ? 'No-gp method' : 'Faster'}: ${mg.raw.replace('{L}', p.level)} (${mg.label}); Optimize will switch it`});
          else if(o.mode === 'iron' && best && best.isuffix && ':' + p.mod !== best.isuffix)
            row.warns.push({t:'text', text:`Add ${best.isuffix} to use the ${best.label.toLowerCase()} (no gp); Optimize will add it`});
        }
        if(p.methodId){
          const mm = METHOD_BY_ID[p.methodId];
          if(mm && mm.pre.some(k => !S.done.has(k))) row.issues.push(...mm.pre.filter(k => !S.done.has(k)).map(k => ({t:'pre', key:k})));
        }
      }
    }
    /* Canifis rooftop (40-50 Agility) has a high ban rate: warn on any Agility task that trains there */
    if(p.kind === 'SKILL' && p.skill === 'AGILITY' && p.level && !row.redundant){
      const a0 = Math.max(lvl(S, 'AGILITY'), 40), a1 = Math.min(p.level, 50);
      for(let l = a0; l < a1; l++){
        const bm = bestMethod('AGILITY', l, S, o);
        if(!bm || bm.label !== 'Canifis rooftop') continue;
        row.warns.push({t:'text', text:`Trains Agility ${a0}-${a1} at Canifis rooftop: a closely watched course with a high ban rate. Quests that give Agility XP can cover it instead (Optimize, with "Quest past Canifis rooftop" on in Planner settings)`});
        break;
      }
    }
    if(o.mode === 'iron' && p.entry && p.entry.noIron && !row.redundant) row.issues.push({t:'text', text:'Not possible on an ironman: imp beads only drop from imps'});
    if(o.defPure){
      const pureMsg = text => row.issues.push({t:'text', text});
      if(p.entry && p.kind !== 'STARTER' && !row.redundant){
        if((p.entry.xp.DEFENCE || 0) > 0) pureMsg(`Gives ${p.entry.xp.DEFENCE.toLocaleString()} Defence XP (pure)`);
        else if(pureBad(p.entry)) pureMsg('Needs Defence above 1 (pure)');
      }
      if(p.skill === 'DEFENCE') pureMsg('Trains Defence (pure)');
      if(p.lampSkill === 'DEFENCE') pureMsg('Lamp XP on Defence (pure)');
      if(/:(DEFENCE|DEF)\s*$/.test(p.raw.toUpperCase()) && p.kind !== 'SKILL' && p.key !== 'ACQUIRE' && p.lampSkill !== 'DEFENCE') pureMsg('Uses the Defence combat style (pure)');
      if(p.kind === 'QUEST' && p.key === 'QUEST:MONKEY_MADNESS_I' && /TAKEXP/i.test(p.raw)) pureMsg('Monkey Madness I XP reward can include Defence (pure)');
    }
    row.minutes = taskMinutes(S, p, o);
    if(!isFinite(row.minutes)){
      row.minutes = 0; untimed++;
      if(p.skill && p.level && !row.issues.length && !p.methodId){
        for(let l = lvl(S, p.skill); l < p.level; l++){
          if(bestMethod(p.skill, l, S, o)) continue;
          const any = bestMethod(p.skill, l, S, o, true);
          const need = any ? any.pre.filter(k => !S.done.has(k)).map(k => DB[k].name) : [];
          row.issues.push({t:'text', text: need.length ? `Needs ${need.join(', ')} to train past ${l} (${any.label})` : `No supported method past level ${l}`});
          break;
        }
      }
    }
    if(p.skill && p.level) training += row.minutes;
    if(p.skill && p.level && o.capMin && row.minutes > o.capMin * 1.05 + 1){
      row.warns.push({t:'text', text: p.level - lvl(S, p.skill) <= 1
        ? 'This single level takes longer than the max task length'
        : 'Longer than the max task length; Optimize will split it'});
    }
    total += row.minutes;
    if(row.issues.length) issues++;
    if(row.warns.length) warns++;
    applyTask(S, p);
    tickBg(S, row.minutes);
    rows.push(row);
  });
  return {rows, states, end:S, total, training, issues, warns, untimed};
}

/* ---------------- Milestones ---------------- */
function milestoneAt(s, l){ const m = MILESTONES[s]; return m && m[l] ? m[l] : null; }
function nextMilestone(s, l){
  const m = MILESTONES[s] || {};
  let best = null;
  for(const k of Object.keys(m)){ const v = +k; if(v > l && (best === null || v < best)) best = v; }
  return best === null ? null : {lvl:best, label:m[best]};
}

/* Minutes to reach a requirement level, for deciding whether a quest is worth doing.
   Unlike trainMinutes it never gives up: Hitpoints come from Attack/Strength training (3 XP per
   Hitpoints XP), and levels with no method yet count the quests that unlock training (Witch's Potion
   and Imp Catcher for Magic, Druidic Ritual for Herblore, Plague City for Construction ...). */
function reqTrainMinutes(S, s, target, o){
  if(lvl(S, s) >= target) return 0;
  if(s === 'HITPOINTS'){
    const m = bestMethod('STRENGTH', lvl(S, 'STRENGTH'), S, o);
    const r = m ? methRate(m, o) : 8000;
    return (xpFor(target) - S.xp.HITPOINTS) * 3 / r * 60;
  }
  const T = cloneState(S);
  let extra = 0;
  /* ironman Herblore needs banked herbs: cost it as if they were there, times 3 for collecting them */
  let factor = 1;
  if(o.mode === 'iron' && s === 'HERBLORE'){ T.items = Object.assign({}, T.items, {herbs:1e9}); factor = 3; }
  for(let guard = 0; guard < 6; guard++){
    const t = trainMinutes(T, s, target, o) * factor;
    if(isFinite(t)) return t + extra;
    /* find the first level with no usable method and the quests that would fix it */
    let l = lvl(T, s);
    while(l < target && bestMethod(s, l, T, o, false, true)) l++;
    const zero = (METHODS[s] || []).find(m => m.from <= l && l < m.to && m.unlock.length);
    const any = bestMethod(s, l, T, o, true, true);
    const keys = zero ? unlockKeys(zero, o) : any ? any.pre : [];
    const todo = keys.filter(k => !T.done.has(k));
    if(!todo.length) return Infinity;
    /* unlock quests' lamps go on the skill being unlocked when they can (Client of Kourend for Magic) */
    todo.forEach(k => { extra += entryMinutes(DB[k], o); applyTask(T, parseRaw(lampGainFor(DB[k], s, T, o) > 0 ? lampRaw(DB[k], s) : DB[k].raw)); });
  }
  return Infinity;
}
/* How much of the requirement training a quest causes counts against it: the levels are
   permanent progress the account needs later anyway */
const REQ_TRAIN_WEIGHT = 0.5;

/* ---------------- Planner ----------------
   Builds an ordered task list that reaches the requested targets.
   Strategy:
     1. Collect every prerequisite quest of the targets.
     2. Repeatedly do the ready quest that comes first in the wiki optimal order.
     3. When nothing is ready, look at the next blocked quest:
        - quest points short: add filler quests in optimal order
        - skills short: first do quests whose XP rewards cover the gap
          (when the time saved outweighs the quest), then train the rest
     4. Training is split at gear and method milestones and capped per task. */
function createPlanner(start, o){
  const S = cloneState(start);
  S.gp = o.mode !== 'iron';
  const out = [];
  const rng = o.rng || Math.random;
  const J = [0, 3, 7, 12][o.variety || 0];
  const jit = {};
  const unlockTried = new Set();
  const unlockTries = new Map();
  const bonusKeys = new Set();   /* quests added for their XP: resolved before the quest that wanted it */
  const rawFor = {};             /* task string overrides, e.g. lamp skill suffix */
  const P = {S, out, minutes:0, notes:[], skipped:new Map()};
  const pri = k => { if(!(k in jit)) jit[k] = J ? rng() * J : 0; return guideIdx(k, o.mode) + jit[k]; };
  const byPri = (a, b) => pri(a) - pri(b);

  function emit(raw, why){
    const p = parseRaw(raw);
    const m = taskMinutes(S, p, o);
    P.minutes += isFinite(m) ? m : 0;
    applyTask(S, p);
    tickBg(S, isFinite(m) ? m : 0);
    out.push({raw, why: why || ''});
    if(o.onEmit) o.onEmit(p, P);
    if(o.mode === 'iron' && o.farmRuns && !settingUp && !runsOn() && lvl(S, 'FARMING') >= 22 && S.done.has('QUEST:BONE_VOYAGE'))
      startRuns('Farm runs start as soon as the account can do them');
  }
  /* ---- Repeating farm runs ----
     Ironmen need seeds (Wintertodt supply crates) and super compost (compost runs: Bone Voyage and
     22 Farming) before herb and tree runs. */
  let settingUp = false;
  const runsOn = () => !!(S.bg && (S.bg['REPEATING:HERB_RUNS'] || S.bg['REPEATING:TREE_RUNS']));
  const RUNS_WHY = 'Farm runs: ';
  function startRuns(why){
    if(settingUp || runsOn()) return false;
    settingUp = true;
    try {
      if(o.mode === 'iron'){
        if(lvl(S, 'FARMING') < 22) return false;
        if(!S.done.has('QUEST:BONE_VOYAGE')){ if(excluded('QUEST:BONE_VOYAGE')) return false; achieve([{key:'QUEST:BONE_VOYAGE', why:RUNS_WHY + 'Bone Voyage for compost runs (super compost)'}]); }
        if(!S.done.has('MINIGAME:WINTERTODT')){
          const fm = lvl(S, 'FIREMAKING');
          P.addActivity('MINIGAME:WINTERTODT', `MINIGAME:WINTERTODT:${Math.max(60, fm + 1)}`, RUNS_WHY + 'Wintertodt supply crates for herb and tree seeds');
        }
        if(!S.done.has('QUEST:BONE_VOYAGE') || !S.done.has('MINIGAME:WINTERTODT')) return false;
        emit('REPEATING:COMPOST_RUNS', RUNS_WHY + 'super compost for herb and tree patches (' + why.toLowerCase() + ')');
      }
      const f = lvl(S, 'FARMING');
      if(f >= 9) emit('REPEATING:HERB_RUNS:99', RUNS_WHY + 'herb runs between tasks (background Farming XP)');
      if(f >= 15) emit('REPEATING:TREE_RUNS:99', RUNS_WHY + 'tree runs between tasks (background Farming XP)');
      return runsOn();
    } finally { settingUp = false; }
  }
  P.startRuns = startRuns;
  /* mains: herb and tree runs (bought saplings) up to Farming T */
  function mainRuns(T){
    emit(`REPEATING:HERB_RUNS:${T}`, RUNS_WHY + `herb runs to ${T} Farming between tasks (background Farming XP)`);
    emit(`REPEATING:TREE_RUNS:${T}`, RUNS_WHY + `tree, fruit tree and hardwood runs to ${T} Farming, bought saplings (background Farming XP)`);
  }
  /* Farming needed above what quests give: switch the runs on, then let them earn the XP. A goal level
     (bgOk) is left to the runs; a quest that needs the level now gets Wintertodt while they catch up
     (more seeds, Firemaking XP). */
  function farmRunsStep(s, cur, T, bgOk){
    if(s !== 'FARMING') return null;
    /* mains: bagged plants to 36, then herb and tree runs (bought saplings) up to the level the plan needs;
       a wait left over is filled with useful training, never Wintertodt (Firemaking is no use here) */
    if(o.mode !== 'iron'){
      if(cur < 36) return null;
      if(!bgRate(S, 'FARMING')){ mainRuns(T); if(lvl(S, s) >= T) return {skip:true}; }
      if(bgOk) return {stall:true};
      const r = bgRate(S, 'FARMING');
      if(!r) return {stall:true};
      const hours = (xpFor(T) - S.xp.FARMING) / r;
      return waitFiller(S, o, hours * 60, `While farm runs earn ${T} Farming (about ${Math.ceil(hours)}h of runs left)`) || {stall:true};
    }
    if(cur < 36 && (!o.farmRoute || !o.farmRuns)) return null;   /* bagged plants */
    if(!runsOn()){
      if(o.mode === 'iron' && !o.farmRuns) return {stall:true};
      startRuns('Farming needed');
      if(!runsOn()) return {stall:true};
      if(lvl(S, s) >= T) return {skip:true};
    }
    if(bgOk) return {stall:true};
    const r = bgRate(S, 'FARMING');
    const fm = lvl(S, 'FIREMAKING');
    if(!r || fm >= 99) return {stall:true};
    /* Wintertodt needs 50 Firemaking: train it first (the runs keep earning meanwhile) */
    if(fm < 50) return skillChunk('FIREMAKING', 50, `Firemaking 50 for Wintertodt while farm runs earn ${T} Farming`);
    const hours = (xpFor(T) - S.xp.FARMING) / r;
    const wt = methodById('WT', fm), rate = wt ? methRate(wt, o) : 0;
    if(!rate) return {stall:true};
    const want = Math.min(hours * 60, o.capMin || 120);
    let b = fm + 1;
    while(b < 99 && (xpFor(b) - S.xp.FIREMAKING) / rate * 60 < want) b++;
    return {raw:`MINIGAME:WINTERTODT:${b}`, why:`Wintertodt while farm runs earn ${T} Farming (about ${Math.ceil(hours)}h of runs left): more seeds`};
  }
  P.emit = emit;
  /* Ironman Prayer from 30: blessed bone shards banked from stealing valuables (statuettes). Short of
     them, stealing valuables comes first, enough Thieving for the shards (and coins) the Prayer needs */
  function shardStep(s, cur, T){
    if(s !== 'PRAYER' || o.mode !== 'iron' || cur < 30) return null;
    const m = METHODS.PRAYER.find(x => x.stock && x.from <= cur && cur < x.to);
    if(!m || stockLevelSafe(m, S) > cur) return null;
    /* Prayer from quests first (the user's rule: quests to 43): any quest that gives Prayer XP or a
       Prayer lamp and can be done right now with no training */
    if(cur < prayerTop(o)){
      let best = null;
      /* a Prayer quest already in this plan comes first (it is done anyway): Holy Grail, One Small Favour */
      for(const k of planned){
        const e = DB[k];
        if(!e || e.type !== 'QUEST' || S.done.has(k) || excluded(k) || unlockTried.has(k)) continue;
        const gain = (e.xp.PRAYER || 0) + lampGainFor(e, 'PRAYER', S, o);
        if(gain <= 0 || (best && gain <= best.gain)) continue;
        let need = 0, herb = 0;
        for(const x of closure(k, '', new Map()).keys()) if(!S.done.has(x) && DB[x]){ const r = mergedReqs(DB[x], o); need = Math.max(need, (r.PRAYER || {}).v || 0); if(r.HERBLORE && !r.HERBLORE.rec) herb = Math.max(herb, r.HERBLORE.v); }
        if(need > cur || herb > Math.max(lvl(S, 'HERBLORE'), HERB_QUEST_LEVEL)) continue;
        best = {k, gain};
      }
      if(!best) for(const e of Object.values(DB)){
        if(e.type !== 'QUEST' || S.done.has(e.key) || excluded(e.key) || unlockTried.has(e.key)) continue;
        const gain = (e.xp.PRAYER || 0) + lampGainFor(e, 'PRAYER', S, o);
        if(gain <= 0 || (best && gain <= best.gain)) continue;
        let ok = true;
        for(const x of closure(e.key, '', new Map()).keys()) if(!S.done.has(x) && (excluded(x) || missingReqs(DB[x], S, o).some(q => !q.rec && q.t !== 'pre'))){ ok = false; break; }
        if(ok) best = {k:e.key, gain};
      }
      /* then quests whose requirements need training, when that takes less time than stealing the
         same Prayer XP in shards (37.5 Thieving XP per Prayer XP) */
      if(!best && typeof SHARDS_PER_THIEVING_XP !== 'undefined'){
        const th = bestMethod('THIEVING', Math.max(50, lvl(S, 'THIEVING')), S, o, true);
        const thRate = th ? methRate(th, o) : 60000;
        let bestRate = 0;
        for(const e of Object.values(DB)){
          if(e.type !== 'QUEST' || S.done.has(e.key) || excluded(e.key) || unlockTried.has(e.key)) continue;
          const gain = Math.min((e.xp.PRAYER || 0) + lampGainFor(e, 'PRAYER', S, o), xpFor(T) - S.xp.PRAYER);
          if(gain < 1000) continue;
          const need = {}; let mins = 0, bad = false;
          for(const x of closure(e.key, '', new Map()).keys()){
            if(S.done.has(x)) continue;
            if(excluded(x)){ bad = true; break; }
            mins += entryMinutes(DB[x], o);
            for(const [sk, v] of Object.entries(mergedReqs(DB[x], o))) if(SKILLS.includes(sk) && !v.rec) need[sk] = Math.max(need[sk] || 0, v.v);
          }
          if(bad || (need.PRAYER || 0) > cur) continue;
          if(need.HERBLORE > Math.max(lvl(S, 'HERBLORE'), HERB_QUEST_LEVEL)) continue;
          for(const [sk, v] of Object.entries(need)){ const t = reqTrainMinutes(S, sk, v, o); if(!isFinite(t)){ bad = true; break; } mins += t; }
          if(bad) continue;
          const shardMins = gain / m.stockPer / SHARDS_PER_THIEVING_XP / thRate * 60;
          if(mins > shardMins) continue;
          const rate = gain / Math.max(10, mins);
          if(rate > bestRate){ bestRate = rate; best = {k:e.key, gain}; }
        }
      }
      if(best){ unlockTried.add(best.k); return {unlock:[best.k], why:`Prayer toward ${T}: ${best.gain.toLocaleString()} Prayer XP from ${DB[best.k].name} before stealing for shards`}; }
    }
    if(typeof SHARDS_PER_THIEVING_XP === 'undefined' || lvl(S, 'THIEVING') >= 99) return null;
    const goal = Math.min(T, cur + 1 + Math.floor((T - cur) / 2));
    const shards = (xpFor(goal) - S.xp.PRAYER) / m.stockPer / 0.85 - ((S.items || {})[m.stock.toLowerCase()] || 0);
    const thXp = Math.max(S.xp.THIEVING, xpFor(50)) + shards / SHARDS_PER_THIEVING_XP;
    let L = lvlOf(thXp); if(xpFor(L) < thXp) L++;
    L = Math.min(99, Math.max(lvl(S, 'THIEVING') + 1, L));
    return skillChunk('THIEVING', L, `Stealing valuables for blessed bone shards: ${goal} Prayer (about ${Math.ceil(shards)} shards from statuettes)`);
  }
  /* Ironman Herblore: herbs come from herb runs. With none banked, the runs are switched on and
     Wintertodt passes the time while they collect (its supply crates hold herbs too) */
  function herbStep(s, cur, T){
    if(s !== 'HERBLORE' || o.mode !== 'iron' || cur < 3) return null;
    const m = METHODS.HERBLORE.find(x => x.stock && x.from <= cur && cur < x.to);
    if(!m || stockLevelSafe(m, S) > cur) return null;
    if(!runsOn()){
      /* herb runs need 22 Farming first (compost runs): the farming route quests get there */
      if(lvl(S, 'FARMING') < 22 && o.farmRuns){ const f = skillChunk('FARMING', 22, `Farming 22 for herb runs: herbs for ${T} Herblore`); if(f && !f.stall && !f.skip) return f; }
      startRuns('Herblore needs herbs');
      if(!runsOn()) return {stall:true};
    }
    const r = herbRate(S);
    if(!r) return {stall:true};
    const herbs = Math.max(1, (xpFor(Math.min(T, cur + 1)) - S.xp.HERBLORE) / m.stockPer / 0.85 - ((S.items || {}).herbs || 0));
    const hours = herbs / r;
    const f = waitFiller(S, o, hours * 60, `While herb runs bank herbs for ${T} Herblore (about ${Math.ceil(hours * 10) / 10}h of runs)`);
    return f || {stall:true};
  }

  function excluded(k, ignoreCaps){
    const e = DB[k];
    if(!e) return true;
    if(e.partner && !o.partner) return true;
    if(e.noIron && o.mode === 'iron') return true;
    if(o.hardcore && e.wild === 'deep') return true;   /* hardcore ironmen stay out of the deep Wilderness */
    if(o.defPure && pureBad(e)) return true;
    if(o.capLevels && !ignoreCaps){
      const m = mergedReqs(e, o);
      for(const [s, {v}] of Object.entries(m)) if(SKILLS.includes(s) && v > (o.capLevels[s] || 1)) return true;
      if(m.CB && m.CB.v > (o.capCombat || 3)) return true;
    }
    return false;
  }
  P.excluded = excluded;
  /* prerequisite quests, plus ironman-only ones (The Feud's adamant scimitar before Shadow of the Storm) */
  const preOf = e => o.mode === 'iron' && (e.ipre || []).length ? e.pre.concat(e.ipre) : e.pre;
  function preDone(k){
    const e = DB[k];
    if(!e) return true;
    if(preOf(e).some(p => !S.done.has(p))) return false;
    if(e.any){ const [n, list] = e.any; if(list.filter(x => S.done.has(x)).length < n) return false; }
    return true;
  }
  const miss = k => {
    const m = missingReqs(DB[k], S, o).filter(x => x.t !== 'pre' && x.t !== 'any');
    /* Farming earned in the background by farm runs depends on how long the list takes, which later
       steps (lamps, gathers) can shorten a little: a task waiting on it waits for half a level more */
    if(runsOn() && DB[k]){
      const fr = mergedReqs(DB[k], o).FARMING, need = fr && !fr.rec ? fr.v : 0;
      if(need && need < 99 && lvl(S, 'FARMING') >= need && S.xp.FARMING < (xpFor(need) + xpFor(need + 1)) / 2)
        m.push({t:'skill', skill:'FARMING', need, have:lvl(S, 'FARMING'), margin:true});
    }
    if(!o.gatherReqs || typeof gatherNeeds !== 'function') return m;
    for(const g of gatherNeeds(DB[k], S, o)){
      const cur = m.find(x => x.t === 'skill' && x.skill === g.skill);
      if(!cur) m.push(g); else if(g.need > cur.need){ cur.need = g.need; cur.gather = g.gather; }
    }
    return m;
  };
  const isReady = k => preDone(k) && miss(k).length === 0;

  function closure(k, why, acc, parent){
    acc = acc || new Map();
    if(S.done.has(k) || acc.has(k)) return acc;
    const e = DB[k];
    if(!e) return acc;
    acc.set(k, parent ? `Required for ${DB[parent].name}` : why);
    preOf(e).forEach(p => closure(p, why, acc, k));
    if(e.any){
      const [n, list] = e.any;
      let have = list.filter(x => S.done.has(x) || acc.has(x)).length;
      const cand = list.filter(x => !S.done.has(x) && !acc.has(x) && !excluded(x)).sort(byPri);
      for(const c of cand){ if(have >= n) break; closure(c, `Kudos for ${e.name}`, acc, null); acc.set(c, `Kudos for ${e.name}`); have++; }
    }
    return acc;
  }
  P.closure = closure;

  function closureMinutes(keys){
    const acc = new Map();
    keys.forEach(k => closure(k, '', acc));
    let t = 0;
    acc.forEach((_, k) => t += entryMinutes(DB[k], o));
    return {t, acc};
  }

  /* --- Quest XP before training --- */
  function rateFor(s, l){
    if(s === 'HITPOINTS'){ const m = bestMethod('STRENGTH', lvl(S,'STRENGTH'), S, o); return m ? methRate(m, o) / 3 : 5000; }
    const m = bestMethod(s, l, S, o);
    return m ? methRate(m, o) : 0;
  }
  /* Quests worth doing for XP instead of training. `defs` lists every skill the blocked quest (or goal)
     is short on, [{skill, need}], and a quest is valued by the training it saves across all of them
     (Waterfall's Attack AND Strength for Demon Slayer). Counts XP lamps (on the def skill where they save
     the most) and allows quests that still need a little training in other skills when that is cheaper
     overall. The best net saving wins; ties follow the wiki optimal order. */
  function bestBonus(defs, needed){
    const defXp = {};
    defs.forEach(d => { defXp[d.skill] = Math.max(0, xpFor(d.need) - S.xp[d.skill]); });
    const skills = Object.keys(defXp).filter(k => defXp[k] > 0);
    if(!skills.length) return null;
    const saveFor = (sk, use) => {
      if(use <= 0) return 0;
      if(sk === 'HITPOINTS'){ const r = rateFor(sk, lvl(S, sk)); return r > 0 ? use / r * 60 : 999; }
      /* ironmen: Prayer training costs bones the hours don't show, so Prayer from quests and lamps
         (One Small Favour's 20,000 after Holy Grail) counts three times toward 43 */
      /* ...and Smithing too: smelting is only the Blast Furnace (coins), so Smithing from quests counts extra */
      return xpMinutes(S, sk, use, o) * (o.mode === 'iron' && ((sk === 'PRAYER' && lvl(S, 'PRAYER') < prayerTop(o)) || sk === 'SMITHING') ? PRAYER_VALUE : 1);
    };
    const factor = o.questFactor === undefined ? 0.5 : o.questFactor;
    const cands = [];
    for(const e of Object.values(DB)){
      if(e.type !== 'QUEST' || S.done.has(e.key) || needed.has(e.key) || excluded(e.key, true)) continue;
      /* a quest that itself needs more of the skill than the level wanted is no help reaching it
         (A Kingdom Divided needs 50 Herblore: no use toward 30) */
      { const r = mergedReqs(e, o); if(defs.some(d => r[d.skill] && !r[d.skill].rec && r[d.skill].v > d.need)) continue; }
      let saved = 0;
      const gains = {};
      for(const sk of skills){
        const use = Math.min(e.xp[sk] || 0, defXp[sk]);
        if(use > 0){ saved += saveFor(sk, use); gains[sk] = use; }
      }
      /* lamps: on the short skill where they save the most */
      let lampSkill = null, lampSave = 0, lampUse = 0;
      for(const sk of skills){
        /* no lamps on a skill whose early-level quests (QUEST_ROUTES) are still to do: Slayer 1-18 comes
           from Natural History Quiz, A Porcine of Interest and RFD Mountain Dwarf first */
        if(routeLeft(sk) || sk === 'SLAYER') continue;   /* Slayer: quests, then slayer tasks, never lamps */
        const lx = lampGainFor(e, sk, S, o);
        if(!lx) continue;
        const left = defXp[sk] - (gains[sk] || 0);
        const use = Math.min(lx, left);
        const sv = saveFor(sk, (gains[sk] || 0) + use) - saveFor(sk, gains[sk] || 0);
        if(use > 0 && sv > lampSave){ lampSkill = sk; lampSave = sv; lampUse = use; }
      }
      if(lampSkill){ saved += lampSave; gains[lampSkill] = (gains[lampSkill] || 0) + lampUse; }
      if(saved <= 0) continue;
      const mm = miss(e.key);
      if(mm.some(x => x.t !== 'skill')) continue;
      /* a requirement in a skill we are already short on is fine when it is no higher than the level being
         worked toward and the quest gives no XP in it (Waterfall's 20 Hitpoints for Demon Slayer): that
         level is reached anyway, so it costs nothing extra */
      const sameSkill = mm.filter(x => defXp[x.skill] !== undefined);
      const goalOf = sk => (defs.find(d => d.skill === sk) || {}).need || 0;
      if(sameSkill.some(x => x.need > goalOf(x.skill) || gains[x.skill])) continue;
      let extra = 0, bad = false;
      for(const x of mm){
        if(defXp[x.skill] !== undefined) continue;
        const t = reqTrainMinutes(S, x.skill, x.need, o); if(!isFinite(t)){ bad = true; break; } extra += t * REQ_TRAIN_WEIGHT;
      }
      if(bad) continue;
      let add = [e.key];
      if(!preDone(e.key)){
        if(e.any) continue;
        const pend = e.pre.filter(p => !S.done.has(p));
        if(pend.length > 2 || pend.some(p => !isReady(p) || excluded(p) || needed.has(p))) continue;
        add = pend.concat([e.key]);
      }
      const qmin = add.reduce((t, k) => t + entryMinutes(DB[k], o), 0) + extra;
      if(saved < qmin * factor) continue;
      cands.push({key:e.key, add, gains, lampSkill, net:saved - qmin * factor});
    }
    cands.sort((x, y) => (y.net - x.net) || (pri(x.key) - pri(y.key)));
    return cands[0] || null;
  }
  const gainText = g => Object.entries(g.gains).map(([sk, x]) => `+${Math.round(x).toLocaleString()} ${SKILL_LABEL(sk)}${sk === g.lampSkill ? ' (incl. lamps)' : ''}`).join(', ');

  /* --- Training --- */
  function pickMelee(){
    const a = lvl(S, 'ATTACK'), s = lvl(S, 'STRENGTH');
    if(a === s) return (J && rng() < 0.5) ? 'ATTACK' : 'STRENGTH';
    return a < s ? 'ATTACK' : 'STRENGTH';
  }
  function chooseMethod(s, l){
    const best = bestMethod(s, l, S, o);
    if(!J) return best;
    const pool = (METHODS[s] || []).filter(m => methodUsable(m, l, S, o, false) && (!best || methRate(m, o) >= methRate(best, o) * 0.85)
      && !(o.mode === 'iron' && best && !best.gp && m.gp));
    if(!pool.length) return best;
    return pool[Math.floor(rng() * pool.length)];
  }
  function considerUnlock(s, cur, T){
    const avail = bestMethod(s, cur, S, o);
    if(!avail){
      const zero = (METHODS[s] || []).find(m => m.from <= cur && cur < m.to && m.unlock.length);
      if(zero){
        const all = unlockKeys(zero, o).filter(k => !S.done.has(k) && !unlockTried.has(k) && !excluded(k));
        /* only as many unlock quests as it takes to reach a trainable level: biggest XP first,
           a quest's unfinished prerequisites from the list come with it (Client of Kourend needs X Marks the Spot) */
        /* the only way to these levels: lamps go on this skill whatever the lamp settings say */
        const gain = k => (DB[k].xp[s] || 0) + lampGain(DB[k], s, S);
        const needXp = xpFor(zero.to) - S.xp[s];
        const keys = [];
        let got = 0;
        for(const k of all.slice().sort((a, b) => gain(b) - gain(a))){
          if(got >= needXp) break;
          if(keys.includes(k)) continue;
          for(const p of DB[k].pre) if(all.includes(p) && !keys.includes(p)){ keys.push(p); got += gain(p); }
          keys.push(k); got += gain(k);
        }
        /* keep the planner's prerequisite order */
        keys.sort((a, b) => all.indexOf(a) - all.indexOf(b));
        if(keys.length){
          /* any-skill lamps go on this skill, biggest first, only as many as it takes */
          keys.forEach(k => unlockTried.add(k));
          let left = needXp - keys.reduce((a, k) => a + (DB[k].xp[s] || 0), 0);
          for(const k of keys.slice().sort((a, b) => lampGain(DB[b], s, S) - lampGain(DB[a], s, S))){
            const g = lampGain(DB[k], s, S);
            if(left <= 0 || g <= 0) break;
            rawFor[k] = lampRaw(DB[k], s); left -= g;
          }
          return {keys, why:`Quest XP to unlock ${SKILL_LABEL(s)} training (${LAMP_NEED})`};
        }
        return null;
      }
    }
    const any = bestMethod(s, cur, S, o, true);
    if(!any) return null;
    const pend = any.pre.filter(k => !S.done.has(k));
    if(!pend.length || pend.every(k => unlockTried.has(k)) || pend.some(k => excluded(k))) return null;
    if(avail && o.mode === 'iron' && avail.gp && !any.gp){
      /* gp-free method behind a quest: worth it on an ironman if the unlock is short */
      const {t, acc} = closureMinutes(pend);
      for(const k of acc.keys()) if(excluded(k)) return null;
      if(t > 120) return null;
    } else if(avail){
      if(!o.questUnlock) return null;
      if(methRate(any, o) < methRate(avail, o) * 1.25) return null;
      const lo = Math.max(cur, any.from), hi = Math.min(T, any.to);
      if(hi <= lo) return null;
      const xp = xpFor(hi) - Math.max(S.xp[s], xpFor(lo));
      const saved = xp / methRate(avail, o) * 60 - xp / methRate(any, o) * 60;
      const {t, acc} = closureMinutes(pend);
      for(const k of acc.keys()) if(excluded(k)) return null;
      if(saved < t) return null;
    }
    pend.forEach(k => unlockTried.add(k));
    return {keys:pend, why:`Unlocks ${any.label} for ${SKILL_LABEL(s)}`};
  }
  /* Ironmen only buy the steel tool: don't label levels with tools they won't buy */
  const ironTool = label => o.mode === 'iron' && label && /\b(axe|pickaxe)$/i.test(label) && !/^(Steel|Bronze)/.test(label);
  function chunkLabel(s, b, T, why, meth, methText){
    let ml = milestoneAt(s, b);
    if(ironTool(ml)) ml = null;
    const ml2 = methText || (meth ? methLabel(meth, o) : 'No supported method');
    let goal;
    if(b >= T) goal = ml && !why.includes(ml) ? `${why} (${ml})` : why;
    else if(ml) goal = `${ml} at ${b}`;
    else { const nm = nextMilestone(s, b); goal = nm && nm.lvl <= T && !ironTool(nm.label) ? `Toward ${nm.label} at ${nm.lvl}` : `Toward ${why.replace(/^(Goal|Your goal): /, '')}`; }
    return `${goal} | ${ml2}`;
  }
  /* Ironman farming route: before any Farming training below 34, the next route quest not done yet
     (its prerequisite quests come with it), instead of gp-heavy bagged plants */
  function farmRouteStep(s, cur, T){
    if(s !== 'FARMING' || o.mode !== 'iron' || !o.farmRoute || cur >= FARM_ROUTE_TOP) return null;
    for(const [id, why] of IRON_FARM_ROUTE){
      const k = 'QUEST:' + id;
      if(S.done.has(k) || unlockTried.has(k) || excluded(k, true)) continue;
      /* in order: never skip ahead past a route quest the account can't start yet */
      if((DB[k].req.FARMING || 0) > cur) return null;
      unlockTried.add(k);
      return {unlock:[k], why:ROUTE_FARM_WHY + why};
    }
    return null;
  }
  /* Early levels that quests give faster than training, done in order before any training:
     Fishing below 24: Sea Slug (7,175 Fishing XP; its 30 Firemaking is planned with it, ironmen chop
     their logs a chunk at a time). Slayer below 20: Natural History Quiz, A Porcine of Interest and
     RFD: Freeing the Mountain Dwarf (1,000 Slayer XP each) instead of low-level slayer tasks. */
  function routeLeft(sk){
    const r = QUEST_ROUTES[sk];
    return !!(r && o.questXp && lvl(S, sk) < r.top && r.steps.some(([id]) => { const k = 'QUEST:' + id; return !S.done.has(k) && !unlockTried.has(k) && !excluded(k, true); }));
  }
  /* A route quest is done only when it (with the quests and levels it needs) costs no more than
     ROUTE_FACTOR times the training its XP replaces toward the level wanted: Sea Slug's 30 Firemaking is
     never worth it for 10 Fishing, nor RFD: Freeing the Mountain Dwarf's three quests and 10 Fishing for
     1,000 Slayer XP. When the skill can't be trained at all yet, the quest is always done (Recruitment
     Drive's Herblore for The Dig Site's 10 before an ironman has herbs) */
  const ROUTE_FACTOR = 1.25;
  function questRouteStep(s, cur, T){
    const r = QUEST_ROUTES[s];
    if(!r || !o.questXp || cur >= r.top) return null;
    for(const [id, why] of r.steps){
      const k = 'QUEST:' + id;
      if(S.done.has(k) || unlockTried.has(k) || excluded(k, true)) continue;
      if((DB[k].req[s] || 0) > cur) continue;   /* opens up later (Queen of Thieves at 20 Thieving) */
      if(o.defPure && DB[k].req.CB) continue;     /* pures: no route quest that needs a combat level */
      if(r.lamp && fixedLampSkill(DB[k], o, S) !== s) continue;   /* the quest's lamp must go on this skill */
      const e = DB[k];
      const gain = (e.xp[s] || 0) + (r.lamp ? lampGain(e, s, S) : 0);
      const want = Math.max(0, xpFor(T || r.top) - S.xp[s]);
      const saved = xpMinutes(S, s, Math.min(gain, want), o);
      const cost = questCostFrom(k, s);
      unlockTried.add(k);
      /* no way to train the skill here at all (ironman Herblore before herb runs bank herbs): the quest is
         the only way, whatever it costs */
      const trainable = !!bestMethod(s, cur, S, o);
      if(!isFinite(cost) || (trainable && cost > saved * ROUTE_FACTOR)) continue;
      return {unlock:[k], why};
    }
    return null;
  }
  /* Canifis rooftop (40-50 Agility) is a closely watched course and the plugin's Agility task picks the
     course itself, so before any training there the Agility comes from quests: every quest that gives
     Agility XP (or a lamp that goes on Agility, The Tourist Trap's) and needs no more Agility than the
     account has, even when its other levels or the quests before it still have to be done. With "Quest
     past Canifis rooftop" on (o.skipCanifis) any such quest whose training and earlier quests take up to
     CANIFIS_MAX minutes is done (the levels count toward the rest of the account; Canifis is avoided, not
     timed); off, only when that costs no more than CANIFIS_FACTOR times the Canifis training it saves.
     Cheapest per Agility XP first. */
  const CANIFIS_FACTOR = 4, CANIFIS_MAX = 720;
  /* Minutes a quest really costs from here: it and every quest before it, plus the training of every
     level they need (the XP table counts: 15 to 30 Firemaking is ten times the XP of 1 to 10 Fishing).
     Infinity when one is excluded, needs something other than levels, or needs more of `skill` */
  function questCostFrom(q, skill){
    let mins = 0;
    const need = {};
    for(const x of closure(q, '', new Map()).keys()){
      if(S.done.has(x)) continue;
      if(excluded(x, true)) return Infinity;
      mins += entryMinutes(DB[x], o);
      for(const m of missingReqs(DB[x], S, o)){
        if(m.rec && !o.enforceRec) continue;
        if(m.t === 'pre') continue;
        if(m.t !== 'skill' || m.skill === skill) return Infinity;
        need[m.skill] = Math.max(need[m.skill] || 0, m.need);
      }
    }
    for(const [sk, l] of Object.entries(need)) mins += trainMinutes(S, sk, l, o);
    return mins;
  }
  function canifisQuestStep(s, meth){
    if(s !== 'AGILITY' || !meth || meth.label !== 'Canifis rooftop') return null;
    const cur = lvl(S, 'AGILITY');
    const gainOf = e => (e.xp.AGILITY || 0) + (fixedLampSkill(e, o, S) === 'AGILITY' ? lampGain(e, 'AGILITY', S) : 0);
    const cost = q => questCostFrom(q, 'AGILITY');
    const cands = [];
    for(const e of Object.values(DB)){
      if(e.type !== 'QUEST' || S.done.has(e.key) || unlockTried.has(e.key) || excluded(e.key, true)) continue;
      const g = gainOf(e);
      if(g <= 0 || (mergedReqs(e, o).AGILITY || {v:0}).v > cur) continue;
      const c = cost(e.key);
      if(!isFinite(c) || c > (o.skipCanifis ? CANIFIS_MAX : CANIFIS_FACTOR * xpMinutes(S, 'AGILITY', g, o))) continue;
      cands.push({k:e.key, g, c});
    }
    if(!cands.length) return null;
    cands.sort((a, b) => a.c / a.g - b.c / b.g || pri(a.k) - pri(b.k));
    const {k, g} = cands[0];
    unlockTried.add(k);
    return {unlock:[k], why:`Agility XP instead of training at Canifis rooftop: +${Math.round(g).toLocaleString()} Agility`};
  }
  function skillChunk(s, T, why, forced, bgOk){
    const cur = lvl(S, s);
    if(!forced){ const fr = farmRouteStep(s, cur, T) || questRouteStep(s, cur, T); if(fr) return fr; }
    if(!forced){ const fr = farmRunsStep(s, cur, T, bgOk) || herbStep(s, cur, T) || shardStep(s, cur, T); if(fr) return fr; }
    /* A forced minigame method can't start below its entry level (e.g. Motherlode Mine at 30):
       train normally up to it first */
    if(forced){
      const fm = METHOD_BY_ID[forced];
      const entry = fm ? Math.max(fm.from, ...Object.entries(fm.req).filter(([k]) => k === s).map(([, v]) => v)) : 1;
      if(fm && cur < entry){
        return skillChunk(s, Math.min(T, entry), `${fm.label} needs ${entry} ${SKILL_LABEL(s)}`, null);
      }
    }
    if(!forced){
      const un = considerUnlock(s, cur, T);
      if(un) return {unlock:un.keys, why:un.why};
    }
    const meth = forced ? methodById(forced, cur) : chooseMethod(s, cur);
    if(!forced){ const aq = canifisQuestStep(s, meth); if(aq) return aq; }
    let b = T;
    const nm = nextMilestone(s, cur);
    if(nm && nm.lvl < b) b = nm.lvl;
    if(meth && meth.to > cur && meth.to < b) b = meth.to;
    const stockCap = () => { if(meth && meth.stock && o.mode === 'iron') b = Math.max(cur + 1, Math.min(b, stockLevelSafe(meth, S))); };
    stockCap();
    if(!forced){
      for(const m of (METHODS[s] || [])){
        if(isAlt(m, o) || m.from <= cur || m.from >= b) continue;
        if(meth && !methodBetter(m, meth, o)) continue;
        if(!methRate(m, o) || m.pre.some(p => !S.done.has(p))) continue;
        if(Object.entries(m.req).some(([k, v]) => lvl(S, k) < v)) continue;
        b = m.from;
      }
    }
    const rate = meth ? methRate(meth, o) : 0;
    const cap = o.capMin * (J ? (0.78 + 0.22 * rng()) : 1);
    const mins = l => rate > 0 ? (xpFor(l) - S.xp[s]) / rate * 60 : 0;
    /* Max task is a preference, not a hard limit: the chunk ends at the level closest to it (up to a fifth
       over), and runs on to the end of the range rather than leave a short piece behind */
    if(rate > 0 && mins(b) > cap){
      let l = cur + 1; while(l < b && mins(l + 1) <= cap) l++;
      if(mins(b) <= cap * 1.2) l = b;
      else if(l < b && mins(l + 1) <= cap * 1.2 && mins(l + 1) - cap < cap - mins(l)) l++;
      b = l;
    }
    /* A very short chunk is merged into the next range. A minigame or suffixed method can only
       merge within its own range; a plain SKILL task may run on into the next plain method
       (the backend switches methods by level), timed level by level. */
    let methText = null;
    if(rate > 0 && mins(b) < (o.minChunk || 12) && b < T){
      let nb = T;
      const n2 = nextMilestone(s, b);
      if(n2 && n2.lvl < nb) nb = n2.lvl;
      /* ironman training that uses gathered supplies (logs to burn) keeps each tier its own task, so
         the gathers stay small: logs to 15 Firemaking, then oak logs */
      const fixed = !!(forced || meth.raw || (o.mode === 'iron' && (meth.stock || meth.gp)));
      if(fixed) nb = meth.to > b ? Math.min(nb, meth.to) : b;
      else for(let l = b; l < nb; l++){
        const m2 = bestMethod(s, l, S, o);
        if(!m2 || m2.raw || m2.isuffix !== meth.isuffix){ nb = l; break; }
        /* never run on into Canifis rooftop: its Agility quests come first (canifisQuestStep) */
        if(m2.label === 'Canifis rooftop' && meth.label !== 'Canifis rooftop'){ nb = l; break; }
      }
      const tm = l => fixed ? mins(l) : trainMinutes(S, s, l, o);
      if(nb > b){ if(tm(nb) <= cap) b = nb; else { let l = b; while(l < nb && tm(l + 1) <= cap) l++; b = l; } }
      if(!fixed){
        const endM = bestMethod(s, b - 1, S, o, false, true);
        if(endM && endM !== meth && methLabel(endM, o) !== methLabel(meth, o)) methText = `${methLabel(meth, o)}, then ${methLabel(endM, o)}`;
      }
    }
    stockCap();
    b = Math.max(cur + 1, Math.min(99, b));
    const raw = meth && meth.raw ? meth.raw.replace('{L}', b)
      : `SKILL:${RAW_SKILL(s)}:${b}${o.mode === 'iron' && meth && meth.isuffix ? meth.isuffix : ''}`;
    return {raw, why: chunkLabel(s, b, T, why, meth, methText)};
  }
  function jobDone(j){
    if(j.stalled) return true;
    if(j.special === 'hp') return lvl(S, 'HITPOINTS') >= j.target;
    if(j.special === 'cb') return combatLevel(S) >= j.target;
    if(j.special === 'sum') return lvl(S, 'ATTACK') + lvl(S, 'STRENGTH') >= j.target;
    return lvl(S, j.skill) >= j.target;
  }
  function nextChunk(j){
    if(j.special === 'hp'){
      const s = pickMelee();
      const need = (xpFor(j.target) - S.xp.HITPOINTS) * 3 + 1;
      let T = lvlOf(S.xp[s] + need); if(xpFor(T) < S.xp[s] + need) T++;
      return skillChunk(s, Math.min(99, T), j.why);
    }
    if(j.special === 'cb'){
      const s = pickMelee();
      const C = cloneState(S); let T = lvl(S, s);
      while(T < 99 && combatLevel(C) < j.target){ T++; raise(C, s, T); }
      return skillChunk(s, T, j.why);
    }
    if(j.special === 'sum'){
      const a = lvl(S, 'ATTACK'), st = lvl(S, 'STRENGTH');
      const s = a <= st ? 'ATTACK' : 'STRENGTH';
      return skillChunk(s, Math.min(99, lvl(S, s) + (j.target - a - st)), j.why);
    }
    return skillChunk(j.skill, j.target, j.why, j.forced, j.bgOk);
  }
  function runJob(j){
    const r = nextChunk(j);
    if(r.unlock){
      achieve(r.unlock.map(k => ({key:k, why:r.why})));
      /* a route or unlock quest that didn't get placed (planning nested too deep) can be tried again */
      r.unlock.forEach(k => { if(!S.done.has(k)){ const n = (unlockTries.get(k) || 0) + 1; unlockTries.set(k, n); if(n < 3) unlockTried.delete(k); } });
      return;
    }
    if(r.stall){ j.stalled = true; return; }
    if(r.skip) return;
    emit(r.raw, r.why);
  }
  function trainMany(jobs){
    if(o.defPure) jobs = jobs.filter(j => j.skill !== 'DEFENCE');
    let act = jobs.filter(j => !jobDone(j));
    if(!act.length) return;
    /* with farm runs on, Farming goes last: the other training passes time while the runs earn XP */
    if(runsOn()) act.sort((a, b) => (a.skill === 'FARMING') - (b.skill === 'FARMING'));
    /* ironmen: Herblore last of all, so the herb runs bank herbs while everything else trains */
    if(o.mode === 'iron') act.sort((a, b) => (a.skill === 'HERBLORE') - (b.skill === 'HERBLORE'));
    /* Slayer trains combat (slayerCombat): with combat goals in the same plan, Slayer goes first, so the
       combat training after it only covers what the Slayer tasks didn't */
    const slay = slayerTrainsCombat() && act.find(j => j.skill === 'SLAYER');
    if(slay && act.some(j => j !== slay && (j.special || COMBAT_TRAIN.has(j.skill)))){
      for(let g = 0; !jobDone(slay) && g < 600; g++) runJob(slay);
      act = act.filter(j => !jobDone(j));
      if(!act.length) return;
    }
    let guard = 0;
    if(!J){
      for(const j of act){ while(!jobDone(j) && guard++ < 600) runJob(j); }
      return;
    }
    shuffle(act, rng);
    while(act.length && guard++ < 600){
      for(const j of act){ if(!jobDone(j)) runJob(j); }
      act = act.filter(j => !jobDone(j));
    }
  }
  P.trainMany = trainMany;

  function resolve(k, needed){
    const e = DB[k];
    const m = miss(k);
    const qpM = m.find(x => x.t === 'qp');
    if(qpM){
      const cands = Object.values(DB).filter(x => x.type === 'QUEST' && x.qp > 0 && !S.done.has(x.key) && !needed.has(x.key) && !excluded(x.key));
      const ready = cands.filter(x => isReady(x.key)).sort((a, b) => pri(a.key) - pri(b.key));
      if(ready.length){ needed.set(ready[0].key, `Quest points for ${e.name} (${S.qp}/${qpM.need})`); return true; }
      const nxt = cands.filter(x => { const c = closure(x.key, '', new Map()); for(const kk of c.keys()) if(excluded(kk)) return false; return true; })
        .sort((a, b) => pri(a.key) - pri(b.key))[0];
      if(nxt){ closure(nxt.key, `Quest points for ${e.name} (${S.qp}/${qpM.need})`, needed); return true; }
    }
    const sk = m.filter(x => x.t === 'skill' || x.t === 'cb' || x.t === 'sum');
    if(!sk.length) return false;
    /* ironmen short of Prayer: a quest already in the plan that gives Prayer XP or lamps (One Small Favour
       after Holy Grail) is done now, before any Prayer training */
    if(o.mode === 'iron' && depth <= 1 && sk.some(x => x.t === 'skill' && x.skill === 'PRAYER') && lvl(S, 'PRAYER') < prayerTop(o)){
      let best = null;
      /* quests already in the plan first; then any other quest that gives Prayer XP or lamps when it and
         every quest it needs can be done right now with no training (A Tail of Two Cats after Icthlarin's
         Little Helper) */
      /* ironmen: a quest (or one it needs) wanting Herblore past what quests and banked herbs reach
         waits for the herb runs: never pulled forward for Prayer */
      const herbWaitFor = q => {
        if(lvl(S, 'HERBLORE') >= 99) return false;
        let h = 0;
        for(const x of closure(q, '', new Map()).keys()) if(!S.done.has(x) && DB[x]){ const r = mergedReqs(DB[x], o).HERBLORE; if(r && !r.rec) h = Math.max(h, r.v); }
        if(h <= Math.max(lvl(S, 'HERBLORE'), HERB_QUEST_LEVEL)) return false;
        const hm = METHODS.HERBLORE.find(x => x.stock && x.from <= lvl(S, 'HERBLORE') && lvl(S, 'HERBLORE') < x.to);
        return !hm || stockLevelSafe(hm, S) < h;
      };
      const ready = q => { for(const x of closure(q, '', new Map()).keys()) if(!S.done.has(x) && (excluded(x) || missingReqs(DB[x], S, o).some(m => !m.rec && m.t !== 'pre'))) return false; return true; };
      for(const pass of [planned, Object.keys(DB)]){
        for(const q of pass){
          if(q === k || S.done.has(q) || pulledFor.has(q) || !DB[q] || DB[q].type !== 'QUEST') continue;
          const gain = (DB[q].xp.PRAYER || 0) + lampGainFor(DB[q], 'PRAYER', S, o);
          if(gain <= 0) continue;
          if(closure(q, '', new Map()).has(k)) continue;   /* it needs this quest first */
          if(pass !== planned && (excluded(q) || !ready(q))) continue;
          if(herbWaitFor(q)) continue;
          if(!best || gain > best.gain) best = {q, gain};
        }
        if(best) break;
      }
      /* then quests whose requirements need some training: on an ironman, training the skills a Prayer
         quest needs beats grinding Prayer (bones are scarce). Best Prayer XP per hour of what it takes
         (the quests and the training); never one that needs more Prayer itself (Swan Song, Rum Deal). */
      if(!best){
        let bestRate = 0;
        for(const q of Object.keys(DB)){
          const e = DB[q];
          if(q === k || e.type !== 'QUEST' || S.done.has(q) || pulledFor.has(q) || excluded(q)) continue;
          const gain = (e.xp.PRAYER || 0) + lampGainFor(e, 'PRAYER', S, o);
          if(gain < 2000) continue;
          const acc = closure(q, '', new Map());
          if(acc.has(k)) continue;
          const need = {};
          let mins = 0, bad = false;
          for(const x of acc.keys()){
            if(S.done.has(x) || excluded(x)){ if(excluded(x)) bad = true; continue; }
            mins += entryMinutes(DB[x], o);
            for(const [sk, v] of Object.entries(mergedReqs(DB[x], o))) if(SKILLS.includes(sk) && !v.rec) need[sk] = Math.max(need[sk] || 0, v.v);
          }
          if(bad || (need.PRAYER || 0) > lvl(S, 'PRAYER')) continue;
        /* ironmen: Herblore past what the banked herbs reach waits for herb runs: not a quick pull */
        if(need.HERBLORE > Math.max(lvl(S, 'HERBLORE'), HERB_QUEST_LEVEL)){ const hm = METHODS.HERBLORE.find(x => x.stock && x.from <= lvl(S, 'HERBLORE') && lvl(S, 'HERBLORE') < x.to); if(!hm || stockLevelSafe(hm, S) < need.HERBLORE) continue; }
          for(const [sk, v] of Object.entries(need)){ const t = reqTrainMinutes(S, sk, v, o); if(!isFinite(t)){ bad = true; break; } mins += t; }
          if(bad) continue;
          const rate = gain / Math.max(10, mins);
          if(rate > bestRate){ bestRate = rate; best = {q, gain, mins}; }
        }
        /* only when it beats training Prayer itself at the ironman weight */
        if(best){
          const pm = xpMinutes(S, 'PRAYER', Math.min(best.gain, xpFor(prayerTop(o)) - S.xp.PRAYER), o) * PRAYER_VALUE;
          if(best.mins > Math.max(pm, 1) * 8) best = null;
        }
      }
      if(best){
        pulledFor.add(best.q);
        achieve([{key:best.q, why:`Prayer toward ${prayerTop(o)} for ${e.name}: ${Math.round(best.gain).toLocaleString()} Prayer XP from this quest${lampGainFor(DB[best.q], 'PRAYER', S, o) ? ' (incl. lamps)' : ''}`}]);
        return true;
      }
    }
    if(o.questXp){
      const defs = sk.filter(dd => dd.t === 'skill').map(dd => ({skill:dd.skill, need:dd.need}));
      const b = defs.length ? bestBonus(defs, needed) : null;
      if(b){
        bonusKeys.add(b.key);
        if(b.lampSkill) rawFor[b.key] = lampRaw(DB[b.key], b.lampSkill);
        b.add.forEach(kk => { if(!needed.has(kk)) needed.set(kk, kk === b.key
          ? `Quest XP: ${gainText(b)} toward ${e.name}`
          : `Required for ${DB[b.key].name}`); });
        return true;
      }
    }
    const jobs = sk.map(dd => {
      if(dd.t === 'cb') return {special:'cb', target:dd.need, why:`${e.name} needs combat ${dd.need}`};
      if(dd.t === 'sum') return {special:'sum', target:dd.need, why:`${e.name} needs Attack + Strength ${dd.need}`};
      if(dd.skill === 'HITPOINTS') return {special:'hp', target:dd.need, why:`${e.name} needs ${dd.need} Hitpoints`};
      if(dd.gather) return {skill:dd.skill, target:dd.need, why:`Gather ${dd.gather} for ${e.name}: needs ${dd.need} ${SKILL_LABEL(dd.skill)}`};
      if(dd.margin) return {skill:dd.skill, target:Math.min(99, dd.need + 1), why:`${e.name} needs ${dd.need} ${SKILL_LABEL(dd.skill)} (farm runs: with a margin)`};
      return {skill:dd.skill, target:dd.need, why:`${e.name} needs ${dd.need} ${SKILL_LABEL(dd.skill)}`};
    });
    trainMany(jobs);
    return true;
  }

  /* Pull in quest-point fillers up front, in optimal order, preferring quests whose
     requirements stay within the levels the plan has to reach anyway. */
  function prefillQp(needed){
    let qpNeed = 0, qpFor = null;
    needed.forEach((_, k) => { const r = DB[k].req.QP || 0; if(r > qpNeed){ qpNeed = r; qpFor = DB[k].name; } });
    let proj = S.qp;
    needed.forEach((_, k) => proj += DB[k].qp || 0);
    if(proj >= qpNeed) return;
    const ceil = {}; let ceilCb = combatLevel(S);
    SKILLS.forEach(s => ceil[s] = lvl(S, s));
    needed.forEach((_, k) => { const m = mergedReqs(DB[k], o);
      for(const [s, {v}] of Object.entries(m)){ if(SKILLS.includes(s) && v > ceil[s]) ceil[s] = v; if(s === 'CB' && v > ceilCb) ceilCb = v; } });
    const fits = k => {
      const c = closure(k, '', new Map());
      for(const kk of c.keys()){
        if(needed.has(kk)) continue;
        if(excluded(kk)) return null;
        const m = mergedReqs(DB[kk], o);
        for(const [s, {v}] of Object.entries(m)){
          if(SKILLS.includes(s) && v > ceil[s]) return null;
          if(s === 'QP' && v > qpNeed) return null;
          if(s === 'CB' && v > ceilCb) return null;
        }
      }
      return c;
    };
    const cands = Object.values(DB).filter(e => e.type === 'QUEST' && e.qp > 0 && !S.done.has(e.key) && !needed.has(e.key))
      .sort((a, b) => pri(a.key) - pri(b.key));
    for(const e of cands){
      if(proj >= qpNeed) break;
      if(needed.has(e.key)) continue;
      const c = fits(e.key);
      if(!c) continue;
      c.forEach((w, kk) => {
        if(needed.has(kk) || S.done.has(kk)) return;
        needed.set(kk, kk === e.key ? `Quest points toward ${qpNeed} for ${qpFor}` : w);
        proj += DB[kk].qp || 0;
      });
    }
  }

  /* Ironman with Magic below 7 has no Magic method at all: any lamp that can go on Magic does */
  function lampDefault(k){
    const e = DB[k];
    const f = fixedLampSkill(e, o, S);
    if(f) return lampRaw(e, f);
    if(o.mode !== 'iron' || !e || !e.lamps || !e.lamps.length || lvl(S, 'MAGIC') >= 7) return null;
    /* Client of Kourend's lamps alone take Magic to 9: while it is still to do, other lamps keep the
       ironman default (Prayer) instead of going on Magic too */
    const ck = 'QUEST:CLIENT_OF_KOUREND';
    if(k !== ck && !S.done.has(ck) && !excluded(ck)) return null;
    return lampGain(e, 'MAGIC', S) > 0 ? lampRaw(e, 'MAGIC') : null;
  }
  let depth = 0, herbPrep = false;
  const pulledFor = new Set();   /* quests pulled forward for their Prayer XP (tried once) */
  const planned = new Set();     /* every quest any part of this plan needs (nested planning sees them all) */
  function achieve(targets){
    if(depth > 4) return;
    depth++;
    const needed = new Map();
    const finalRaw = {};
    if(o.mode === 'iron') targets = targets.filter(t => { if(DB[t.key] && DB[t.key].noIron){ P.skipped.set(t.key, t.key); return false; } return true; });
    /* hardcore ironmen: deep Wilderness quests (Mage Arena I and II) are skipped */
    if(o.hardcore) targets = targets.filter(t => { if(DB[t.key] && DB[t.key].wild === 'deep'){ P.skipped.set(t.key, t.key); return false; } return true; });
    if(o.defPure){
      /* Pure: a goal that gives Defence XP, or depends on a quest that does, is skipped entirely */
      targets = targets.filter(t => { const b = pureBlocked(t.key, S); if(b){ P.skipped.set(t.key, b); return false; } return true; });
    }
    for(const t of targets){ closure(t.key, t.why || '', needed); if(t.raw) finalRaw[t.key] = t.raw; }
    if(o.defPure){
      /* Pure: drop every quest that gives Defence XP and everything that depends on one */
      for(const k of [...needed.keys()]){
        const b = pureBlocked(k, S);
        if(b){ needed.delete(k); if(!P.skipped.has(k)) P.skipped.set(k, b); }
      }
    }
    prefillQp(needed);
    /* ironmen: a plan that will need Herblore past what quests give (Sir Amik Varze 45, A Kingdom
       Divided 50) sets the herb runs up early, so the herbs are banked by then (OSRS Wiki ironman guide:
       farm runs early, Herblore later) */
    if(o.mode === 'iron' && o.farmRuns && depth === 1 && !runsOn() && !settingUp
      && [...needed.keys()].some(k => !S.done.has(k) && DB[k] && (mergedReqs(DB[k], o).HERBLORE || {}).v > HERB_QUEST_LEVEL)){
      const why = 'Herb runs early: Herblore later in the plan needs banked herbs';
      if(lvl(S, 'FARMING') < 22) trainMany([{skill:'FARMING', target:22, why:`Farming 22 for herb runs (${why.toLowerCase()})`}]);
      startRuns(why);
    }
    /* mains: a plan that needs Farming past 36 (Song of the Elves 70) does bagged plants to 36 and starts
       the herb and tree runs right away, so they earn through the whole list */
    if(o.mode !== 'iron' && depth === 1 && !bgRate(S, 'FARMING') && !settingUp){
      let far = 0;
      for(const k of needed.keys()) if(!S.done.has(k) && DB[k]){ const r = mergedReqs(DB[k], o).FARMING; if(r && (o.enforceRec || !r.rec)) far = Math.max(far, r.v); }
      if(far > 36 && lvl(S, 'FARMING') < far){
        if(lvl(S, 'FARMING') < 36) trainMany([{skill:'FARMING', target:36, why:`Farming 36 (bagged plants) for farm runs: ${far} Farming later in the plan`}]);
        if(lvl(S, 'FARMING') >= 36) mainRuns(far);
      }
    }
    let guard = 0;
    while(guard++ < 5000){
      for(const q of needed.keys()) planned.add(q);
      const pending = [...needed.keys()].filter(k => !S.done.has(k));
      if(!pending.length) break;
      const avail = pending.filter(preDone);
      if(!avail.length){
        const k = pending.sort(byPri)[0];
        emit(finalRaw[k] || rawFor[k] || lampDefault(k) || DB[k].raw, (needed.get(k) || '') + ' (prerequisites could not be planned)');
        continue;
      }
      const ready = avail.filter(k => miss(k).length === 0).sort(byPri);
      if(ready.length){
        /* ironmen: a quest whose 30+ lamps would go on Prayer waits while Prayer is still under the lamp's
           minimum and a quest in this plan that gives Prayer XP (Holy Grail) can come first */
        if(o.mode === 'iron' && ready.length > 1 && lvl(S, 'PRAYER') < prayerTop(o) && lampNextSkill(o, S) === 'PRAYER'){
          const prayerAhead = [...needed.keys()].some(q => !S.done.has(q) && DB[q] && DB[q].xp.PRAYER > 0);
          const holds = q => prayerAhead && lamp30(DB[q]) && lvl(S, 'PRAYER') < Math.min(...DB[q].lamps.map(l => l.min)) && !(DB[q].xp.PRAYER > 0);
          const go = ready.filter(q => !holds(q));
          if(go.length) ready.splice(0, ready.length, ...go);
        }
        const k = ready[0];
        /* ironmen: once Prayer has its 43, lamps that need 30+ go on Herblore: the first time one comes
           up, Herblore is brought to 30 right before it (Herblore quests first, then a little training) */
        const nx = o.mode === 'iron' && !herbPrep && lamp30(DB[k]) && !finalRaw[k] ? lampNextSkill(o, S) : null;
        /* ironman Herblore needs banked herbs: only once the herb runs have banked enough for 30 */
        const herbsLate = nx === 'HERBLORE' && (() => { const hm = METHODS.HERBLORE.find(x => x.stock && x.from <= lvl(S, 'HERBLORE') && lvl(S, 'HERBLORE') < x.to); return !hm || stockLevelSafe(hm, S) < 30; })();
        if(nx && nx !== 'PRAYER' && lvl(S, nx) < 30 && (METHODS[nx] || []).length && !herbsLate){
          herbPrep = true;
          P.addSkill(nx, 30, `${SKILL_LABEL(nx)} 30 so lamps go on ${SKILL_LABEL(nx)} (next in your lamp priority)`);
          continue;
        }
        emit(finalRaw[k] || rawFor[k] || lampDefault(k) || DB[k].raw, needed.get(k)); continue;
      }
      /* quests waiting on what farm runs earn go last: Farming from the runs, and (ironmen) Herblore
         past what the banked herbs reach, so other goals pass the time while the runs collect */
      const herbShort = need => { const hm = METHODS.HERBLORE.find(x => x.stock && x.from <= lvl(S, 'HERBLORE') && lvl(S, 'HERBLORE') < x.to); return !!hm && stockLevelSafe(hm, S) < need; };
      const waits = k => {
        const m = miss(k);
        if(!m.length) return 0;
        if(o.mode === 'iron' && lvl(S, 'HERBLORE') >= 3 && m.some(x => x.t === 'skill' && x.skill === 'HERBLORE' && x.need > HERB_QUEST_LEVEL && herbShort(x.need))) return 1;
        return runsOn() && m.every(x => x.t === 'skill' && x.skill === 'FARMING') ? 1 : 0;
      };
      avail.sort((a, b) => (waits(a) - waits(b)) || ((bonusKeys.has(b) ? 1 : 0) - (bonusKeys.has(a) ? 1 : 0)) || byPri(a, b));
      const blk = avail[0];
      const before = out.length + S.qp + needed.size;
      const ok = resolve(blk, needed);
      if(!ok || before === out.length + S.qp + needed.size)
        emit(finalRaw[blk] || rawFor[blk] || lampDefault(blk) || DB[blk].raw, (needed.get(blk) || '') + ' (requirements could not be planned)');
    }
    depth--;
  }
  P.achieve = achieve;

  /* Train a skill to a level (with unlock quests and quest XP handled by the job runner) */
  P.addSkill = function(skill, level, why){
    /* Quest XP first: do worthwhile quests that give XP (or lamps) in this skill, then train the rest */
    if(o.questXp){
      for(let g = 0; g < 25 && lvl(S, skill) < level; g++){
        const b = bestBonus([{skill, need:level}], new Map());
        if(!b) break;
        bonusKeys.add(b.key);
        if(b.lampSkill) rawFor[b.key] = lampRaw(DB[b.key], b.lampSkill);
        const before = out.length;
        achieve(b.add.map(k => ({key:k, why: k === b.key
          ? `Quest XP: ${gainText(b)} toward ${level} ${SKILL_LABEL(skill)}`
          : `Required for ${DB[b.key].name}`})));
        if(out.length === before) break;
      }
    }
    if(skill === 'HITPOINTS') trainMany([{special:'hp', target:level, why}]);
    else trainMany([{skill, target:level, why, bgOk:true}]);
  };
  /* Ironman combat route: quests in a fixed order that slingshot an account past the early combat levels */
  P.combatRoute = function(){
    for(const [id, why] of IRON_COMBAT_ROUTE){
      const k = 'QUEST:' + id;
      if(S.done.has(k) || excluded(k, true)) continue;
      achieve([{key:k, why:ROUTE_WHY + why}]);
    }
  };
  /* Add a minigame / repeating / other backend task after meeting its requirements */
  P.addActivity = function(key, raw, why){
    const e = DB[key];
    const p = parseRaw(raw);
    if(e && e.pre.length) achieve(e.pre.map(k => ({key:k, why:`Required for ${e.name}`})));
    if(e && o.mode === 'iron' && (e.ipre || []).some(k => !S.done.has(k)) && /RUNS/.test(key)){
      if(lvl(S, 'FARMING') < 22) trainMany([{skill:'FARMING', target:22, why:`Compost runs for ${e.name} need 22 Farming`}]);
      startRuns(`for ${e.name}`);
      if(S.done.has(key)) return;
    }
    if(e){
      const m = missingReqs(e, S, o).filter(x => x.t === 'skill' || x.t === 'cb');
      if(m.length) trainMany(m.map(dd => dd.t === 'cb'
        ? {special:'cb', target:dd.need, why:`${e.name} needs combat ${dd.need}`}
        : (dd.skill === 'HITPOINTS' ? {special:'hp', target:dd.need, why:`${e.name} needs ${dd.need} Hitpoints`}
        : {skill:dd.skill, target:dd.need, why:`${e.name} needs ${dd.need} ${SKILL_LABEL(dd.skill)}`})));
    }
    if(p.skill && p.level && p.methodId && METHOD_BY_ID[p.methodId]) trainMany([{skill:p.skill, target:p.level, why, forced:p.methodId}]);
    else emit(raw, why);
  };
  return P;
}

/* ---------------- Ironman combat route ----------------
   Instead of training early combat on crabs, a fresh ironman does these quests in this order:
   X Marks the Spot and Client of Kourend (lamps take Magic to 9), Witch's House
   (Hitpoints to 24), Waterfall Quest (30 Attack and Strength), Tree Gnome Village and Fight Arena
   (40 Attack, Thieving XP). */
const IRON_COMBAT_ROUTE = [
  ['X_MARKS_THE_SPOT', 'quick quest, needed for Client of Kourend'],
  ['CLIENT_OF_KOUREND', "lamps take Magic to 9 for Witch's House"],
  ['WITCHS_HOUSE', 'Hitpoints for Waterfall, Tree Gnome Village and Fight Arena'],
  ['WATERFALL_QUEST', 'Attack and Strength to 30'],
  ['TREE_GNOME_VILLAGE', 'Attack XP'],
  ['FIGHT_ARENA', 'Attack to 40 and Thieving XP']];
const ROUTE_WHY = 'Ironman combat route: ';
const QUEST_ROUTES = {
  FISHING:{top:24, steps:[['SEA_SLUG', 'Sea Slug skips the early Fishing grind (30 Firemaking, then 7,175 Fishing XP)']]},
  SLAYER:{top:20, steps:[
    ['NATURAL_HISTORY_QUIZ', 'Slayer XP from quests before slayer tasks: Natural History Quiz (1,000 Slayer XP)'],
    ['A_PORCINE_OF_INTEREST', 'Slayer XP from quests before slayer tasks: A Porcine of Interest (1,000 Slayer XP)'],
    ['RFD_DWARF', 'Slayer XP from quests before slayer tasks: RFD Freeing the Mountain Dwarf (1,000 Slayer XP)']]},
  /* Ranged below 30: Shadow of the Storm's 10,000 XP lamp (Ranged 27 on its own), while that lamp is set
     to go on Ranged (its default) */
  RANGED:{top:30, lamp:true, steps:[
    ['SHADOW_OF_THE_STORM', "Ranged from Shadow of the Storm's 10,000 XP lamp before training it"]]},
  /* Smithing below 40: smithing is slow and costly on an ironman with this backend (smelting is only the
     Blast Furnace, which needs coins), so quests first: The Knight's Sword (12,725: 1 to 29), Sleeping
     Giants (6,000), Elemental Workshop I (5,000) and Prince Ali Rescue (500) */
  SMITHING:{top:40, steps:[
    ['THE_KNIGHTS_SWORD', "Smithing XP from quests before training it: The Knight's Sword (12,725)"],
    ['SLEEPING_GIANTS', 'Smithing XP from quests before training it: Sleeping Giants (6,000)'],
    ['ELEMENTAL_WORKSHOP_I', 'Smithing XP from quests before training it: Elemental Workshop I (5,000)'],
    ['PRINCE_ALI_RESCUE', 'Smithing XP from quests before training it: Prince Ali Rescue (500)']]},
  /* Herblore below 30: quests give about 6,500 XP (Herblore 23); the rest is a short training */
  HERBLORE:{top:30, steps:[
    ['DRUIDIC_RITUAL', 'Herblore XP from quests before training it: Druidic Ritual (250)'],
    ['JUNGLE_POTION', 'Herblore XP from quests before training it: Jungle Potion (775)'],
    ['RECRUITMENT_DRIVE', 'Herblore XP from quests before training it: Recruitment Drive (1,000)'],
    ['THE_DIG_SITE', 'Herblore XP from quests before training it: The Dig Site (2,000)'],
    ['A_SHELL_OF_A_FRIEND', 'Herblore XP from quests before training it: A Shell of a Friend (2,500)']]},
  THIEVING:{top:50, steps:[
    ['HAZEEL_CULT', 'Thieving XP from quests before training it: Hazeel Cult (1,500)'],
    ['BIOHAZARD', 'Thieving XP from quests before training it: Biohazard (1,250)'],
    ['THE_QUEEN_OF_THIEVES', 'Thieving XP from quests before training it: The Queen of Thieves (2,000)'],
    ['TRIBAL_TOTEM', 'Thieving XP from quests before training it: Tribal Totem (1,775)']]}
};
/* Ironman farming route: bagged plants cost a fortune on an ironman, so early Farming comes from
   quests: Fairytale I (17), RFD Another Cook's Quest and Freeing the Goblin Generals (20),
   The Garden of Death (30) and Garden of Tranquillity (34), then farm runs. */
const IRON_FARM_ROUTE = [
  ['FAIRYTALE_I', 'Farming XP (Fairytale I)'],
  ['RFD_COOK', "unlocks RFD: Freeing the Goblin Generals"],
  ['RFD_GOBLINS', 'Farming to 20 for The Garden of Death'],
  ['THE_GARDEN_OF_DEATH', 'Farming to 30'],
  ['GARDEN_OF_TRANQUILLITY', 'Farming to 34']];
const FARM_ROUTE_TOP = 34;
const ROUTE_FARM_WHY = 'Ironman farming route: ';
/* Builds the plan without and with the combat route (make(route) returns a planner) and keeps the
   route when it is no slower: it replaces crab training, or moves quests the plan needs anyway
   to the front so everything after them starts with 40 Attack. */
function withCombatRoute(make, o){
  const a = make(false);
  if(o.mode !== 'iron' || !o.combatRoute) return a;
  const b = make(true);
  /* an ironman plan that fights or needs combat stats at all gets the route even when it adds time:
     40 Attack and 30 Strength early carry the whole account into the mid game */
  if(needsCombat(a.out)) return b;
  return b.minutes <= a.minutes * 1.02 + 10 ? b : a;
}
const COMBAT_KEYS = new Set(['ATTACK', 'STRENGTH', 'DEFENCE', 'HITPOINTS', 'RANGED', 'CB', 'ATTSTR']);
const ROUTE_KEYS = new Set(IRON_COMBAT_ROUTE.slice(2).map(([id]) => 'QUEST:' + id));
function needsCombat(list){
  return list.some(t => {
    const p = parseRaw(t.raw);
    if(p.skill && COMBAT_KEYS.has(p.skill)) return true;
    if(p.key && ROUTE_KEYS.has(p.key)) return true;
    const e = p.entry;
    return !!(e && p.kind !== 'STARTER' && [e.req, e.rec, e.ireq, e.irec].some(r => Object.keys(r || {}).some(k => COMBAT_KEYS.has(k))));
  });
}

/* ---------------- Kharedst's memoirs pages ----------------
   Client of Kourend gives Kharedst's memoirs (teleports around Kourend); each of these quests gives a page
   worth 20 charges. The ironman opener does The Forsaken Tower; 20 charges last a long list, so another
   page goes in only after MEMOIR_GAP minutes of tasks since the last one, at the first task where the
   account can do it with no training (once Client of Kourend is done). A page is never worth training
   for: one out of reach waits (a page quest the plan already has moves up the same way). */
const MEMOIR_PAGES = ['THE_FORSAKEN_TOWER', 'THE_QUEEN_OF_THIEVES', 'THE_DEPTHS_OF_DESPAIR', 'TALE_OF_THE_RIGHTEOUS', 'THE_ASCENT_OF_ARCEUUS'];
const MEMOIR_GAP = 1200;   /* about 20 hours of tasks per page */
const MEMOIR_WHY = "Kharedst's memoirs page: 20 more Kourend teleport charges";
function weaveMemoir(list, start, o){
  if(o.mode !== 'iron') return list;
  const ok = k => { const e = DB[k]; return e && !(e.partner && !o.partner) && !e.noIron && !(o.hardcore && e.wild === 'deep'); };
  let pend = MEMOIR_PAGES.map(id => 'QUEST:' + id).filter(k => ok(k) && !start.done.has(k));
  if(!pend.length) return list;
  const ready = (k, S) => !S.done.has(k) && !missingReqs(DB[k], S, o).some(m => o.enforceRec || !m.rec);
  const orig = list;
  list = list.slice();
  let lastT = 0, from = 0, changed = false;
  /* The Ascent of Arceuus needs 12 Hunter (1,584 XP) and no Hunter training goes into it: Hunter XP from
     quests the list already has early (Sheep Herder's 1,000 on most ironman starts) counts first; short of
     12, the Natural History Quiz (1,000 Hunter XP) goes in right after the opener, and if that is still
     short the earliest XP lamps cover the rest (X Marks the Spot's 300, Ernest the Chicken's 500).
     Client of Kourend's lamps stay on Magic (9 Magic for Witch's House). "Early": before the list's
     Ascent, or its first 10 hours. */
  const AQ = 'QUEST:THE_ASCENT_OF_ARCEUUS', NHQ = 'QUEST:NATURAL_HISTORY_QUIZ', AQ_WHY = 'The Ascent of Arceuus';
  if(pend.includes(AQ) && lvl(start, 'HUNTER') < 12){
    const keyOf = t => { const p = parseRaw(t.raw); return p.kind === 'QUEST' ? p.key : null; };
    const early = () => {
      const s = simulate(list, start, o), a = list.findIndex(t => keyOf(t) === AQ);
      let floor = 0;
      list.forEach((t, i) => { if(t.hc || s.rows[i].p.kind === 'STARTER') floor = i + 1; });
      let T = 0, n = 0;
      while(n < list.length && (a < 0 ? (n < floor || T < 600) : n < a)){ if(n >= floor) T += s.rows[n].minutes || 0; n++; }
      let got = start.xp.HUNTER;
      for(let i = 0; i < n; i++){
        const p = s.rows[i].p;
        if(p.kind !== 'QUEST' || !p.entry || s.rows[i].redundant) continue;
        got += p.entry.xp.HUNTER || 0;
        if(p.lampSkill === 'HUNTER') got += lampGain(p.entry, 'HUNTER', s.states[i]);
      }
      return {s, n, floor, need:xpFor(12) - got};
    };
    let E = early();
    /* the opener's two Hunter quests, when the list has no opener */
    for(const k of [NHQ, 'QUEST:SHEEP_HERDER']){
      if(E.need <= 0 || !DB[k] || start.done.has(k) || list.slice(0, E.n).some(t => keyOf(t) === k)) continue;
      const j = list.findIndex(t => keyOf(t) === k);
      const q = j < 0 ? {raw:DB[k].raw, why:`Hunter XP (1,000) toward 12 for ${AQ_WHY}`} : list.splice(j, 1)[0];
      list.splice(E.floor, 0, q); changed = true;
      E = early();
    }
    const mark = `Lamp on Hunter: 12 Hunter for ${AQ_WHY} (${LAMP_NEED})`;
    let need = E.need;
    for(let i = 0; i < E.n && need > 0; i++){
      const t = list[i], p = E.s.rows[i].p, e = p.entry;
      if(!e || p.kind !== 'QUEST' || e.id === 'CLIENT_OF_KOUREND' || p.lampSkill === 'HUNTER' || E.s.rows[i].redundant) continue;
      /* not a lamp the plan wanted elsewhere (a quest pulled in for its lamp's Prayer XP) */
      if((t.why || '').includes('(your pick)') || (t.why || '').includes(LAMP_NEED) || /lamp|Quest XP/i.test(t.why || '')) continue;
      const g = lampGain(e, 'HUNTER', E.s.states[i]);
      if(g <= 0) continue;
      list[i] = Object.assign({}, t, {raw:lampRaw(e, 'HUNTER'), why:(t.why ? t.why + ' | ' : '') + mark});
      need -= g; changed = true;
    }
  }
  for(let guard = 0; guard < 12 && pend.length; guard++){
    const sim = simulate(list, start, o), times = [];
    let T = 0;
    sim.rows.forEach((r, i) => { times[i] = T; T += r.minutes || 0; });
    times[list.length] = T;
    /* nothing goes inside the opener or before the ironman starter, or between a gather and its task */
    let floor = 0;
    list.forEach((t, i) => { if(t.hc || sim.rows[i].p.kind === 'STARTER') floor = i + 1; });
    let acted = false;
    for(let i = from; i < list.length && !acted; i++){
      const p = sim.rows[i].p;
      /* pages done by an earlier task (the ironman starter does three) */
      const gone = pend.filter(k => sim.states[i].done.has(k));
      if(gone.length){ pend = pend.filter(k => !gone.includes(k)); lastT = times[i]; if(!pend.length) break; }
      if(p.kind === 'QUEST' && pend.includes(p.key)){
        /* a page quest already here (nothing earlier could take it) */
        pend = pend.filter(k => k !== p.key); lastT = times[i]; from = i + 1; continue;
      }
      if(i < floor || (i > 0 && /^ACQUIRE:/i.test(list[i - 1].raw))) continue;
      const S = sim.states[i];
      if(!S.done.has('QUEST:CLIENT_OF_KOUREND')) continue;
      const gap = times[i] - lastT;
      if(gap < MEMOIR_GAP) continue;
      const at = k => { const j = list.findIndex((t, n) => n >= i && parseRaw(t.raw).key === k && parseRaw(t.raw).kind === 'QUEST'); return j < 0 ? 1e9 : j; };
      const can = pend.filter(k => ready(k, S)).sort((a, b) => at(a) - at(b));
      let add = null, k = null, spent = 0;
      if(can.length){
        k = can[0];
        const j = at(k), old = j < 1e9 ? list[j] : null;
        add = [old || {raw:DB[k].raw, why:MEMOIR_WHY}];
      }
      if(!add) continue;
      /* the later copy of the page quest goes (it is done here now) */
      const j = list.findIndex((t, n) => n >= i && parseRaw(t.raw).kind === 'QUEST' && parseRaw(t.raw).key === k);
      if(j >= 0) list.splice(j, 1);
      list.splice(i, 0, ...add);
      pend = pend.filter(x => x !== k);
      from = i + add.length;
      lastT = times[i] + spent;
      acted = changed = true;
    }
    if(!acted) break;
  }
  /* a Hunter lamp set for The Ascent of Arceuus that ended up after it goes back to the lamp settings */
  const aAt = list.findIndex(t => parseRaw(t.raw).key === AQ && parseRaw(t.raw).kind === 'QUEST');
  if(aAt >= 0) list = list.map((t, i) => {
    if(i < aAt || !(t.why || '').includes(`12 Hunter for ${AQ_WHY}`)) return t;
    const p = parseRaw(t.raw); if(p.lampSkill !== 'HUNTER' || !p.entry) return t;
    changed = true;
    return Object.assign({}, t, {raw:p.entry.raw, why:(t.why || '').split(' | ').filter(x => !x.includes(`12 Hunter for ${AQ_WHY}`)).join(' | ')});
  });
  if(!changed) return orig;
  /* training the moved quests made unneeded (the planner's own, not yours) goes: skill tasks and level
     activities (Arceuus Library) already reached, and repeats of the same task (a page's training
     planned again on a later pass) */
  for(let g = 0; g < 4; g++){
    const s = simulate(list, start, o);
    const keep = list.filter((t, i) => {
      if(!t.why || userWhy(t.why) || t.hc) return true;
      const r = s.rows[i], p = r.p;
      if(levelTask(p) && r.redundant) return false;
      return !(r.dup && levelTask(p));
    });
    if(keep.length === list.length) break;
    list = keep; changed = true;
  }
  return list;
}
const userWhy = w => /^(Goal|Your goal|From your list)/.test((w || '').trim());

/* ---------------- Variety across plans ---------------- */
function seqDistance(a, b){
  const pa = new Set(), pb = new Set();
  for(let i = 0; i + 1 < a.length; i++) pa.add(a[i] + '>' + a[i + 1]);
  for(let i = 0; i + 1 < b.length; i++) pb.add(b[i] + '>' + b[i + 1]);
  if(!pa.size && !pb.size) return 0;
  let inter = 0; pa.forEach(x => { if(pb.has(x)) inter++; });
  return 1 - inter / (pa.size + pb.size - inter);
}
/* Builds several candidate plans, keeps the ones within 4% of the fastest,
   and returns the one least similar to recently generated plans. */
function bestPlan(build, variety, history){
  if(!variety) return build(mulberry32(1));
  const cands = [];
  for(let k = 0; k < 6; k++){
    const seed = (Math.random() * 4294967296) >>> 0;
    cands.push(build(mulberry32(seed)));
  }
  const fastest = Math.min(...cands.map(c => c.minutes));
  const pool = cands.filter(c => c.minutes <= fastest * 1.04 + 5);
  if(!history || !history.length) return pool[Math.floor(Math.random() * pool.length)];
  let best = pool[0], bestD = -1;
  for(const c of pool){
    const seq = c.out.map(t => t.raw);
    const dmin = Math.min(...history.map(h => seqDistance(seq, h)));
    if(dmin > bestD){ bestD = dmin; best = c; }
  }
  return best;
}

/* ---------------- Training alternation ----------------
   Reorders a valid plan so training chunks of the same skill are not back to back and repeat
   visits to a skill are spaced as far apart as possible. Rules that keep the plan valid and
   no slower:
     - chunks of one skill keep their order; non-training tasks keep their order
     - a chunk never moves ahead of a non-training task that came before it, unless that task
       gives no XP in the chunk's skill and the chunk is not slower at the new position
     - a quest/diary is placed as soon as its requirements are met (quest XP first)
     - a chunk is only placed where it is not slower than at its original position
   `recent` lists the skills of the tasks just before the block (most recent last). */
/* sail: 2 Sailing as early as it can, even before farm runs start; 1 once they are going; 0 no Sailing rule.
   A try that leaves a task short or is much slower falls back a step: less Sailing early, then no balance. */
function spreadTraining(list, start, o, recent, noBal, sail = 2){
  if(list.length < 3) return list.slice();
  const base = simulate(list, start, o);
  const isChunk = p => !!(p.skill && p.level && (p.kind === 'SKILL' || p.kind === 'ACTIVITY'));
  const main = [], streams = {};
  let mc = 0;
  list.forEach((t, i) => {
    const p = base.rows[i].p;
    const it = {t, p, i, mins: base.rows[i].minutes};
    if(isChunk(p)){ it.barrier = mc; (streams[p.skill] = streams[p.skill] || []).push(it); }
    else { it.mi = mc++; main.push(it); }
  });
  const reqCount = (e, S) => missingReqs(e, S, o).filter(m => o.enforceRec || !m.rec).length
    + (o.gatherReqs && typeof gatherNeeds === 'function' ? gatherNeeds(e, S, o).length : 0);
  main.forEach(it => { if(it.p.entry && it.p.kind !== 'STARTER') it.base = reqCount(it.p.entry, base.states[it.i]); });
  const S = cloneState(start);
  S.gp = o.mode !== 'iron';
  const out = [];
  const lastAt = {};
  (recent || []).forEach((s, k, arr) => { if(s) lastAt[s] = k - arr.length; });
  let placed = 0, prevSkill = recent && recent.length ? recent[recent.length - 1] : null, sinceMain = 0;
  /* the last two training skills (quests in between don't count): the rotation takes at least 3 skills */
  const last2 = (recent || []).filter(Boolean).slice(-2);
  /* Balance: quests are spread over the whole list rather than all done as soon as they can be. The share
     of quests placed is kept level with the share of training time placed: while quests are ahead, training
     that can safely go earlier goes first (long grinds start early and mix with quests all the way through,
     instead of a long stretch of training at the end). Efficiency is left to Optimize. */
  const isQuest = it => !!(it.p.entry && /^(QUEST|DIARY|MILESTONE)$/.test(it.p.kind));
  const qTotal = main.filter(isQuest).length;
  const tTotal = Object.values(streams).flat().reduce((a, it) => a + (isFinite(it.mins) ? it.mins : 0), 0);
  let qPlaced = 0, tPlaced = 0;
  /* farm runs earn by list time from when they start (an ironman's herbs too): the balance waits until
     every run in the list is going, so it never delays their start */
  const bgKeys = main.filter(it => BG_RATES[it.p.key]).map(it => it.p.key);
  const runsGoing = () => bgKeys.every(k => S.bg && S.bg[k]);
  /* measured from where the balance starts (the runs going), so the quests left spread over the training left */
  let q0 = null, t0 = 0;
  const questsAhead = () => {
    if(noBal || qTotal <= 3 || tTotal <= 60 || !runsGoing()) return false;
    if(q0 === null){ q0 = qPlaced; t0 = tPlaced; }
    if(qTotal - q0 <= 1 || tTotal - t0 <= 30) return false;
    return (qPlaced - q0) / (qTotal - q0) > (tPlaced - t0) / (tTotal - t0) + 0.03;
  };
  const place = it => {
    const m = taskMinutes(S, it.p, o);
    applyTask(S, it.p); tickBg(S, isFinite(m) ? m : 0); out.push(it.t);
    if(isChunk(it.p)){ lastAt[it.p.skill] = out.length; prevSkill = it.p.skill; last2.push(it.p.skill); if(last2.length > 2) last2.shift(); sinceMain++; tPlaced += isFinite(it.mins) ? it.mins : 0; }
    else { prevSkill = null; sinceMain = 0; if(isQuest(it)) qPlaced++; }
  };
  /* non-training tasks can be placed out of order (quests woven into training): `placed` is the first one
     not placed yet */
  const advance = () => { while(main[placed] && (main[placed].used || main[placed].deferred)) placed++; };
  const placeMain = it => { it.used = true; place(it); advance(); };
  /* A ready quest that gives no XP in any skill still to be trained, and that nothing after it needs, can be
     held back and woven into the training later (quests then sit between training all the way through,
     not all up front with a long training stretch at the end) */
  const pendingSkills = () => new Set(Object.values(streams).filter(q => q.length).map(q => q[0].p.skill));
  const canDefer = it => {
    const e = it.p.entry;
    if(!e || it.t.hc || it.p.lampSkill || !(it.p.kind === 'QUEST' || it.p.kind === 'DIARY')) return false;
    if(Object.values(streams).reduce((a, q) => a + q.length, 0) < 3) return false;
    const pend = pendingSkills();
    if(Object.keys(e.xp || {}).some(s => pend.has(s))) return false;
    /* a quest that unlocks a training method still to be used (an ironman's Herblore) is not held back */
    if([...pend].some(s => (METHODS[s] || []).some(m => m.pre.includes(it.p.key)))) return false;
    /* nothing after it may need it, or the XP it gives (Roving Elves' Strength for Holy Grail) */
    const gives = Object.keys(e.xp || {});
    for(const m of main){
      if(m === it || m.used || !m.p.entry) continue;
      if((m.p.entry.pre || []).includes(it.p.key)) return false;
      const r = mergedReqs(m.p.entry, o);
      if(gives.some(s => r[s]) || (r.CB && gives.length)) return false;
    }
    return true;
  };
  /* Quests woven into training: a later quest or diary whose requirements are all met now can come
     forward between training tasks. Quest XP comes first that way, and long training stretches (or two
     skills alternating) get broken up. */
  const spacers = () => {
    const c = [];
    for(let k = 0; k < main.length; k++){
      const it = main[k];
      if(k === placed || it.used || it.t.hc || !it.p.entry || !(it.p.kind === 'QUEST' || it.p.kind === 'DIARY')) continue;
      if(reqCount(it.p.entry, S) > Math.min(0, it.base || 0)) continue;
      c.push(it);
    }
    return c;
  };
  const weave = () => { const c = spacers(); if(!c.length) return false; placeMain(c[Math.floor(Math.random() * Math.min(3, c.length))]); return true; };
  /* a gather waits until the account can do it (when it could at its place in the list) */
  const gatherBlocked = it => it.p.key === 'ACQUIRE' && typeof acquireBlocked === 'function'
    && acquireBlocked(it.p.raw, S).length > acquireBlocked(it.p.raw, base.states[it.i]).length;
  const mainReady = it => gatherBlocked(it) ? false : (!it.p.entry || it.p.kind === 'STARTER' || reqCount(it.p.entry, S) <= (it.base || 0));
  /* loose: bringing a third skill forward to keep the rotation at 3+ skills may cost a little time */
  const chunkOk = (it, loose) => {
    /* a repeating task or minigame waits for what it needs (compost runs after Bone Voyage) */
    if(it.p.kind === 'ACTIVITY' && it.p.entry && missingReqs(it.p.entry, S, o).some(m => !m.rec)) return false;
    if(lvl(S, it.p.skill) >= it.p.level) return true;
    /* Wintertodt planned after 50 Woodcutting (magic log rolls) stays after it */
    if(it.p.methodId === 'WT' && lvl(base.states[it.i], 'WOODCUTTING') >= 50 && lvl(S, 'WOODCUTTING') < 50) return false;
    if(it.p.methodId){ const m = METHOD_BY_ID[it.p.methodId]; if(m && lvl(S, it.p.skill) < m.from) return false; }
    const m = taskMinutes(S, it.p, o);
    return isFinite(m) && m <= (loose ? it.mins * 1.15 + 5 : it.mins * 1.05 + 1);
  };
  /* a chunk may jump ahead of the not-yet-placed tasks before its barrier only if none of them feed its skill */
  /* loose: quests that give only a little XP in the skill (under a tenth of the chunk: A Shell of a Friend's
     2,500 Construction) don't hold it back */
  /* early: farm runs not started yet don't hold it back (Sailing early) */
  const jumpOk = (it, loose, early) => {
    const room = loose ? (xpFor(it.p.level) - base.states[it.i].xp[it.p.skill]) / 10 : 0;
    let fed = 0;
    for(let k = placed; k < it.barrier; k++){
      const e = main[k].p.entry;
      if(!e || main[k].used) continue;
      if(main[k].p.kind === 'STARTER' || main[k].p.lampSkill === it.p.skill) return false;
      if(main[k].used) continue;
      if(e.xp && e.xp[it.p.skill] && (fed += e.xp[it.p.skill]) > room) return false;
      /* farm runs earn by list time from when they start: training (Wintertodt while the runs catch up)
         stays after them */
      if(!early && BG_RATES[main[k].p.key] && !(S.bg && S.bg[main[k].p.key])) return false;   /* (runs already going: no barrier) */
      const ms = METHODS[it.p.skill] || [];
      if(ms.some(m => m.pre.includes(e.key))) return false;
    }
    return true;
  };
  const gap = s => lastAt[s] === undefined ? 1e9 : out.length - lastAt[s];
  /* training that can go now, ahead of quests still to come. It is judged by its XP rate, not its length:
     done earlier it may take longer only because quest XP that would have come first comes after it (that
     XP then shortens the skill's later training). Never ahead of a quest that unlocks its method, of farm
     runs not started yet, or at a clearly slower rate. */
  const rateOk = h => {
    if(h.p.kind === 'ACTIVITY' && h.p.entry && missingReqs(h.p.entry, S, o).some(m => !m.rec)) return false;
    if(lvl(S, h.p.skill) >= h.p.level) return true;
    if(h.p.methodId === 'WT' && lvl(base.states[h.i], 'WOODCUTTING') >= 50 && lvl(S, 'WOODCUTTING') < 50) return false;
    if(h.p.methodId){ const m = METHOD_BY_ID[h.p.methodId]; if(m && lvl(S, h.p.skill) < m.from) return false; }
    const m = taskMinutes(S, h.p, o);
    if(!isFinite(m) || m <= 0) return false;
    const was = xpFor(h.p.level) - base.states[h.i].xp[h.p.skill];
    if(!(h.mins > 0) || was <= 0) return true;
    return (xpFor(h.p.level) - S.xp[h.p.skill]) / m >= was / h.mins * 0.85 && m <= Math.max(h.mins * 3, o.capMin * 1.2 || 0);
  };
  const jumpBal = h => {
    if(o.mode === 'iron' && h.p.skill === 'HERBLORE') return false;   /* herbs come from the herb runs */
    for(let k = placed; k < h.barrier; k++){
      const e = main[k].p.entry;
      if(!e || main[k].used) continue;
      if(main[k].p.kind === 'STARTER') return false;
      /* farm runs earn by list time from when they start: Farming and Wintertodt wait for them */
      if(BG_RATES[main[k].p.key] && !(S.bg && S.bg[main[k].p.key]) && (h.p.skill === 'FARMING' || h.p.methodId === 'WT')) return false;
      if((METHODS[h.p.skill] || []).some(m => m.pre.includes(e.key))) return false;
    }
    return true;
  };
  const earlyTraining = () => {
    const ok = heads.filter(h => rateOk(h) && (h.barrier <= placed || jumpBal(h)));
    /* only a third skill (the quest goes now rather than two skills alternating) */
    const pool = ok.filter(h => !last2.includes(h.p.skill));
    if(!pool.length) return null;
    const wt = h => Math.pow(streams[h.p.skill].length, 1.5) * (1 + Math.min(gap(h.p.skill), 12) / 6);
    let roll = Math.random() * pool.reduce((a, h) => a + wt(h), 0);
    for(const h of pool){ roll -= wt(h); if(roll <= 0) return h; }
    return pool[pool.length - 1];
  };
  /* Sailing early: it helps a new account (boat travel, coins from cargo tasks), so Pandemonium and the Sailing
     training in the list go as early as they can, even before farm runs start. Never ahead of a starter or of
     a quest that feeds the training; never back to back (a quest or two other skills come between). */
  const starterLeft = () => main.some(m => !m.used && m.p.kind === 'STARTER');
  const sailEarly = () => {
    if(!sail || !streams.SAILING || !streams.SAILING.length || starterLeft()) return false;
    const pand = main.find(m => !m.used && m.p.key === 'QUEST:PANDEMONIUM');
    if(pand){
      if(!mainReady(pand)) return false;
      placeMain(pand);
      return true;
    }
    const h = streams.SAILING[0];
    if(prevSkill === 'SAILING' || (prevSkill && last2.includes('SAILING'))) return false;
    if(!chunkOk(h, true) || !(h.barrier <= placed || jumpOk(h, true, sail > 1))) return false;
    streams.SAILING.shift();
    place(h);
    return true;
  };
  let heads = [];
  let guard = 0;
  while(guard++ < 20000){
    heads = Object.values(streams).filter(q => q.length).map(q => q[0]);
    const head = main[placed];
    if(!head && !heads.length){
      /* held-back quests still not placed go last, in their order */
      main.forEach(m => { if(!m.used){ m.used = true; place(m); } });
      break;
    }
    /* drop chunks the account has already passed */
    const done = heads.find(h => lvl(S, h.p.skill) >= h.p.level);
    if(done){ streams[done.p.skill].shift(); continue; }
    if(sailEarly()) continue;
    if(head && mainReady(head)){
      /* training that came before a quest giving XP in the same skill stays before it:
         otherwise the quest XP makes the training redundant and changes the plan (e.g. Hitpoints) */
      const e = head.p.entry;
      /* (quest XP under a tenth of the chunk, such as A Shell of a Friend's 2,500 Construction, doesn't hold
         the training in front of it) */
      const feeds = h => head.p.kind === 'STARTER' || head.p.lampSkill === h.p.skill
        || (e && e.xp && e.xp[h.p.skill] && e.xp[h.p.skill] * 10 >= xpFor(h.p.level) - base.states[h.i].xp[h.p.skill]);
      const must = heads.filter(h => h.barrier <= placed && feeds(h));
      if(!must.length){
        if(isQuest(head) && questsAhead()){ const h = earlyTraining(); if(h){ streams[h.p.skill].shift(); place(h); continue; } }
        if(canDefer(head)){ head.deferred = true; advance(); continue; }
        placeMain(head); continue;
      }
      /* the quest waits for that training, which keeps to the rotation: a skill from the last two training
         tasks lets another skill (or a quest) go first */
      const mf = must.filter(h => !last2.includes(h.p.skill));
      if(mf.length || !prevSkill){
        const pool = mf.length ? mf : must;
        pool.sort((a, b) => ((a.p.skill === prevSkill) - (b.p.skill === prevSkill)) || (gap(b.p.skill) - gap(a.p.skill)) || (a.i - b.i));
        streams[pool[0].p.skill].shift();
        place(pool[0]);
        continue;
      }
      const other = heads.filter(h => !feeds(h) && !last2.includes(h.p.skill) && chunkOk(h) && (h.barrier <= placed || jumpOk(h)));
      if(other.length){ const h = other[Math.floor(Math.random() * other.length)]; streams[h.p.skill].shift(); place(h); continue; }
      if(weave()) continue;
      must.sort((a, b) => ((a.p.skill === prevSkill) - (b.p.skill === prevSkill)) || (gap(b.p.skill) - gap(a.p.skill)) || (a.i - b.i));
      streams[must[0].p.skill].shift();
      place(must[0]);
      continue;
    }
    /* the next task waits on quest points or a quest that was held back: weave a held-back one in now */
    if(head && head.p.entry && main.some(m => m.deferred && !m.used)
      && missingReqs(head.p.entry, S, o).some(m => m.t === 'qp' || m.t === 'pre' || m.t === 'any')){
      const d = main.find(m => m.deferred && !m.used && reqCount(m.p.entry, S) === 0);
      if(d){ placeMain(d); continue; }
    }
    const eligible = heads.filter(h => h.barrier <= placed && chunkOk(h));
    const ahead = heads.filter(h => h.barrier > placed && jumpOk(h) && chunkOk(h));
    const aheadLoose = () => heads.filter(h => h.barrier > placed && !last2.includes(h.p.skill) && jumpOk(h, true) && chunkOk(h, true));
    /* a skill trained in the last two training tasks waits (A B C, never A B A B); a third skill may come
       forward from later in the list to make that possible. Only two skills left: plain alternation. */
    const fresh = h => !last2.includes(h.p.skill), notPrev = h => h.p.skill !== prevSkill;
    let pool = eligible.filter(fresh);
    if(!pool.length) pool = ahead.filter(fresh);
    /* a quest goes between rather than two skills alternating; and quests are spread through the training,
       about evenly over what is left of it (never more than 4 training tasks in a row while one can) */
    if(prevSkill && !pool.length && weave()) continue;
    if(prevSkill && sinceMain >= 2){
      const left = Object.values(streams).reduce((a, q) => a + q.length, 0), n = spacers().length;
      if(n && (sinceMain >= 4 || sinceMain >= left / (n + 1)) && weave()) continue;
    }
    if(!pool.length) pool = aheadLoose();
    if(!pool.length) pool = eligible.filter(notPrev);
    if(!pool.length) pool = ahead.filter(notPrev);
    if(!pool.length) pool = eligible;
    /* rather than training that isn't ready yet: a quest woven in */
    if(!pool.length && weave()) continue;
    if(!pool.length) pool = heads.filter(h => h.barrier <= placed);
    if(!pool.length){
      if(head){ placeMain(head); continue; }
      pool = heads;
    }
    /* Mixed: a random pick, weighted toward skills with the most training left (so every skill finishes
       around the same time: a lone skill left at the end would have to run back to back), the longest gap
       since last trained, and the skills the next quest still needs (it then comes out between the
       training rather than all the quests waiting for the end) */
    const left = h => streams[h.p.skill].length;
    const needs = new Set(head && head.p.entry ? missingReqs(head.p.entry, S, o).filter(m => m.skill).map(m => m.skill) : []);
    const wt = h => Math.pow(left(h), 1.5) * (1 + Math.min(gap(h.p.skill), 12) / 6) * (needs.has(h.p.skill) ? 4 : 1);
    let roll = Math.random() * pool.reduce((a, h) => a + wt(h), 0), pick = pool[pool.length - 1];
    for(const h of pool){ roll -= wt(h); if(roll <= 0){ pick = h; break; } }
    streams[pick.p.skill].shift();
    place(pick);
  }
  /* never trade a valid order for a spread-out one that leaves a task short or is much slower */
  const res = simulate(out, start, o);
  if(res.issues > base.issues || res.total > base.total * (noBal ? 1.03 : 1.06) + 10){
    if(sail) return spreadTraining(list, start, o, recent, noBal, sail - 1);
    return noBal ? list.slice() : spreadTraining(list, start, o, recent, true, 0);
  }
  return mergeRepeats(out, start, o);
}
/* Max task changed: every training task (skill task or training minigame) longer than the Max task is
   split into consecutive tasks of the same skill and method, each as long as fits in the Max task (a
   single level longer than it is one task). Returns the list itself when nothing is split. */
function withLevel(raw, p, l){
  if(p.kind === 'SKILL'){ const parts = raw.split(':'); parts[2] = String(l); return parts.join(':'); }
  return p.key + raw.slice(p.key.length).replace(/:\d+/, ':' + l);
}
function splitLong(list, start, o){
  const cap = o.capMin || 120, s = simulate(list, start, o);
  let n = 0;
  const out = [];
  list.forEach((t, i) => {
    const r = s.rows[i], p = r.p;
    if(!levelTask(p) || r.redundant || !p.skill || !p.level || !(r.minutes > cap * 1.05 + 1)){ out.push(t); return; }
    const S = cloneState(s.states[i]), pieces = [];
    const mins = (St, l) => simulate([{raw:withLevel(t.raw, p, l)}], St, o).total;
    let from = lvl(S, p.skill);
    for(let g = 0; from < p.level && g < 99; g++){
      let b = from + 1;
      while(b < p.level && mins(S, b + 1) <= cap) b++;
      const raw = withLevel(t.raw, p, b);
      pieces.push(Object.assign({}, t, {raw, uid:undefined}));
      applyTask(S, parseRaw(raw));
      from = Math.max(from + 1, lvl(S, p.skill));
    }
    if(pieces.length > 1){ n++; pieces[pieces.length - 1].uid = t.uid; out.push(...pieces); } else out.push(t);
  });
  return n ? Object.assign(out, {splitCount:n}) : list;
}

/* Max task holds for a run of one skill too: training tasks of the same skill back to back (gathers
   between them don't count) are one long stretch, so where a run would pass the Max task, the nearest
   later task that can go there (another skill's training first, then any other task, with its gathers)
   moves in between. A move is kept only when nothing becomes unmet or unneeded and the list stays about
   as fast; a task never passes another of its own skill, and the opener never changes. */
function breakRuns(list, start, o){
  const cap = (o.capMin || 120) * 1.05 + 1;
  const isAcq = t => /^ACQUIRE:/i.test(t.raw.trim());
  let out = list.slice(), s = simulate(out, start, o);
  const t0 = s.total, red = r => r.rows.filter(x => x.redundant).length;
  const stuck = new Set(), started = Date.now();
  let from = 0;
  for(let guard = 0; guard < 600 && Date.now() - started < 6000; guard++){
    /* the first task that takes a run of one skill past the Max task */
    let k = -1, runSkill = null, runMin = 0;
    for(let i = from; i < out.length; i++){
      if(isAcq(out[i])) continue;
      const r = s.rows[i], p = r.p;
      if(levelTask(p) && !r.redundant && !out[i].hc){
        if(p.skill === runSkill){
          if(runMin + r.minutes > cap && !stuck.has(out[i])){ k = i; break; }
          runMin += r.minutes;
        } else { runSkill = p.skill; runMin = r.minutes; }
      } else { runSkill = null; runMin = 0; }
    }
    if(k < 0) break;
    let ins = k;
    while(ins > 0 && isAcq(out[ins - 1])) ins--;
    /* candidates after it: a task with the gathers right before it */
    const cands = [];
    for(let q = k + 1, n = 0; q < out.length && n < 40; q++){
      if(isAcq(out[q])) continue;
      n++;
      const p = s.rows[q].p;
      if(out[q].hc || p.kind === 'STARTER' || (levelTask(p) && p.skill === runSkill)) continue;
      let q0 = q;
      while(q0 > k + 1 && isAcq(out[q0 - 1])) q0--;
      /* never past a task of its own skill */
      if(p.skill && out.slice(ins, q0).some((t, j) => { const pp = s.rows[ins + j].p; return pp.skill === p.skill && levelTask(pp); })) continue;
      cands.push({q0, q, train:levelTask(p)});
    }
    cands.sort((a, b) => (b.train - a.train) || (a.q - b.q));
    let done = false;
    for(const c of cands.slice(0, 4)){
      const unit = out.slice(c.q0, c.q + 1);
      const next = out.slice(0, ins).concat(unit, out.slice(ins, c.q0), out.slice(c.q + 1));
      const s2 = simulate(next, start, o);
      if(s2.issues <= s.issues && red(s2) <= red(s) && s2.total <= t0 * 1.02 + 5){
        out = next; s = s2; from = ins; done = true; break;
      }
    }
    if(!done){ stuck.add(out[k]); from = ins; }
  }
  return out;
}

/* Max task is a preference: training tasks of the same skill and method left back to back (nothing
   else could go between) become one task, up to a fifth over the Max task */
function mergeRepeats(list, start, o){
  const s = simulate(list, start, o), cap = (o.capMin || 120) * 1.2;
  const out = [], mins = [];
  list.forEach((t, i) => {
    const p = s.rows[i].p, k = out.length - 1;
    const prev = k >= 0 ? parseRaw(out[k].raw) : null;
    const same = prev && p.skill && p.level && prev.skill === p.skill && prev.kind === p.kind && (p.kind === 'SKILL' || p.kind === 'ACTIVITY')
      && prev.key === p.key && (prev.methodId || '') === (p.methodId || '') && prev.raw.replace(/:\d+(:|$)/, '$1') === p.raw.replace(/:\d+(:|$)/, '$1');
    if(same && mins[k] + (s.rows[i].minutes || 0) <= cap){
      if(p.level >= prev.level) out[k] = Object.assign({}, t, {why: t.why || out[k].why});
      mins[k] += s.rows[i].minutes || 0;
    } else { out.push(t); mins.push(s.rows[i].minutes || 0); }
  });
  return simulate(out, start, o).issues > s.issues ? list : out;
}

/* Training that what comes before it has already covered (birdhouse Hunter XP, logs or ore gathered with
   their XP, Motherlode Mine past a Mining task) does nothing when the bot runs it: it is left out. The last
   task of each skill stays (the goal, in case the XP comes slower than planned), so does the first task of
   each minigame (herb runs wait for Wintertodt) and every cook of banked food (:BANK cooks whatever is in
   the bank). Kept only when nothing more becomes unmet. */
function dropRedundant(list, start, o){
  const s = simulate(list, start, o);
  const last = {}, seenAct = new Set();
  list.forEach((t, i) => { const p = s.rows[i].p; if(levelTask(p) && p.skill) last[p.skill] = i; });
  const keep = list.filter((t, i) => {
    const r = s.rows[i], p = r.p;
    const firstAct = p.kind === 'ACTIVITY' && !seenAct.has(p.key);
    if(p.kind === 'ACTIVITY') seenAct.add(p.key);
    if(!levelTask(p) || !r.redundant || t.hc || firstAct || last[p.skill] === i) return true;
    if(p.kind === 'SKILL' && /BANK/i.test(p.mod || '')) return true;
    return false;
  });
  if(keep.length === list.length) return list;
  return simulate(keep, start, o).issues > s.issues ? list : keep;
}
/* Minutes of training that `gain` XP replaces, starting from the account's current XP */
function xpMinutes(S, s, gain, o){
  let xp = S.xp[s], left = gain, t = 0;
  while(left > 0 && xp < XP[99]){
    const l = lvlOf(xp), step = Math.min(left, XP[l + 1] - xp);
    const m = bestMethod(s, l, S, o);
    const r = m ? methRate(m, o) : 0;
    t += r ? step / r * 60 : step / 2000;   /* no method yet (e.g. Magic 1-7): quest XP is worth a lot */
    xp += step; left -= step;
  }
  return t;
}

/* Last pass over a finished list: a task still short only on Farming that farm runs earn in the
   background (later steps such as gathers can shorten the list a little) gets a Wintertodt session
   right before it, long enough for the runs to catch up (more seeds, Firemaking XP). */
/* Something useful to do for about `mins` minutes while farm runs catch up: the lowest of Wintertodt
   (Firemaking 50+, its crates hold seeds and herbs) and the gp-free gathering skills */
const WAIT_SKILLS = ['AGILITY', 'WOODCUTTING', 'FISHING', 'MINING', 'HUNTER'];
function waitFiller(S, o, mins, why){
  const opts = [];
  const fm = lvl(S, 'FIREMAKING');
  if(o.mode === 'iron' && fm >= 50 && fm < 99 && methodById('WT', fm)) opts.push({s:'FIREMAKING', l:fm, wt:true});
  for(const s of WAIT_SKILLS){ const l = lvl(S, s); const m = l < 99 && bestMethod(s, l, S, o, false, true); if(m && !m.gp) opts.push({s, l}); }
  if(!opts.length) return null;
  opts.sort((a, b) => a.l - b.l);
  const c = opts[0];
  const minsTo = b => c.wt ? (xpFor(b) - S.xp.FIREMAKING) / methRate(methodById('WT', c.l), o) * 60 : trainMinutes(S, c.s, b, o);
  const want = Math.min(Math.max(mins, o.minChunk || 12), o.capMin || 120);
  let b = c.l + 1;
  while(b < 99 && minsTo(b + 1) <= want) b++;
  return {raw: c.wt ? `MINIGAME:WINTERTODT:${b}` : `SKILL:${c.s}:${b}`, why: why + (c.wt ? ' (Wintertodt: its crates hold seeds and herbs too)' : '')};
}
function fixFarmWaits(list, start, o){
  let out = list.slice();
  for(let g = 0; g < 12; g++){
    const s = simulate(out, start, o);
    const i = s.rows.findIndex(r => r.issues.length && r.issues.every(m => m.t === 'skill' && m.skill === 'FARMING'));
    if(i < 0) break;
    const S = s.states[i], need = s.rows[i].issues[0].need;
    const r = bgRate(S, 'FARMING'), fm = lvl(S, 'FIREMAKING');
    if(!r) break;
    const mins = ((xpFor(need) + xpFor(Math.min(99, need + 1))) / 2 - S.xp.FARMING) / r * 60;
    /* mains: useful training while the runs catch up (no Wintertodt) */
    if(o.mode !== 'iron'){
      const f = waitFiller(S, o, mins, `While farm runs earn ${need} Farming for ${s.rows[i].p.entry ? s.rows[i].p.entry.name : out[i].raw}`);
      if(!f) break;
      out.splice(i, 0, f);
      continue;
    }
    if(fm < 50 || fm >= 99) break;
    const wt = methodById('WT', fm), rate = wt ? methRate(wt, o) : 0;
    if(!rate) break;
    let b = fm + 1;
    while(b < 99 && (xpFor(b) - S.xp.FIREMAKING) / rate * 60 < mins) b++;
    const name = s.rows[i].p.entry ? s.rows[i].p.entry.name : out[i].raw;
    out.splice(i, 0, {raw:`MINIGAME:WINTERTODT:${b}`, why:`Wintertodt while farm runs earn ${need} Farming for ${name}: more seeds`});
  }
  return fixSkillShort(fixCombatShort(fixHerbWaits(out, start, o), start, o), start, o);
}
/* A task left a level or two short on a skill after the last passes (coin chunks that covered the
   plan's own training got smaller, a lamp that went elsewhere) gets that training right before it.
   Farming (and ironman Herblore) waits for farm runs instead (above). */
function fixSkillShort(list, start, o){
  let out = list.slice();
  for(let g = 0; g < 20; g++){
    const s = simulate(out, start, o);
    const i = s.rows.findIndex(r => r.issues.length && r.issues.every(m => m.t === 'skill' && m.skill !== 'FARMING' && (o.mode !== 'iron' || m.skill !== 'HERBLORE')));
    if(i < 0) break;
    const m = s.rows[i].issues[0], S = s.states[i];
    if(!isFinite(trainMinutes(S, m.skill, m.need, o))) break;
    const name = s.rows[i].p.entry ? s.rows[i].p.entry.name : out[i].raw;
    out.splice(i, 0, {raw:`SKILL:${RAW_SKILL(m.skill)}:${m.need}`, why:`${name} needs ${m.need} ${SKILL_LABEL(m.skill)}`});
  }
  return out;
}
/* A task left a combat level or two short after the lamps were placed (a lamp that went on another
   skill in the end) gets a little melee training right before it */
function fixCombatShort(list, start, o){
  let out = list.slice();
  for(let g = 0; g < 12; g++){
    const s = simulate(out, start, o);
    const i = s.rows.findIndex(r => r.issues.length && r.issues.every(m => m.t === 'cb'));
    if(i < 0) break;
    const S = cloneState(s.states[i]), need = s.rows[i].issues[0].need;
    const sk = ['ATTACK', 'STRENGTH'].filter(k => !(o.defPure && k === 'DEFENCE')).sort((a, b) => lvl(S, a) - lvl(S, b))[0];
    let T = lvl(S, sk);
    while(T < 99 && combatLevel(S) < need){ T++; raise(S, sk, T); }
    if(T <= lvl(s.states[i], sk)) break;
    const name = s.rows[i].p.entry ? s.rows[i].p.entry.name : out[i].raw;
    out.splice(i, 0, {raw:`SKILL:${sk}:${T}`, why:`${name} needs combat ${need}`});
  }
  return out;
}
/* Same for ironman Herblore: a Herblore task left without enough banked herbs (the list changed after
   it was planned) gets Wintertodt right before it, long enough for the herb runs to bank them */
function fixHerbWaits(list, start, o){
  if(o.mode !== 'iron') return list;
  let out = list.slice();
  for(let g = 0; g < 60; g++){
    const s = simulate(out, start, o);
    const i = s.rows.findIndex(r => r.p.kind === 'SKILL' && r.p.skill === 'HERBLORE' && r.issues.some(m => m.t === 'text'));
    if(i < 0) break;
    const S = s.states[i], p = s.rows[i].p, cur = lvl(S, 'HERBLORE');
    const m = METHODS.HERBLORE.find(x => x.stock && x.from <= cur && cur < x.to);
    const r = herbRate(S);
    if(!m || !r) break;
    const herbs = (xpFor(p.level) - S.xp.HERBLORE) / m.stockPer * 1.05 - ((S.items || {}).herbs || 0);
    if(herbs <= 0) break;
    const f = waitFiller(S, o, herbs / r * 60, `While herb runs bank herbs for ${p.level} Herblore`);
    if(!f) break;
    out.splice(i, 0, f);
  }
  return out;
}
/* Last pass over a finished list: lamps still left open (no skill reached the lamp's minimum when
   they were first assigned) get their skill, unless that would leave any task short (lamp XP shortens
   training, and farm runs earn Farming by list time) */
function assignOpenLamps(list, start, o){
  /* lamps under the fixed rules are checked again at their final place (reordering can change which
     skill the rules pick); lamps picked with the lamp button are left alone */
  const s0 = simulate(list, start, o);
  const fixed = list.map((t, i) => {
    const p = s0.rows[i].p, e = p.entry;
    if(!e || !(p.kind === 'QUEST' || p.kind === 'DIARY') || !lampOrdered(e, o) || (t.why || '').includes('(your pick)') || (t.why || '').includes(LAMP_NEED) || s0.rows[i].redundant) return t;
    const f = fixedLampSkill(e, o, s0.states[i]);
    if((f || null) === (p.lampSkill || null)) return t;
    const base = (t.why || '').split(' | ')[0];
    return Object.assign({}, t, {raw: f ? lampRaw(e, f) : e.raw, why: f ? `${base} | Lamps on ${SKILL_LABEL(f)} (default)` : base});
  });
  const next = assignLamps(fixed, start, o);
  if(next.every((t, i) => t.raw === list[i].raw)) return list;
  return simulate(next, start, o).issues > s0.issues ? list : next;
}
/* A new lamp priority, applied to a finished list: every lamp the planner chose (not ones picked with
   the lamp button or needed for a level) moves to the skill the priority now gives it, then the training
   is fitted around the moved XP: a level a lamp no longer covers gets training right before the task
   that needs it, and planner training a lamp now covers is dropped. Kept only if no task ends up short. */
function relampList(list, start, o){
  const s0 = simulate(list, start, o);
  let next = list.map((t, i) => {
    const p = s0.rows[i].p, e = p.entry;
    if(!e || !(p.kind === 'QUEST' || p.kind === 'DIARY') || !lampOrdered(e, o) || (t.why || '').includes('(your pick)') || (t.why || '').includes(LAMP_NEED) || s0.rows[i].redundant) return t;
    const base = (t.why || '').split(' | ')[0];
    return p.lampSkill ? Object.assign({}, t, {raw:e.raw, why:base}) : t;
  });
  next = assignLamps(next, start, o);
  if(next.every((t, i) => t.raw === list[i].raw)) return list;
  next = fixSkillShort(next, start, o);
  for(let g = 0; g < 3; g++){
    const s = simulate(next, start, o);
    const keep = next.filter((t, i) => !(levelTask(s.rows[i].p) && s.rows[i].redundant && t.why && !t.hc));
    if(keep.length === next.length) break;
    next = keep;
  }
  next = fixFarmWaits(next, start, o);
  if(simulate(next, start, o).issues > s0.issues) return assignOpenLamps(list, start, o);
  return next;
}
/* Quests with XP lamps that have no skill chosen yet get the skill whose later training the
   lamps shorten the most (suffix such as QUEST:THE_TOURIST_TRAP:SMITHING). */
function assignLamps(list, start, o){
  const S = cloneState(start);
  const out = list.map(t => Object.assign({}, t));
  const parsed = out.map(t => parseRaw(t.raw));
  for(let i = 0; i < out.length; i++){
    const p = parsed[i];
    const fixed = (p.kind === 'QUEST' || p.kind === 'DIARY') && p.entry && !S.done.has(p.key) && !p.lampSkill ? fixedLampSkill(p.entry, o, S) : null;
    if(fixed){
      out[i].raw = lampRaw(p.entry, fixed);
      out[i].why = (out[i].why ? out[i].why.split(' | ')[0] : 'Quest') + ` | Lamps on ${SKILL_LABEL(fixed)} (default)`;
      parsed[i] = parseRaw(out[i].raw);
    }
    else if((p.kind === 'QUEST' || p.kind === 'DIARY') && p.entry && p.entry.lamps.length && !p.lampSkill && !S.done.has(p.key)){
      const later = {};
      for(let j = i + 1; j < out.length; j++){
        const q = parsed[j];
        if(q.skill && q.level && (q.kind === 'SKILL' || q.kind === 'ACTIVITY')) later[q.skill] = Math.max(later[q.skill] || 0, q.level);
      }
      const after = cloneState(S); applyTask(after, p);
      let best = null;
      /* Ironmen: lamps go on Prayer whenever the lamp allows it: Prayer is the slowest and costliest
         skill for an ironman to train (bones are scarce). Lamps a quest needs for a level are already set. */
      if(o.mode === 'iron' && lampGainFor(p.entry, 'PRAYER', after, o) > 0) best = {s:'PRAYER', sv:0};
      if(!best) for(const [s, top] of Object.entries(later)){
        /* combat-skill training also gives Hitpoints that later combat levels count on: leave it alone */
        if(COMBAT_TRAIN.has(s) || s === 'SLAYER') continue;
        const use = Math.min(lampGainFor(p.entry, s, after, o), Math.max(0, xpFor(top) - after.xp[s]));
        if(use <= 0) continue;
        const sv = xpMinutes(after, s, use, o);
        if(!best || sv > best.sv) best = {s, sv};
      }
      if(!best && o.defPure && p.entry.lamps.some(l => !l.skills || l.skills.includes('DEFENCE'))){
        /* never leave a lamp that could land on Defence unassigned on a pure */
        const l0 = p.entry.lamps[0];
        const pick = ['STRENGTH', 'ATTACK', 'HITPOINTS', 'PRAYER', 'MAGIC', 'RANGED'].find(s => (!l0.skills || l0.skills.includes(s)) && lvl(S, s) >= l0.min);
        if(pick) best = {s:pick, sv:0};
      }
      if(best){
        out[i].raw = lampRaw(p.entry, best.s);
        out[i].why = (out[i].why ? out[i].why.split(' | ')[0] : 'Quest') + ` | Lamps on ${SKILL_LABEL(best.s)}`;
        parsed[i] = parseRaw(out[i].raw);
      }
    }
    applyTask(S, parsed[i]);
  }
  return out;
}
