// What the game says as you fish. The interface's own words are in text.js.
import { weightText } from './bass.js';
export const GAME = {
  perfect: 'Perfect cast', perfectMore: 'Not a splash. Fish close by take notice', parted: ['The line\u2019s parted', 'Never wind against a snag. Twitch it free.'], big: 'Something big is behind it', refused: 'A big one turned away',
  why: { slower: 'Too fast for it. Wind slower.', faster: 'Too slow. Keep it moving.', pause: 'It wanted a pause.', twitch: 'It wanted a twitch.', good: 'So close. Cast tight to cover and try again.', home: 'It ran out of water. Cast further, or work it slower.', snag: 'The lure caught up.' },
  away: (w, most) => `About ${Math.round(w)} lb${most ? ', the biggest you’ve hooked and lost' : ''}.`,
  ranks: ['Beginner', 'Off the mark', 'Angler', 'Regular', 'Lunker hunter', 'Double figures', 'Old hand', 'Legend of the Strait'],
  // name, and how
  goals: {
    first: ['Off the mark', 'Land a bass'], legal: ['Over the limit', 'Land one of 42 cm or more'], five: ['Getting the hang of it', 'Land 5 bass'],
    spots: ['Knows the Strait', 'Land one at all three spots'], lures: ['Full tackle box', 'Land one on every lure'], proper: ['A proper bass', 'Land a 5 lb bass'],
    lunker: ['Lunker', 'Land an 8 lb bass. They only take a lure that’s worked well'], fifty: ['Part of the scenery', 'Land 50 bass'], double: ['Double figures', 'Land a 10 lb bass'],
    charlie: ['Cheeky Charlie', 'About 10 lb. Hangs round the bridge, and can’t leave a shad alone'], jojo: ['Jumping Jojo', 'About 11 lb. Patrols the Swellies. Likes a minnow, and hates being hooked'],
    paul: ['Tall Paul', 'About 12 lb and very long. Keeps to the bridge. Falls for a metal spoon'], jude: ['Mighty Jude', 'About 13 lb. Under the bridge. Wants a soft sandeel, nicely worked'],
    trevor: ['Terrible Trevor', 'About 14 lb, scarred and bad-tempered. Under the bridge, after a metal spoon'], louise: ['Fierce Louise', 'About 15 lb. Runs the Swellies. Smashes lures off the top'],
    soup: ['Aunty Soup', 'About 8 lb. Keeps to the shallows by Church Island. A soft sandeel, slowly'], katie: ['Galloping Katie', 'About 9 lb. Laps Church Island at speed. Likes a surface lure'],
    sofie: ['Viking Sofie', 'About 10 lb. Settled by Church Island. Likes a minnow'], matt: ['Bearded Matt', 'About 11 lb. Lurks behind the Swellies’ pinnacles. Likes a shad'],
    keena: ['Unstoppable Keena', 'About 13 lb. Works the bridge. Takes a metal spoon, and then the line'], john: ['Big John', 'About 16 lb. The Swellies’ second biggest. Likes a shad'],
    ben: ['Big Ben', 'About 18 lb, and the biggest of all. Seen some dawns and evenings at the Swellies, more often by regulars. Takes off the top'],
  },
  good: 'Good cast', short: 'Dropped short', long: 'Gone long',
  beside: { weed: 'Beside the weed', rock: 'Tight to a rock', pier: 'Tight to the pier' },
  on_: { rock: 'on the rock', pier: 'on the pier', bank: 'on dry land' }, margin: 'close to the bank', openWater: 'open water',
  blocked: { rock: 'Off the rock and in', pier: 'Off the pier and in', bank: 'Just short of the bank' },
  // the daily challenge's introduction: the place, the weather, and the three famous fish that are about
  swims: { church: 'A weedy channel beside the island, shallow enough to keep you honest.', swellies: 'Rocks, boils and awkward currents. Bass wait behind the pinnacles for dinner to wash past.', bridge: 'Deep water, squeezed hard past Telford’s great pier.' },
  weather: { fair: 'It’s a fair day for it.', mist: 'Mist on the water, so a noisy lure on top may do well.', snow: 'There’s snow in the air, and the fish have gone deeper.', still: 'It’s flat calm. They’ll hear everything.' },
  famousFish: {
    'Cheeky Charlie': 'Follows a paddletail shad right in, then thinks better of it.', 'Jumping Jojo': 'Hits a minnow on the pause, then spends the fight in the air.', 'Tall Paul': 'Long, lean and quick. Chases a metal spoon.',
    'Mighty Jude': 'Sits tight to cover and won’t be hurried. Fond of a soft sandeel, slowly.', 'Terrible Trevor': 'Goes straight for the rocks. Has a weakness for metal spoons.', 'Fierce Louise': 'Smashes surface lures, and usually the line as well.',
    'Aunty Soup': 'Won’t be rushed. Offer a soft sandeel, slowly.', 'Galloping Katie': 'Off at a gallop once hooked. Comes up for a surface lure.', 'Viking Sofie': 'Polite, until hooked. Partial to a minnow.',
    'Bearded Matt': 'Look for the goatee. Follows a paddletail shad.', 'Unstoppable Keena': 'Pulls like a tractor. Takes a metal spoon.', 'Big John': 'Second only to Big Ben. Likes a paddletail shad, and never swims alone.',
    'Big Ben': 'The biggest on the Strait. Low light, a surface lure and a steady nerve.',
  },
  on: 'Fish on', famous: 'Easy does it. Everyone wants this one.', slipped: 'Didn’t take hold', slippedMore: 'Keep winding. It may come again.', early: 'Too soon', earlyMore: 'Wait for the thump',
  miss: 'Missed it', missMore: 'Keep winding. It may come again.', jump: 'Stop winding!', run: 'It\u2019s running', dive: 'One more dive',
  making: 'It\u2019s in the snags', caughtUp: 'Caught up', free: 'Twitch to pull it free',
  ease: 'Thrashing: stop winding', leanOut: 'Snagged: lean the rod to pull it clear', slackLine: 'Slack line: wind!', tooHard: 'Too tight: ease off',
  leanLeft: 'Going right: lean left', leanRight: 'Going left: lean right', letRun: 'Let it run', stop: 'Running: stop winding', windNow: 'It\u2019s tiring: wind',
  lost: { pulled: ['The hook pulled out', 'When it runs one way, lean the other. Big ones need it.'], frayed: ['The line\u2019s cut', 'Frayed on the rocks. Lean the fish away from them, and wind gently.'], snapped: ['The line\u2019s gone', 'Too much pressure on a running fish.'], tore: ['The hook tore out', 'You wound against it. When yellow and red slide left, stop winding.'], slack: ['It slipped the hook', 'The line went slack. Keep winding when the fish rests.'], threw: ['It threw the hook', 'Keep the line tight, and stop winding when it thrashes.'], snagged: ['Lost in the snags', 'Lean the rod early to turn it.'] },
  goodSpot: 'good spot',
  // where the biggest one within reach is lying
  lies: (kind, side, ft, deep) => `${{ rock: 'Tight to the rocks', pier: 'Beside the bridge pier', weed: 'Along the edge of the weed', shallow: 'In the shallows' }[kind] || 'Out'}, ${side < 0 ? 'to your left' : side > 0 ? 'to your right' : 'straight ahead'}, about ${ft} ft out. The water’s ${deep} ft deep there.`,
  tide: { dawn: 'Dawn, flood', midday: 'Midday, slack', evening: 'Evening, ebb' },
  facts: ['Bass grow slowly. A big one is older than most boats here.', 'They hunt sandeels, crabs and prawns, often in water barely over their backs.', 'Mind the first back fin and the gill covers: both are sharp.',
    'The biggest bass are nearly all females.', 'Bass spawn out at sea in late winter and spring, and the young grow up in estuaries.', 'Small ones are called schoolies, because they swim in shoals. Old ones hunt alone.'],
  back: 'Off it goes',
  title: w => w >= 10 ? 'Double-figure lunker' : w >= 8 ? 'Lunker' : w >= 5 ? 'A proper bass' : w >= 3 ? 'A decent bass' : w >= 1.9 ? 'Bass' : 'Schoolie',
};
