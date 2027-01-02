# Plan: more locations

Built so far: Menai Strait (bass), St Martin's Point, Guernsey (pollack), Norfolk Broads (pike), Off Falmouth (bluefin tuna, unfinished and hidden).

## Next, in this order (the user, 31 December 2026)
Chesil Beach is dropped. Its scenery (`places/chesilview.js`) is spare.

1. **Lymington harbour: mullet.** Agreed.
2. **Off Falmouth: bluefin tuna.** Part-built and hidden. Waiting for the user's answers: may steering, Lift, the brake and the fastest time go, for casting, winding, leaning and three casts by weight, as on the Menai; and is the legends' theme *Poldark* or *Doc Martin*.

### Lymington harbour, Hampshire
- **Playing:** grey mullet, 2 to 8 lb, among the moored yachts. You see the shoal, and it scares easily: cast softly past it and wind through without a splash. Too hard a cast scatters it, so the force of the cast matters here for the first time. Hooked, they run for the mooring ropes, which work as the Menai's rocks do. All else is as on the Menai.
- **Novice:** a small one from a settled shoal. **Skilled:** soft, exact casts to the big ones at the edge.
- **Scenery:** Town Quay with Christmas lights in the rigging, masts, saltmarsh, the Isle of Wight beyond.
- **Reuses:** the casting force, line, fight, mat and boats' shapes. **New:** the harbour, yachts and ropes, the mullet and how a shoal scares.
- **Legends (approved):** *Dad's Army*. Captain Mainwaring 8 lb 4 oz, head of the shoal; Warden Hodges 7 lb 8 oz, under the quay lights; Sergeant Wilson 7 lb, by the smartest yachts; Corporal Jones 6 lb 8 oz, last to turn, panics first; Private Frazer 6 lb, dark water under the quay; Private Walker 5 lb 8 oz, behind the fishing boats, takes anything shiny; Private Godfrey 5 lb, shallows by the marsh, slow to bite; Private Pike 4 lb 8 oz, close to the Sergeant.
- **Approved too:** three swims. *Town Quay* (the default, and the daily one): the end of the Town Quay pontoon, looking back at the Ship Inn. *The Outlet*: the basin above the railway bridge, at the end of Almansa Way, where the river comes in under Bridge Road; mullet hold where the water comes out. *Bath Road*: the end of the pontoon by the yacht club, with the marsh and the island. The train goes over the bridge every minute or so. Lures: small silver spinner (the daily one), small gold spinner, tiny white jig. Hidden (`soon`) until the user has approved it, and only then in the daily challenge.
- **Built so far:** Town Quay, the Outlet and Bath Road, and the whole game at each (`places/?place=lymington&swim=quay|outlet|bath`). On the menu since version 127, and in the daily challenge from 2027-01-01. Bath Road had a ferry, with a wash that scattered the shoals; the user had it taken out on 2027-01-01, so don't put it back.
- **Where it comes from:** banks, buildings, pontoons and railway from OpenStreetMap (`tools/build_lymington.py`), heights from EU-DEM. The Ship Inn is from a photograph; the Outlet from the user's own photographs, which are private: never put them in the repo. The houses across the basin are not on the map and are placed by eye. Still to be confirmed: any rule about rod fishing there, and the mullet's season. Bath Road's banks, pontoons, buildings, marsh, and beacons are from the map (`tools/build_bath.py`); the look of the yacht club is from general knowledge, not from a photograph.

## What earns a place
- You do something the other locations don't ask of you, all the time the line is out.
- A novice lands something on the first go or two; skill shows in the score.
- One go takes two to five minutes, and a day's score fits on one line.
- It looks right at Christmas, or can be made to.

## At a glance
| | Location | Fish | What is new to do | Daily challenge | Right for midwinter? | Size |
|---|---|---|---|---|---|---|
| 1 | Frozen lake, Finnish Lapland | Perch, Arctic char | Pick a hole, jig straight down | Three minutes, heaviest total | Yes, though the exact weeks need checking | Small |
| 2 | Sound of Jura, off Oban | Flapper skate | Hold bottom in the tide, then prise a giant off it | One skate, same for all, fastest | Yes, from a boat in deep water | Medium |
| 3 | River Test, Hampshire | Brown trout | Let the river bring the fly down to a trout you can see | Three casts, as on the Menai | Out of season from November to March | Large |
| 4 | English estate lake | Roach, rudd, perch, carp | Feed little and often, watch a float | Three minutes, heaviest total | Roach and perch yes; rudd and carp are slow | Medium |
| 5 | Wreck off Plymouth | Pollack | Drop, wind up, stop the dive | Three drops, heaviest total | Yes, weather allowing | Medium |
| 6 | Lofoten, Norway | Migrating cod (skrei) | Find the depth of a shoal on a sounder | Three drops, heaviest fish | From January to April | Small after 5 |
| 7 | The Lizard, Cornwall | Ballan wrasse | Hop a lure through rock, pull at once | Three casts, heaviest total | No: a warmer-water fish | Small |
| 8 | River Tay, Perthshire | Salmon | Swing a fly across, then follow it down the bank | One fish, same for all, fastest | No: closed at Christmas, and the opening date needs checking | Large |

## The order I would build the rest
1. **Frozen lake.** The most Christmassy, the least scenery to draw, and a new way to fish.
2. **Oban skate.** Uses Falmouth's boat, swell and long fight.
3. **River Test.** The first running water, which the Tay needs as well.
4. **Estate lake**, then **Plymouth**, **Lofoten**, **the Lizard** and **the Tay**.

Stop after any one: each is finished before the next begins.

## Location by location

### 1. Frozen lake, Finnish Lapland
- **Playing:** eight holes are drilled in the ice. Choose one, drop, and jig with taps. A small sounder shows the lure and any fish rising to look; a steady lift keeps one coming and a jerk scares it. The bite is a twitch of the rod tip. Holes go quiet after two or three fish, so the choice is when to move.
- **Novice:** small perch within 20 seconds. **Skilled:** holds the lure just above a char for longer, and moves before a hole dies.
- **Scenery:** snow, spruce, a red hut with smoke, low blue light. Evening has the northern lights.
- **Reuses:** snow, sky, rod, `stage.js`. **New:** ice and holes, short rod, sounder, perch and char.
- **Risk:** looking down a hole could be dull. The sounder and the sky have to carry it, so test those first.

### 2. Sound of Jura, off Oban
- **Playing:** drop to the bottom in deep water. The tide lifts the lead, so let out line to hold bottom. A skate settles on the bait: wait, or strike early and miss. It then clamps to the sea bed, and only steady lifting breaks the hold. After that it is heavy, with two or three dives.
- **Novice:** everybody hooks up; lifting in time with the swell gets it moving. **Skilled:** breaks the hold sooner and never lets it get back down.
- **Scenery:** snowy hills of Mull and Jura, grey swell, seals.
- **Reuses:** Falmouth's boat, swell, brake, strength and fight. **New:** the hills, tide on the line, the skate.
- **To respect:** the skate is protected and goes back, always. It is measured at the boat and let go, as the tuna is.

### 3. River Test, Hampshire: brown trout
Asked for by the user on 2027-01-02. A plan only: nothing is built, and the points marked **?** await the user's answer. It replaces the older grayling idea.

- **What is new:** running water you can see into. The current brings the fly back to you, so you wind only to keep the line just tight. Everything else is as on the Menai: cast, reel, twitch, strike, lean, three casts, score by weight.
- **Playing:** pick out a trout holding in the gravel between the weed. Cast upstream of it, so the fly comes down to it at the river's pace. Too slack and you feel nothing; too fast and the fly drags, which puts it off. A twitch as the fly reaches the fish lifts it, and that is when it takes. A cast on its head frightens that fish only, not the river.
- **The fight:** trout run for the weed beds, which act as the Menai's rocks do. Downstream they have the current behind them. Same gauge, leaning and safe winding speeds as elsewhere; about as long as a bass.
- **Novice:** 1 to 2 lb fish from the near run on a fair drift. **Skilled:** the big one under the far bank or the bridge, one narrow lane further out.
- **Flies (?):** Pheasant Tail Nymph (the daily one: good at everything), Freshwater Shrimp (sinks fast, for deep water), Mayfly Nymph (big: fewer takes, larger fish). All sink, so the depth chart works as it does elsewhere.
- **Swims (?):**
  - *The Mayfly* (`mayfly`, the default): the pub's terrace, just below the A3057 bridge, looking upstream. The river splits in two at the pub. Trout lie in the shade of the bridge and along the crease where the water divides.
  - *The Old Railway Bridge* (`railbridge`): the wooden footpath bridge about 230 m upstream, on the line of the old Andover railway. Side streams meet just above it, making a deeper pool. Open meadow and alder wood.
  - *The Bunny* (`bunny`): the small road bridge on the lane of that name, about 290 m south-east of the Peat Spade in Longstock. The Eel Pot Hut, the eel traps and their footbridge are about 30 m upstream, in full view. Narrow and quick above the bridge, wide and slow below.
- **Scenery:** hoar frost on the meadows, bare willows and alders, mist on the water at dawn (the Test stays warmer than the air), smoke from the pub's chimney and lights along its terrace, swans, a kingfisher, a heron. River sounds of its own, with no gulls.
- **Season:** brown trout are closed on the Test from 1 November to 2 April (from a search of the gov.uk byelaws, whose page could not be opened from here: check it). So the game is out of season at Christmas (?).
- **Legends (?):** theme chosen by the user. The names are of real people, so they stay out of this public file until approved.
- **Daily challenge (?):** hidden (`soon`) until approved, then in the rotation.
- **Reuses:** the whole of `swimplay.js`, the depth chart, line, fight, mat and cards; `current()` in `harbour.js` and the boil in `outlet.js`; the Broads' banks; the Menai's trees. **New:** a `river.js` of rules (flow, lanes, weed, who sees the cast), a clear river bed with weed that waves, the trout, three sets of scenery, the flies.
- **Maps:** OpenStreetMap has the channels, bridges, hut and buildings at both ends. It has no depths and no pictures, so the pub, the bridges and the hut need photographs.

Steps, each finished before the next:
1. One still picture of *The Mayfly*, upright and sideways, for the user's approval. The water is the risk: if it does not look like a chalk stream, stop there.
2. The rules in Node: the flow, the drift, the weed, the fight. Checked against the Menai for hooking (90, 50 and 25 days in 100) and for Hold and one turn a second being safe on the biggest fish.
3. The trout, the flies and the legends, with their museum pictures.
4. The Mayfly played through; the user tries it from a private address.
5. The other two swims, side by side, once the first is approved.
6. Shimmer, speed and every check in "What every location needs"; then the menu, the boards (client and server) and the daily rotation.

### 4. English estate lake
- **Playing:** a float beside the lily stems. Throw in a little bait, in the same spot, at a steady beat: too much feeds them full, too little loses them. Watch the float, as each fish moves it differently, and strike when it goes. Later, bubbles mean a carp.
- **Novice:** a roach a minute. **Skilled:** builds the swim, then chooses to wait for the carp.
- **Scenery:** a small lake, boathouse, big house across the water, mist.
- **Reuses:** the Broads' still water, reeds and banks. **New:** float, feeding, four fish.
- **Note:** this was the very first idea for the game.

### 5. Wreck off Plymouth
- **Playing:** the boat drifts across a wreck shown on the sounder. Drop to it, count the turns up, and a pollack hits on the way. It crash-dives at once: hold it for three seconds or it is in the wreck. Closer to the wreck means bigger fish and more lost gear.
- **Novice:** fishes high and catches small ones. **Skilled:** drops within a yard of the steel.
- **Reuses:** Falmouth's boat and swell, and the sounder from 1. **New:** wreck, pollack, a drift.
- **To respect:** pollack stocks are low and a three-fish limit was agreed for 2026. Three drops keeps to that.

### 6. Lofoten, Norway
- **Playing:** as Plymouth but over a shoal in open water. The fish hang at one depth that shifts; heavier jigs get there faster but fish worse. The big ones lie under the small ones.
- **Scenery:** red cabins on stilts, peaks straight out of the sea, a low sun.
- **New:** the coast and the cod. Cheap once 5 is done.

### 7. The Lizard, Cornwall
- **Playing:** hop a soft lure down a rocky gully. Taps come first, then a pull. Wind hard straight away, or it is in a hole.
- **Closest to the Menai**, so it could be a quick one, but also the least different.

### 8. River Tay, Perthshire
- **Playing:** cast across, let the fly swing round, take a step, repeat, covering the pool. Then a long fight in fast water, walking the bank to stay level.
- **Needs** the Test's river first. The British record, 64 lb, came from the Tay in 1922, which makes a good museum piece.

## More swims where we are already
Much cheaper than a new location: the same scenery from another place, adding only what is needed. Guernsey (Telegraph Bay, the Pea Stacks) and Norfolk (Reedy Dyke, Boathouse Bay) now have three each, listed in `js/swims.js`. The first is the default for free fishing; the daily challenge uses them all in turn (`TOURS` in `js/challenge.js`), so a new one needs a new line there, its three `pics/day-*` views, and the same chances as the rest.
- **Guernsey:** a harbour wall at night under a lamp, with the shoal close in.
- **Falmouth:** further out, with fewer birds and bigger fish.

## What every location needs
**It behaves as the Menai Strait does** (the user's rule, 2026-12-26): the same screens, controls, layout, prompts and scoring. Only the scenery, the fish and what they like change. Use the shared parts; never make a place its own version of one. If a place can't work like the Menai, ask first.

### Ask the user first
One message, with a suggestion for each, before any code:
1. **Where exactly**, and where you stand: bank, staging, rocks or boat.
2. **Which fish**, and what makes it different to catch.
3. **Theme for the legends** (the Menai has friends and family, Guernsey *Only Fools and Horses*, Norfolk *Harry Potter*), then the names, weights, favourite lure and a line about each, for approval; and the swims, times and weather each likes (`LIKES` in `js/about.js`).
4. **Lures:** which three, and which is the daily challenge's.
5. **Anything a local would look for** in the view, and a photo if they have one.
6. **When it joins the daily challenge**, and whether it is hidden from the menu until then.

Then one still picture for approval before the rest is built.

### The same as the Menai
| What | Where it comes from |
|---|---|
| Start card: three points at most, the legends about, where to cast | `places/locals.js`, `words.js` |
| Reel, pad, twitch, strike and lean buttons, upright, sideways and left-handed | `js/ui.js`, `js/input.js` through `places/panel.js` |
| Good places to cast shown as circles, some beside things you can see | `places/aim.js`, `js/cues.js` |
| Interest bar, depth chart, distance; every tip changes the fish's mind | `js/depthchart.js`, `places/heed.js` |
| Advice only in the one yellow pill, never repeated in white | `js/ui.js` |
| Nothing shimmers as you pan: list the place in `PLACES`, and look at its pictures before showing anyone | `tools/shimmer.mjs`, `tests/shimmer.test.mjs`, "Shimmering" in `DESIGN.md` |
| Line lies over anything solid, and a ripple where it meets the water | `js/drape.js`, `js/entry.js` |
| A named fish is only "a big one" until it is landed | `swimplay.js` |
| Fish on the mat in its hat, details, shared picture, let go | `places/haul.js`, `js/postcard.js` |
| Three casts in the daily, six on open fishing, count, summary and shared picture | `places/play.js`, `js/daycard.js` |
| Three lures with rating bars that are true | `places/ratings.js` |
| Three legends a day, museum page, high scores by area | `js/museum.js`, `js/boardrules.js` |
| Loading screen with its own words, sound, pause, settings | `js/loader.js`, `js/text.js` |

### As hard as the Menai
In the daily a player of average skill hooks one, two and three fish on about 90, 50 and 25 days in 100 (`LUCK` in `js/daily.js`), and skill earns more. Compare with `tools/compare.mjs`.

### Tests
The rules in Node, one go played through in `placespage`, and the place added to `heed`, `places`, `placeshand` and `board`.

## Before the fifth
- **Try the first four on an iPhone.** Nobody has yet. Speed, heat and how the buttons feel should shape the rest.
- **Loading:** each location fetches only what it needs, and that has to stay so.
- **The menu:** four places fit as two rows. Beyond six it wants a list with pictures.
- **A lesson for each:** the first time somewhere, a slow, guided minute, as the Menai has.

## Still to check
Finnish seasons and permits, the Tay's dates, and the current pollack rules, before any of them is described as fact in the game.
