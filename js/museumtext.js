// What the labels say in the museum, opened from the logbook. Weights, ages, haunts and lures come from the game's own rules: see museum.js
export const MUSEUM = {
  open: 'Local history', openMore: 'The Strait, and its seven legends', title: 'Local history', back: 'Back to the logbook',
  intro: 'A small collection concerning the Menai Strait and its larger residents. Please don’t tap the glass.',
  strait: 'The Strait', legends: 'The legends', legendsMore: 'Seven bass that everybody here knows by name.', exhibit: n => `Exhibit ${n}`,
  places: [
    ['The bridge', '1826', 'Thomas Telford’s suspension bridge opened in January 1826. Until then you took the ferry, and cattle bound for market had to swim.'],
    ['The Swellies', 'Pwll Ceris', 'The tide comes in from both ends of the Strait and argues about it here, at seven knots or more. HMS Conway, a training ship, was wrecked on these rocks in 1953.'],
    ['Church Island', 'Ynys Tysilio', 'Named after St Tysilio. The little church has stood here since the early fifteenth century, and the bass have been missing the service ever since.'],
  ],
  labels: { weight: 'Weight', age: 'Age', haunt: 'Usual haunt', weak: 'Susceptible to', when: 'Best tried' },
  about: lb => `About ${lb} lb`, years: n => `About ${n} years`, haunts: ['Church Island', 'The Swellies', 'Under the Bridge'],
  when: { shad: 'Dawn or evening, in mist', surface: 'Dawn or evening, in mist or flat calm', minnow: 'Dawn or evening', metal: 'Evening, or in falling snow', soft: 'Midday, or in falling snow' },
  landed: n => n === 1 ? 'Landed by you, once' : n === 2 ? 'Landed by you, twice' : `Landed by you, ${n} times`, notYet: 'Still at large',
  profiles: {
    'Cheeky Charlie': 'Known by the dark spots along the flank, and for following a lure right to your boots before leaving. Has seen more anglers than the tackle shop.',
    'Jumping Jojo': 'Brassy, and rarely in the water for long once hooked. Holds the local record for time spent in the air.',
    'Tall Paul': 'Long, lean and quick, with a ragged fin nobody has explained. Will chase anything shiny, and usually catches it.',
    'Mighty Jude': 'Olive-backed and in no hurry. Sits behind the great pier and lets dinner come past. Has outlasted three generations of rod.',
    'Terrible Trevor': 'The scar is from a propeller. The propeller came off worse. Heads straight for the rocks when hooked, and generally gets there.',
    'Fierce Louise': 'Blue across the back and short of temper. Takes lures off the top with a noise like a dropped piano, and tends to keep them.',
    'Big Ben': 'The biggest on the Strait: pale, broad and seldom seen. Bass of this size are nearly always female, but the name had stuck by then.',
  },
};
