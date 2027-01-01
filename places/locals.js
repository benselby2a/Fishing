// Word from the locals: what the card before each trip away from the Menai Strait says, in the main game's own layout (showTips in js/ui.js). No page or three.js here.
// Everything on it is read off the water you are about to fish. g: the rules, just started. today: the challenge, or null
import { swimAt } from '../js/swims.js';
import { T } from '../js/text.js';
import { MUSEUM } from '../js/museumtext.js';
import { PIKES } from './pikelegends.js';
import { goodSpots, depth as depthB, YOU as STAGING } from './broads.js';
import { WORDS } from './words.js'; import { RATINGS } from './ratings.js'; import { MULLETS } from './mulletlegends.js'; import { depth as depthL } from './harbour.js';
const FT = 3.281, side = a => a < -.3 ? 'left' : a > .3 ? 'right' : 'ahead';
const place = (you, s, deep) => [WORDS.locals[side(Math.atan2(s.x - you.x, you.z - s.z))], Math.round(Math.hypot(s.x - you.x, s.z - you.z) * FT / 10) * 10, Math.round(deep * FT)];
const PLACES = {
  reef(g, W) {
    const s = g.spots()[0];
    return { who: g.fish.filter(f => f.name).map(f => ({ name: f.name, lb: Math.round(f.w), size: T.tips.about(Math.round(f.w)), about: `${MUSEUM.reefHaunts[f.haunt]}. ${MUSEUM.paces[f.likes]}.` })), at: s, where: s ? W.where(...place(g.you, s, g.depth(s.x, s.z)), s.reef.rock) : W.drift };
  },
  broads(g, W) {
    const out = s => Math.hypot(s.x - STAGING.x, s.z - STAGING.z), s = goodSpots(g).sort((a, b) => out(a) - out(b))[0], lie = s && g.fish.map(f => f.lie).filter(l => Math.hypot(l.x - s.x, l.z - s.z) < 4)[0];
    return { who: g.fish.filter(f => f.name).map(f => { const p = PIKES.find(p => p.name === f.name); return { name: p.name, lb: Math.round(p.w), size: T.tips.about(Math.round(p.w)), about: `${MUSEUM.pikeHaunts[p.haunt]}. ${MUSEUM.beats[p.beat]}.` }; }), where: s ? W.where(MUSEUM.pikeHaunts[lie?.at || 'reeds'], ...place(STAGING, s, depthB(s.x, s.z))) : W.sub, at: s };
  },
  lymington(g, W) {
    const s = g.spots()[0], [side, ft, deep] = place({ x: 0, z: 0 }, { x: s.x, z: -s.z }, depthL(s.x, s.z));
    return { who: g.fish.filter(f => f.name).map(f => { const p = MULLETS.find(p => p.name === f.name); return { name: p.name, lb: Math.round(p.w), size: T.tips.about(Math.round(p.w)), about: `${MUSEUM.harbourHaunts[p.haunt]}. ${MUSEUM.ways[p.likes]}.` }; }), where: W.where(W.shoal, side, ft, deep), at: s };
  },
  falmouth: (g, W) => ({ who: [{ name: W.fish, size: g.set ? T.tips.about(g.set) : W.sizes, about: W.habits }], where: W.where }),
};
export function locals(name, g, { today = null, time, sky, had = [], lure = null }) {
  const W = WORDS[name], L = WORDS.locals, M = T.tips, { who, where } = PLACES[name](g, W), kind = today && (today.practice ? WORDS.practice : WORDS.daily);
  return { title: kind ? kind.title : M.title, when: `${W.title}. ${T.menu.skies[time]?.[sky] || ''}`, intro: today ? `${today.practice ? WORDS.practice.why + '. ' : ''}${WORDS.daily.rule[name]}` : W.casts || '', whoTitle: M.who, who,
    rows: [[M.where, where], lure ? [M.lure, lure.how, lure.id, lure.name] : [L.how, W.tell_], [M.big, W.big]] };
}
// the same for the main game's own card, showTips in js/ui.js. left: casts still to make, on a challenge. again: asked for while fishing
export function tipsFor(name, g, { today = null, time, sky, swim, had = [], lure: on, left, again }) {      // on: the lure in use. Before a free trip any of them can be picked; a challenge has one for everybody
  const W = WORDS[name], lures = W.lures.map(l => ({ ...l, ...RATINGS[name][l.id] })), lure = lures.find(l => l.id === on.id), P = today?.practice, { who, where, at } = PLACES[name](g, W), seen = at && g.fish.find(f => f.name && !had.includes(f.name) && Math.hypot(f.x - at.x, f.z - at.z) < 6);
  return { title: P ? WORDS.practice.title : '', kind: W.guide.kind, place: swim ? `${swim.name}, ${W.title}` : W.title, when: T.menu.skies[time]?.[sky] || '', lure, lures: !today && !again && lures, where, named: seen?.name, big: W.big, again, begun: again || !!today && left < g.most,
    swim: today && { casts: left, name: swim?.name, place: P ? WORDS.practice.why : !swim?.about || name === 'lymington' || swim === swimAt(name) ? W.place : swim.about, sky: WORDS.sky[sky] || '' }, fish: who.map(f => ({ name: f.name, lb: f.lb, about: f.about, fave: !today && lures.find(l => l.id === g.fish.find(o => o.name === f.name).fave).name })) };
}
