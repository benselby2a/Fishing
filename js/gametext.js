// What the game says as you fish. The interface's own words are in text.js.
import { weightText } from './bass.js';
// what is said as a fish swims off: a different one from last time. The second half is smaller, underneath
export const BACK = [['Off it goes,', 'with a story nobody will believe'], ['Away it swims,', 'mildly inconvenienced'], ['Away it goes,', 'with its dignity mostly intact'], ['Home it swims,', 'to be vague about its afternoon'], ['Off it slips,', 'having had better days'], ['Back it goes,', 'and not a word to the others']];
let turn = Math.floor(Math.random() * BACK.length);
export const GAME = {
  perfect: 'Perfect cast', perfectMore: 'Not a splash. Fish close by take notice', parted: ['The line\u2019s parted', 'Never wind against a snag. Twitch it free.'], big: 'Something big is behind it', refused: 'A big one turned away',
  why: { slower: 'Too fast for it. Wind slower.', faster: 'Too slow. Keep it moving.', pause: 'It wanted a pause.', twitch: 'It wanted a twitch.', good: 'So close. Cast tight to cover and try again.', home: 'It ran out of water. Cast further, or work it slower.', snag: 'The lure caught up.' },
  away: (w, most) => `About ${Math.round(w)} lb${most ? ', the biggest you’ve hooked and lost' : ''}.`,
  good: 'Good cast', force: { soft: ft => ['Too soft', `It fell ${ft} short. Use a bit more force.`], hard: ft => ['Too hard', `It went ${ft} too far. Use a bit less force.`], wide: 'Use a bit less force, and it’ll go straighter.' },
  beside: { weed: 'Beside the weed', rock: 'Tight to a rock', pier: 'Tight to the pier' },
  on_: { rock: 'on the rock', pier: 'on the pier', bank: 'on dry land' }, margin: 'close to the bank', openWater: 'open water',
  blocked: { rock: 'Off the rock and in', pier: 'Off the pier and in', bank: 'Just short of the bank', reeds: 'Just short of the reeds', edge: 'Just short of the edge' },
  // the daily challenge's introduction: the place, the weather, and the three famous fish that are about
  swims: { church: 'A weedy channel beside the island, shallow enough to keep you honest.', swellies: 'Rocks, boils and awkward currents. Bass wait behind the pinnacles for dinner to wash past.', bridge: 'Deep water, squeezed hard past Telford’s great pier.' },
  weather: { fair: 'It’s a fair day for it.', mist: 'Mist on the water, so a noisy lure on top may do well.', snow: 'There’s snow in the air, and the fish have gone deeper.', still: 'It’s flat calm. They’ll hear everything.', rain: 'It’s raining, so a noisy lure on top is harder to hear.', grey: 'It’s grey, and the fish have come up to look about.', windy: 'There’s a stiff breeze. A heavy, flashing lure stands out in the chop.' },
  famousFish: {
    'Cheeky Charlie': 'Follows a paddletail shad right in, then thinks better of it.', 'Jumping Jojo': 'Hits a minnow on the pause, then spends the fight in the air.', 'Tall Paul': 'Long, lean and quick. Chases a metal spoon.',
    'Mighty Jude': 'Sits tight to cover and won’t be hurried. Fond of a soft sandeel, slowly.', 'Terrible Trevor': 'Goes straight for the rocks. Has a weakness for metal spoons.', 'Fierce Louise': 'Smashes surface lures, and usually the line as well.',
    'Big Ben': 'The biggest on the Strait. Low light, a surface lure and a steady nerve.',
  },
  on: 'Fish on', onBig: 'This is a big one', famous: 'Easy does it', slipped: 'Didn’t take hold', slippedMore: 'Keep winding. It may come again.', early: 'Too soon', earlyMore: 'Wait for the thump',
  miss: 'Missed it', missMore: 'Keep winding. It may come again.', run: 'It\u2019s running', dive: 'One more dive',
  making: 'It\u2019s in the snags',
  ease: 'Thrashing: wind slower', leanOut: 'Snagged: lean the rod to pull it clear', slackLine: 'Too slack: keep winding', tooHard: 'Too tight: wind slower', steady: 'Slow and steady: it\u2019s tiring',
  leanLeft: 'Going right: lean left', leanRight: 'Going left: lean right', letRun: 'Running: wind slower', stop: 'Running: wind slower', windNow: 'Keep winding slowly', taking: 'It’s taking line: keep winding',
  lost: { pulled: ['The hook pulled out', 'When it runs one way, lean the other. Big ones need it.'], frayed: ['The line\u2019s cut', 'Frayed on the rocks. Lean the fish away from them, and wind slowly.'], snapped: ['The line\u2019s gone', 'Too much pressure on a running fish.'], tore: ['The hook tore out', 'You wound against it. When yellow and red slide left, wind slowly.'], slack: ['It slipped the hook', 'You wound too slowly, and the line went slack. Keep the needle out of the grey.'], threw: ['It threw the hook', 'Lean when you’re told, and wind slowly when it thrashes.'], snagged: ['Lost in the snags', 'Lean the rod early to turn it.'] },
  goodSpot: 'good spot',
  // where the biggest one within reach is lying
  lies: (kind, side, ft, deep) => `${{ rock: 'Tight to the rocks', pier: 'Beside the bridge pier', weed: 'Along the edge of the weed', shallow: 'In the shallows' }[kind] || 'Out'}, ${side < 0 ? 'to your left' : side > 0 ? 'to your right' : 'straight ahead'}, about ${ft} ft out. The water’s ${deep} ft deep there.`,
  tide: { dawn: 'Dawn, flood', midday: 'Midday, slack', evening: 'Evening, ebb' },
  facts: ['Bass grow slowly. A big one is older than most boats here.', 'They hunt sandeels, crabs and prawns, often in water barely over their backs.', 'Mind the first back fin and the gill covers: both are sharp.',
    'The biggest bass are nearly all females.', 'Bass spawn out at sea in late winter and spring, and the young grow up in estuaries.', 'Small ones are called schoolies, because they swim in shoals. Old ones hunt alone.'],
  get back() { return BACK[turn = (turn + 1 + Math.floor(Math.random() * (BACK.length - 1))) % BACK.length]; },
  title: w => w >= 10 ? 'Double-figure lunker' : w >= 8 ? 'Lunker' : w >= 5 ? 'A proper bass' : w >= 3 ? 'A decent bass' : w >= 1.9 ? 'Bass' : 'Schoolie',
};
// how a cast of this power, 0..1, went for force: '' about right, or 'soft' or 'hard'. GOOD: how far off the middle is still right, as the green on the gauge shows
export const GOOD = .13, forceOf = power => Math.abs(power - .5) <= GOOD + .015 ? '' : power < .5 ? 'soft' : 'hard';
// what to say of it. ft: how far it went past the ring, or short of it if less than 0
export const forceSaid = (force, ft) => { if (!force) return null; const n = Math.round(Math.abs(ft)), w = GAME.force[force](`${n} ft`); return force === 'hard' && ft < 1 ? [w[0], GAME.force.wide] : n < 1 ? [w[0], w[1].replace(/^[^.]*\. /, '')] : w; };
