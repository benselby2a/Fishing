// Word from the locals: what the card before each trip away from the Menai Strait says, in the main game's own layout (showTips in js/ui.js). No page or three.js here.
// Everything on it is read off the water you are about to fish. g: the rules, just started. today: the challenge, or null
import { T } from '../js/text.js';
import { MUSEUM } from '../js/museumtext.js';
import { PIKES } from './pikelegends.js';
import { goodSpots, depth as depthB, YOU as STAGING } from './broads.js';
import { WORDS } from './words.js';
const FT = 3.281, side = a => a < -.3 ? 'left' : a > .3 ? 'right' : 'ahead';
const place = (you, s, deep) => [WORDS.locals[side(Math.atan2(s.x - you.x, you.z - s.z))], Math.round(Math.hypot(s.x - you.x, s.z - you.z) * FT / 10) * 10, Math.round(deep * FT)];
const PLACES = {
  reef(g, W, had) {
    const s = g.spots()[0];
    return { who: g.fish.filter(f => f.name).map(f => ({ name: f.name, had: had.includes(f.name), size: had.includes(f.name) ? T.tips.had : T.tips.about(Math.round(f.w)), about: `${W.name[f.kind]}. ${(f.kind === 'bass' ? MUSEUM.twitched : MUSEUM.paces)[f.likes]}.` })), where: s ? W.where(...place(g.you, s, g.depth(s.x, s.z))) : W.drift };
  },
  broads(g, W, had) {
    const out = s => Math.hypot(s.x - STAGING.x, s.z - STAGING.z), s = goodSpots(g).sort((a, b) => out(a) - out(b))[0], lie = s && g.fish.map(f => f.lie).filter(l => Math.hypot(l.x - s.x, l.z - s.z) < 4)[0];
    return { who: g.fish.filter(f => f.name).map(f => { const p = PIKES.find(p => p.name === f.name); return { name: p.name, had: had.includes(p.name), size: had.includes(p.name) ? T.tips.had : T.tips.about(Math.round(p.w)), about: `${MUSEUM.pikeHaunts[p.haunt]}. ${MUSEUM.beats[p.beat]}.` }; }), where: s ? W.where(MUSEUM.pikeHaunts[lie?.at || 'reeds'], ...place(STAGING, s, depthB(s.x, s.z))) : W.sub };
  },
  falmouth: (g, W) => ({ who: [{ name: W.fish, size: g.set ? T.tips.about(g.set) : W.sizes, about: W.habits }], where: W.where }),
};
export function locals(name, g, { today = null, time, sky, had = [] }) {
  const W = WORDS[name], L = WORDS.locals, M = T.tips, { who, where } = PLACES[name](g, W, had), kind = today && (today.practice ? WORDS.practice : WORDS.daily);
  return { title: kind ? kind.title : M.title, when: `${W.title}. ${T.menu.skies[time]?.[sky] || ''}`, intro: today ? `${today.practice ? WORDS.practice.why + '. ' : ''}${WORDS.daily.rule[name]}` : W.casts || '', whoTitle: M.who, who,
    rows: [[M.where, where], W.lure ? [M.lure, W.tell_, W.lure, W.lureName || T.lureNames[W.lure]] : [L.how, W.tell_], [M.big, W.big]] };
}
