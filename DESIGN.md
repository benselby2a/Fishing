# Christmas Fish Challenge: how the parts fit

First person 3D sea bass lure fishing from the rocks of the Menai Strait, North Wales, between Anglesey and the mainland. You stand on a rock ledge on the
Anglesey side: Church Island and its tiny chapel (St Tysilio's) to the west, the Swellies' rocks in front, Telford's suspension bridge (1826) to the east, wooded banks
opposite, Snowdonia's mountains beyond them to the south-east. Distances are squeezed. European sea bass (Dicentrarchus labrax): silver, spiny, two dorsal fins.
Phones first (iPhone Safari, portrait and landscape, 60 fps), desktop too. The goal is lunkers (8 lb and over); double figures is the fish of a lifetime. Every fish goes back.
Plain ES modules, no build step, no CDN, three.js r180 in `lib/`. One job per file, under 500 lines. Everything original: no real tackle brands,
no assets from elsewhere: textures drawn on canvas or in shaders, except the sounds, which are real recordings (sounds/, credited in sounds/CREDITS.md) with synthesised ones for the rest and as a fallback. No emoji in the interface. British spelling, dry and brief.
Map numbers come only from `js/strait.js`. Anything drawn that can be under water uses `murk()` from `js/murk.js`. Metres; water at y = 0.
The time picked sets the tide (`TIDE`): dawn a good flood running east, midday nearly slack, evening a hard ebb running west.

**A turn:** `aim` (arrows move a ring on the water) > flick > `cast` (lure flies) > `retrieve` (wind the handle; speed, pauses and twitches
work the lure; a bass follows, then hits) > strike > `fight` (wind when it tires, lean the rod to turn it) > `land` > `catch` (fish on the wet mat with its rule) > `aim`.

## js/bass.js, js/fight.js (rules, no three.js; tested in Node by tests/fish.test.mjs)
```
LURES = [{ id, name, tip, how }]  // ids: 'surface' (floats; twitch and pause, 'walks'), 'minnow' (hard lure, dives a little; steady wind with pauses), 'metal' (spoon; casts far, sinks, wind fast), 'soft' (weedless soft sandeel; sinks, slow with hops, best in weed)
new Water(rand, time)      // time: 'dawn' | 'midday' | 'evening'
 .fish [{ id, w (lb), len (m), x, z, y (metres BELOW the surface, +), h (heading: moves along cos h, sin h), speed, turn, state, name? }]
 .cast(x, z, lureId)      // lure lands
 .lure null or { id, x, z, y (depth +), speed, h, action 0..1 (how well you are working it now), advice ('slower'|'faster'|'pause'|'twitch'|'good'), caught: null|'weed'|'rock' }
 .update(dt, { wind, twitch, from })  // wind: metres of line a second; twitch: true on the step of a rod twitch; from {x,z}: water below the rod tip
 .interest 0..1           // how keen the nearest following bass is
 .bite null or { fish, t, window }    // it has hit: strike now
 .strike() -> 'hooked' | 'early' | 'nothing'
 .tide                    // -1..1; the current carries lure and fish
 .home                    // true once the lure is back at the rod tip
 .lift()                  // lure out of the water
 .fight null or Fight { fish, tension (lb), limit (lb), stamina 1..0, lean (set it, -1..1), dist, snagged, canLand, result null|'snapped'|'threw'|'snagged' }
 .events []               // drained by the game: {type:'swirl'|'jump'|'miss'|'hit'|'follow'|'run'|'snag'|'shake'|'top', x, z, w}
 .release(fish)
weightText(lb), lengthOf(lb)
```
## js/scenery.js (+ sky.js, water.js, terrain.js, trees.js, plants.js, props.js, bridge.js, island.js)
```
buildScenery({ renderer, scene, camera, quality }) -> {
  setTime('dawn'|'midday'|'evening'), update(dt, t) /* call each frame before rendering; draws the reflection */,
  ripple(x, z, strength 0..1), splash(x, z, size 0..1) /* drops and rings */, setQuality(0|1|2), sun: DirectionalLight }
```
Layer 0 is reflected in the water; put things on layer 1 to leave them out (the main camera sees both).
## js/museum.js, js/museumtext.js
The legends, opened from the logbook, by region: a glass case for each of `FAMOUS`, then the eight pike of the Broads, named after people from Harry Potter (`PIKES` in `places/pikelegends.js`: three about in each game, which take out in the water about half the time (`BOLD` in `places/broads.js`), or else on the figure of eight, each to its own beat), and the seven pollack of St Martin's Point, from Only Fools and Horses (`places/reeflegends.js`: three about in each game, each wanting its own pace). Weight, age (`ageOf`), haunt and lure come from the rules; the rest is in `museumtext.js`. The pictures in `pics/`, each fish with its belongings (`tools/legendprops.mjs`), are made by `node tools/legends.mjs`: run it again if the bass or pike model, `FAMOUS` or `PIKES` changes. The pictures are all fetched as the logbook opens, and asked for again if they fail.

## js/bassmodel.js, js/tackle.js, js/lures.js, js/ledge.js
```
createBass(weightLb) -> { group (nose along +x, back up +y, origin mid-body, true size), length, update(dt, { speed, turn, mouth 0..1, limp 0..1, flap 0..1 }) , dispose() }
createLure(id) -> { group (nose along +x), update(dt, { speed, action, twitch, depth }) }
createLedge() -> { group, matPos, matYaw } // origin on the flat rock's top where your feet are, looking along -z: a natural slab with rough sides going down 2 m, a tackle bag, a net, and a wet mat with a measuring rule. matPos Vector3 local: middle of the mat's top
createTackle({ scene, camera }) -> { tip: Vector3 (world, valid after update), update(dt, s), setVisible(b) }
  s = { swing 0..1 (rod back over the shoulder), lift -1..1, lean -1..1, bend 0..1, crank (radians, the reel handle), target: Vector3 (world, other end of line),
        slack 0..1 (line sag), aspect, fovScale (tan(fov/2)/tan(baseFov/2): scale the rig's x and y by it so it keeps its size on screen when zoomed) }
```
## index.html, js/ui.js, js/input.js, js/sound.js, style.css
```
createInput({ canvas, root }) -> { aim: {x -1..1, y -1..1} (arrows held: keys or on-screen), wind (turns a second, smoothed, >= 0), crank (radians, total),
  lean -1..1, look: {x, y} (drag since last read; input.takeLook()), tilt (degrees the phone has tipped back during a flick, 0..60),
  on(name, fn), setMode(mode), askMotion() -> Promise<bool> (call in a tap), motion: bool }
  events: 'back' (flick begun), 'flick' {power 0..1, .5 is just right}, 'strike', 'twitch', 'button' (name)
createUI(root) -> { setMode(mode), message(big, small), hint(text), tension(0..1, stamina), interest(0..1, advice), power(null|0..1), ringLabel(text),
  setLure(lure), showLures(LURES, current), showSpots(SPOTS, current), showCatch({ weight, length, title, best, lunker, name }), showLog(log), title({ onStart }), on(name, fn) }
createSound() -> { start() (in a tap), setTime(time), play(name, volume 0..1, pan -1..1), reel(turnsPerSec), drag(0..1), mute(bool) }
  js/recordings.js fetches and picks the recordings (cut by tools/build_sounds.py; names and loop lengths must match), js/awake.js brings the sound back after the phone has stopped it.
  js/weather.js says what each weather looks like and how it drifts; js/snowfall.js and js/rainfall.js draw what falls. `SKIES` in js/daily.js says which can come at which time, and `skyOn` deals them out to the daily challenge, a round every seven days. Adding one there changes every day since DEALT, so give a new list a day to start from.
  js/revive.js paints the sky and water again when the phone has thrown them away in the background. Every place calls it, with a scenery that has `lost` and `repaint()`.
  sw.js keeps a copy of the whole game on the phone so that it plays with no signal; js/offline.js asks for it, from every place. After an update only the files whose fingerprints have changed are fetched, and the page always opens from a copy that is all of one version: the new one, or the old one if the new is not all there within a few seconds. Anything new that the game loads must be in a folder tools/stamp.mjs lists (FILES, or EXTRAS for pictures), or it won't be there offline.
  names: 'whoosh','plop','splash','bigsplash','strike','twitch','net','click','fanfare','gull','oystercatcher','snap','slurp'
```
## js/main.js, js/game.js
start-up, loop, camera, turn order. Checks everything together.

`node tools/shot.mjs <page.html> <out.png> [w] [h] [js]` takes a screenshot (the page sets `window.ready = true`). Put trial pages in `trial/` (not committed).

`js/angler.js`: `angler(log)`, which sets how kind the water is (`ease`, `craft`). A beginner's small fish come easily; a big bite is rare but possible for anybody; landing it takes skill. `js/handlook.js`: skin, glove and cloth, and the shadows the tackle casts on itself. `js/sleeve.js`: the sleeve, folded from `js/sleevedata.js` (made by `tools/drape.mjs`; never open). `js/line.js`: the line and its drips. `js/postcard.js`: the picture to share. `js/menu.js`: the main menu, high scores and results. `js/daily.js`: the daily challenge. `js/board.js`: the score board from the browser's side; `js/boardrules.js`: what may go on it; `server/`: the board itself (tests/board.test.mjs). `js/scenarios.js`: the places there are to fish, read by the game and the server; add one there and it gets a row under By place on the board. Every score carries its `scenario`; one without is `menai`, and one not on the list is refused. The server keeps everybody's best at each place and sends back the biggest (`places`); your own are in the logbook (`log.places`). `js/game.js` passes `HOME` as the place until there is a choice. `js/bassdetail.js`: how each bass looks, by weight, id and name. `js/spray.js`: crowns, drops, mist and froth. Also: `js/tutorial.js` (the first cast, step by step; its words are `T.teach`), `js/grass.js` (grass and thrift near you), `js/air.js` (haze, mist, texture baking), `js/view.js` (camera and everything that moves), `js/save.js` (logbook on the device), `js/gametext.js` (what the game says; the interface's words are in `text.js`),
`js/icons.js` (drawn icons), `js/modelkit.js` and `js/hands.js` (shared model parts; hands and sleeves).
Notes: `water.update` runs the fight too; `water.land()` takes the beaten fish; `ledge.lay(bass)` puts it on the mat; mode `strike` runs while a fish has the lure.

Tests: `node tests/fish.test.mjs`, `node tests/game.test.mjs`, `node tests/input.test.mjs`, and `node tools/play.mjs outdir 390 760 dawn swellies 1` plays the real page with pictures.

## Updates
The game restarts itself for a new version (`js/update.js`). It only notices one if `js/version.js` has changed, so run `node tools/stamp.mjs` before every commit; `tests/update.test.mjs` fails if you forget.

## Lures and famous fish
`LURES` in `js/bass.js` gives each lure `draw`, `set` and `keep` out of 5 (9 in all); the bars on the lure list are these, and `POWER` and `grip` in `js/fight.js` are what they do. `FAMOUS` holds the named fish, all over 8 lb: two are about on any trip and three on a daily challenge, Big Ben now and then. New ones go at the end of the list, with a line each in `gametext.js` (twice), and `museumtext.js`, and a picture.

## places/ (away from the Menai Strait)
A location (`js/scenarios.js`) has its own fish, way of playing and scores; a swim is a spot within one (`js/swims.js`): three at each. The main menu asks for the location, then the swim; neither can be changed once fishing.
`js/challenge.js` moves the daily challenge round the locations from 26 December 2026; a place that joins starts a new line in `TOURS` from its first day (Lymington, 1 January 2027), so days gone by stay put. From 2027 each place's swims take turns too, a visit each (`swims` there), from the date alone, so everybody has the same one; never the same two days running. Menai days are the game's own three casts; the others are a page of their own, `places/index.html?daily`, and `?practice` is tomorrow's rules and light with other fish, off the record. Only daily scores from there go on the board, as points: ounces, or for the tuna tenths of a second left of an hour, so that most is always best. The server refuses a day's score from anywhere but that day's place.
To go fishing: `?place=reef|broads|falmouth`. Also `&time=dawn|midday|evening`, `&sky=`, `&q=0..2`, and `&look` to look about with no game.
Nothing in `js/` knows about it, and it only imports from `js/`, so work here never sets off the update message.
- `reef.js` and `reeffight.js`, played by `reefplay.js`: pollack on a sandeel from a boat at anchor off St Martin's Point, six casts (three in the daily). Reefs lie every 13 m or so in front of it, and one at the foot of each of the two rocks that show within reach (`ROCKS` in `martins.js`: solid, `clearOf` takes lure and fish round them); the other rocks (`STRAYS`) are all out of reach. `martinslife.js` is the shags and pot buoys. The lure sinks when it isn't wound; pollack want an even pace (`even`), bass a twitch; big ones come mostly to a lure worked well. A pollack dives for the rocks after a warning (`LINE.warn`), a bass runs and thrashes. The chances are the Menai Strait's, here and for the Broads' daily pike: the daily's bites come from the same rule (`owed` in `js/daily.js`, played out by `owe`), 90, 50 and 25 days in 100, and the rate in `tempting` is set so that open fishing gives somebody who takes no notice of the advice a bite about every four casts wherever they cast, and every two or three at a circle. The test plays such a `lazy` angler: tune for them, not for the bots that do as they are told. In a fight the line parts only at the top of the gauge (`gauge`, `patience`), never out of the green. You face -z there, so right on the screen is +x (`ahead` in `aim.js`).
- Rules, no three.js, tested in Node: `martins.js` (only how the shore lies at St Martin's Point), `broads.js` and `pikefight.js` (pike), `falmouth.js` (bluefin tuna).
- Scenery: `martinsview.js`, `broadsview.js`, `falmouthview.js`; `cornwall.js` draws distant coast, lighthouse, castle and cottages for more than one place; `chesilview.js` is spare. `swimplay.js` plays every water but the Menai, told what differs by a kit (`broadsplay.js`, `harbourplay.js`, `reefplay.js`), with the Menai's own camera and rod (`js/eye.js`) and frame loop (`js/loop.js`, which also lowers detail on a slow phone). At Lymington a shoal goes round its stops (`SWIMS` in `harbour.js`), and a hard cast scatters it. `lymingtonview.js` is Lymington harbour: the real map (`lymingtonmap.js`, written by `tools/build_lymington.py`) turned to face the way each swim looks (`setSwim` in `lymington.js`), with `houses.js` (anything built at an angle), `townskin.js` (its brick, tiles, render and glass, all mipmapped), `quaywalls.js`, `shipinn.js`, `railway.js` (the bridge, and when the train comes), `traincar.js` (the train: its sides and ends are one painted, mipmapped picture with a second for what is lit, so nothing on it shimmers) and `yachts.js` (the moored boats: picks sort and colours so that no neighbours match, and merges them all into a solid and a wire mesh for each way you can look; the graphics chip rocks them). `boatshape.js` builds hulls, cabins and wires, `sailkinds.js` and `motorkinds.js` the seven sorts; each boat is built only as fine as she is near, and `thin()` draws a wire a pixel wide and lets the background through by how much thinner it really is. `cards.js` has the bare trees, for the Broads too. `stage.js` is sky, sun, sea and spray for any of them; `sea.js` is the live water with real swell.
- `fishes.js` (mackerel, pike, tuna), `birds.js` (gannets, gulls). Playing: `play.js`, one `...play.js` each, all words in `words.js`.
- The controls are the main game's own: `panel.js` puts `js/ui.js` and `js/input.js` on the page (reel, cast pad, arrows, twitches, strike, line gauge, pause card) and adds the few buttons they lack (Lift, Brake, Follow). The cast itself is `js/cast.js`, the Menai's too: reach by lure (`REACH`), the cost of the wrong force, time in the air by distance, and stopping short of whatever is in the way (`bad` in a kit's `over`). `aim.js` is the ring, the green circles (`js/cues.js`) and the lure's mark (`js/marks.js`): by reeds and posts on the Broads. In the Broads, as on the Menai, the lure has a depth that pike want it at (`goodDepth`, drawn green on the chart), a word of advice (`advise`: doing what it says pays) and a bar that shows interest before anything follows. The boat (`boat.js`) is the same in Guernsey and off Falmouth. Off Falmouth nothing is cast, so the circle marks the fish to steer for. A new place should use these, not make its own.
- What a lean does is in `js/reel.js` for every fish: `widened` (the green), `wears` (the line), `swayed` (its strength), `holds` (how fast it comes in) and `throwing` (a big one let have its way). Fight lengths were set on 31 December 2026 to a quarter longer than before: bass of 9 lb about 48 s, pollack of 9 lb 55 s, pike of 15 lb 72 s. Mullet were cut to half on 1 January 2027 (`BRISK` in `places/harbour.js`), pulling as hard as before: the user found them long and boring, and doesn't mind them hard.
- +x is east and +z is out to sea; you face +z, so right on the screen is -x. Off Falmouth the rules are in the boat's own frame, +z astern.
- `run(seconds, held, each)` in the page's console plays on without drawing; `tests/placespage.test.mjs` plays all three to the end that way.

## Checking
`node tests/run.mjs` runs whatever your changes touch, found by following the imports, as many at once as there are processors for (`all`, `quick`: no browser; or name them). Browser tests share `tests/browser.mjs`: the game runs but the drawing calls do nothing, except in `placessky`, and in `page` and `placespage`, which draw until they have loaded, to catch a shader that won't compile.

## Loading
`js/loader.js` is what the page starts: it downloads every file in `js/version.js` with real progress, then starts `js/main.js`, which says when each part is being made (`step`). New files are picked up by `tools/stamp.mjs`; `groupOf` puts them under a heading.

## Smaller things worth knowing
- `js/tips.js` works out the advice shown before each game (where to cast, which lure); `js/depthchart.js` draws the sea bed and lure while you wind.
- `Fight.led` (0..1) is how well you have leaned against its runs: a big fish on a straight rod pulls free. `lure.stir` rises as the lure passes rocks and weed.
- `SINK` and `LIFT` in `js/bass.js`: how fast each lure sinks, and how hard fast winding planes it up off the bottom.
- The water's reflection is drawn every other frame while the view hardly moves, except at quality 2 (`js/water.js`).
- Sound: `navigator.audioSession.type = 'playback'` keeps it going on an iPhone set to silent (iOS 16.4 on); `ambient` when it is off in the game.
- `js/drape.js` maps how high the rock stands round each spot (`survey`, when you arrive) and lifts the line over it. `js/spray.js` splashes are low; `view.surface(fish)` shows the fish rolling whenever one is heard at the top.
- In a fight the camera keeps the fish above the rod's tip on screen (`fighting` in `js/view.js`), or the line would seem to drop at your feet.
- The last few metres are quick: `HOME_AT`, `HURRY` (`js/bass.js`), `RIG.land`, `RIG.near` (`js/fight.js`).
- `--tall` / `tall()` (index.html, `js/screen.js`) is the screen's true height: home-screen iPhones report it short, and cut off `position: fixed`, so the page itself is that tall and its layers are `absolute`.
- Where the phone's own movement works, the tutorial shows it: a moving picture (`js/phonedemo.js`, `.show` in `style.css`) and a heading for the cast, the strike and the lean.
- The tutorial’s first step lights one arrow at a time (`toward` in `js/tutorial.js`), with a green circle on the water and a dashed arrow to it from the ring; for the cast the arrow runs from the rod. The button a step wants is lit in orange. One twitch is enough.
- Bites on the daily challenge (`LUCK`, `sureOf`, `owed` in `js/daily.js`): somebody average hooks at least one on 90 days in 100, two on 50, three on 25; landing them is up to the player, and a missed strike doesn't use one up. The day’s luck is the same for all; neat casting takes it further, and after a very neat cast it is the best of the ordinary bass that comes.
- The challenge follows the Menai Strait's step by step, with the main game's own card (`showTips`), countdown (`ui.casts`), help (`ui.guide`), summary (`result` in `js/menu.js`) and high scores. The biggest fish counts everywhere. `runOf`, `saveRun` and `dayEntry` in `js/challenge.js` keep each cast as it is made; `js/dayout.js` says how it went. Free trips have no end.
- Every page opens behind the loading screen (`js/loader.js`, for the main game and `places/index.html`; `places/which.js` says which place). What a place downloads is `NEEDS` in `js/version.js`, found by `tools/stamp.mjs`. Going from one page to another puts the same screen up first (`js/veil.js`): use `leaveFor(url)`, never `location.assign` by itself. The first fish is made behind it.
- A snag shows in the same arrows as a lean (`ui.lean`, `ui.snag`): either way will do on the reef and for a fish in the rocks, one way for a lure caught on the Strait.
- St Martin's Point is drawn from the real place (`martinsland.js`, `martinsview.js`): EU-DEM heights for the head, map positions for the light and path, photographs for the point. You look north-west, so the Pea Stacks and Icart are to the left, Castle Cornet, Jethou and Herm to the right. `at(E, N)` turns metres east and north of the lighthouse into the game's x and z. The rules know nothing of it: they still use the simple shore in `martins.js`, far out of casting range.
- The pollack is `pollack.js`, `pollackskin.js` and `pollackfins.js`; the pike `pikemodel.js`, `pikeskin.js` and `pikefins.js`. `createFish` in `fishes.js` picks.
- Guernsey is kept as hard as the Menai Strait by `tools/compare.mjs`: the same three anglers play a year of challenges at both. Bites, strikes that hold, fish landed and named fish should come out close. A strike slips one time in ten, and ordinary pollack over 11 lb are rare.
- A missed bite leaves the lure in the water. The distance on screen only ever means how far out, starting a fight from what the lure read.
- A fish landed goes through `places/haul.js`: on the measuring mat (`buildMat` and `layOn` in `js/ledge.js`, `js/matcam.js` for the camera and the picture) in its hat, the card (`places/haulcard.js`), 'Post my fish', and back into the water. `recordAway` in `js/save.js` keeps it in `log.trips`, apart from the bass. In tests `run()` skips all this unless told `'keep'`.
- Free trips have three lures (`lures` in `places/words.js`; their numbers are `LURES` in `reef.js` and `broads.js`). The challenge is always on the first.
- Every trip opens with the word from the locals: `showTips` in `js/ui.js` on the Menai Strait, `places/locals.js` elsewhere, in the same layout and read off the water about to be fished.
- The daily challenge is `CASTS` (3) long; each cast is noted in `daily.casts` for the marks at the top and the summary (`summary` in `js/menu.js`). The By place tab shows itself once `SCENARIOS` holds more than one. Three famous fish (`named` in `js/daily.js`; two until Boxing Day 2026) are always within a cast, and the introduction says who; one that has been caught is marked as had. The help button brings the tips back while you are aiming or winding, with a button to the full help (not shown when they open by themselves at the start); at any other time it opens the full help.
- Scores go up by themselves: a new best as soon as it is landed, the day's best once its eight casts are done (`daily.top`). Nothing is sent without a name; it waits in `js/board.js` and goes up when one is given. The name is asked for once, after the first fish, and after that only from the logbook.
- The green on the depth chart is `goodDepth` in `js/bass.js`, from the same rule (`lying`) that says how deep the fish hold: light, weather, depth of water and what the lure can reach.
- Following the tip shown while winding (`advice` in `js/bass.js`) raises the interest: `pleased`.
- The pause menu (`showPause`) opens from the Menu button and by itself when the app is hidden; nothing is drawn meanwhile (`frame` in `js/main.js`). Its choices are in `js/settings.js`. Left-handed is the same rig drawn mirrored. Learn to fish asks a phone player which hand holds the phone (`whichHand` in `js/menu.js`): the cast pad and winder go in that bottom corner and stay there in every mode.
- `listen` in `js/sound.js` notices when the sound has died though its clock runs, and builds it again.
- Which three legends are about is decided by the swim, the time and the weather (`js/about.js`: `LIKES`, `aboutAt`), the same three every time, on free trips and challenges alike, all within a cast. The logbook's “Most often seen” is read off the same table. Challenges before `SINCE` keep the three they had.
- Once the eight casts are used the day can be started again (`again` in `js/game.js`): that day's score is dropped here and on the board, and the all-time ones stay.
- How hard you wind in a fight is `effort` in `js/reel.js`, a share of a brisk hold (`STEADY`), smoothed. One turn a second is .72 of it at every place, worked out from `PER_TURN` and `HAUL`, so what the lesson teaches is safe everywhere. Up to `HARD` is always safe, even against a run; over it the line's patience goes. Under `SLOW`, or stopped, the needle slides into the grey, and there it may slip the hook (`slips`). So the answer to a run is to wind gently, never to stop. The button in the middle of the reel winds at `TUNE.play` in a fight, always a safe pace, so that a fish can be played by winding slowly all through; that tires it at the full rate and widens the green (`steadied`, `tires`), where stopping and starting takes about a third longer. What is said about it comes from `coaching`: it asks you to slow down only when you are in fact winding too hard. A fresh pollack comes in slowly, the bigger the slower (`COMES` in `places/reeffight.js`), and a bass over 11 lb may work the hook out in a long fight (`WORKS` in `js/fight.js`).
- What to do about winding is said under the bar in a fight (`ui.coach`), and leaning on its own button, whose level shows how far the phone is tipped (`input.level`). A cast that was too soft or too hard says so, on the gauge while it flies and in words when it lands (`forceOf`, `forceSaid` in `js/gametext.js`).
- The loading screen's bar is what is really done; the jobs ticked off under it are jokes (`T.loading.jobs`), and no sizes are shown. Nothing slow is done in one go: `warmUp` (`js/warmup.js`) readies the shaders, then draws each thing once into a few pixels, then the shadows, telling the bar between; each step first waits for the graphics chip to finish the last (`settled`), so that the time shows where it is spent. `prepareBass` makes the bass a piece at a time. `tests/loading.test.mjs` fails if one number on the bar holds most of the wait.
- In a fight the yellow starts at `safe` (`RIG.safe` in `js/fight.js`), which depends on what the fish is doing, plus `RIG.lead` while you lean the right way against a run: winding past it for more than `RIG.react` seconds starts to tear the hook out (`tore`); nothing else is lost to winding or a straight rod before then either, and a line under `RIG.slack` lets it fall out (`slack`). The bar shows those same numbers, so change them there only.
- At every place a run that wants a lean comes at most once in ten seconds (`LEANS` in `js/reel.js`), and never both ways in one run; other runs go straight away from you and only want you to wind gently. Leaning as the arrow says widens the green and saves the line's patience; ignoring it narrows the green and wears it faster (`heeding`, `widened`, `wears`).
- The line catches on any rock or pier it meets while you wind (`across` in `js/bass.js`): rocks count as `SEEN` times their waterline, which is how wide they look. A rock just worked free of is left out for four seconds, or two close together could keep the lure for ever.
- The shad settles at `SWIMS` metres at an ordinary winding pace; slower and it sinks, faster and it rises.
- Sharing: iPhones get the picture alone, as WhatsApp drops it when words come too. The day's best is kept for the end-of-day button. `preview.jpg` is what a pasted link shows.
- A twitch moves the rod first; the lure follows `PULL` seconds later (`js/game.js`). `menu.trip` picks the location, the swim and when; the lure is picked on the card that comes next (`showTips`, `lures`; it must fit every phone without scrolling: `fits` in `tests/browser.mjs`), which never recommends one, or later from the Tackle box, which also works with a line out (the daily challenge keeps its spot and its lure: `swimOf` sets both from the date).
- Sky, waves, rock and tide are painted once on the graphics chip (`bake` in `js/air.js`), and an iPhone may throw them away while you are in another app, which leaves a black sky. `scenery.repaint()` paints them all again: when the canvas comes back, or when `scenery.lost` says so on return. For the same reason the game never restarts itself for an update while out of sight.
- The line ends at the fish's mouth in every place (`js/lip.js`); one too deep to see is shown by where the line enters the water.
- Lure bars away from the Menai: `places/ratings.js`, which the rules act on (range, missed strikes, grip). The challenge's lure is all threes, so the bars never change a challenge. On a free trip light and weather change how far each draws (`SUITS`, given to the rules as `sky`), though nothing on screen says which is best just now. Every legend has a favourite lure (`fave` in the legends' files, `likes` on the Menai): it comes to look a little oftener (`FAVOUR` in `js/bass.js`, `favours` and `easier` in `places/ratings.js`), a lift of a few bites in 100, and the card before a free trip and the logbook both say which it is. Fish without names go only by what the lure is like. A new location needs a row in both.
- Tips away from the Menai: `places/heed.js`. Putting right what a tip says (by changing pace, not by the bed falling away) brings fish sooner and warms them faster; leaving one up does the reverse. At Guernsey they also tire of a lure that never lifts or drops. `tests/heed.test.mjs` checks that following beats ignoring.
- Help for beginners away from the Menai (`ease`) goes by fish landed at that place, is gone after ten, acts on small fish only, and is always 0 in a challenge.
- `places/effects.js`: the bite's jolt and buzz, the glow after a perfect cast, fish showing at the top (back only, never out of the water), and drawing a beaten one to the net.
- Guernsey's land (`places/martinsview.js`) keeps only the triangles the anchored boat can see; its grass is read from the rock's own picture, not worked out for each pixel.
- High scores (`js/scoreboard.js`) fill the screen. Two sections, All time and Daily. Daily: that day's challenge by biggest fish, the heavier total winning a tie, and no buttons to sort it another way (the user's rule). All time: by area, whatever the fish; the server also keeps each name's best of each (`fish` table in `server/worker.js`). A place marked `soon` in `js/scenarios.js` (Falmouth) is on no menu, daily or table.
- A fish with a name is a surprise until it is landed, everywhere: before that it is only "a big one", as is any other big fish.
- **Nothing may shimmer**: see "Shimmering" below.
- `js/entry.js` draws where the line goes into the water: fine rings, a wake as it is drawn along, drops when a fish pulls. The line itself says where it meets the height the rings are drawn at (`enters` in `js/line.js`) and is cut off there, so it always ends in the middle of them. The line stops at the surface over the lure, and at the other places is drawn after the water (`order`), or the water paints over it.
- `js/daycard.js` makes the poster that Share sends from the day's summary: the challenge, and the best three on today's board so far (`board.rows`); nothing about how you did. Its views (`pics/day-<place>-<swim>-<time>.webp`, 864 by 1080) are screenshots of the game, so a new place or swim needs three.
- Advice while fishing is only ever in the yellow pill (`.lean` in `js/ui.js`: `coach`, `lean`), with or without arrows. Don't add white text saying the same. The word on the gauge says how the line is, never what to do.
- The line rests on anything solid: the rocks by `js/drape.js`; elsewhere a place gives `height(x, z)` (Guernsey: the boat's capping and the rocks) or marks its meshes `userData.rock` and calls `survey` (Norfolk's staging and posts). `tackle.leaves` is where the line last leaves what it lies on.

## Swims and fights, 26 December
- **Swims** (`js/swims.js`): three at each place. `setSwim(id)` in `places/reef.js` and `places/broads.js` is called before anything is made; the rules keep the angler where they are and the land or water is changed about them. `places/martinsswims.js` and `places/broadswims.js` hold what differs. The address is `places/index.html?place=reef&swim=telegraph`.
- How many feet out a lure or fish is said to be comes from `outBy` and `fishBy` (`js/swimming.js`), the same sum for both in every place, and a hooked fish is drawn near the top (`shownAt`): the line runs to its mouth, and to a deep one it would go in far short of the number on the screen.
- **A fish swims** (`js/swimming.js`, for every fish): in the rules `swum` holds a hooked one to a speed it could swim at; on the screen `createSwimmer` has it only ever go forwards, turn in curves and weave on the line, keeping close to where the rules have it. Never draw a fish at `f.x, f.z` straight from the rules. The line goes slack slowly and tight at once, and `createEnd` takes its end across from lure to fish.
- **Fights** (`js/reel.js`, for every fish): while you wind it comes in, slowly when fresh; it goes out when you stop, and when a big one runs hard, until it is turned (`strips`; the user's choice, 2027-01-02). Winding against its pull squeezes the green to half its width, and to a quarter just before it is lost. In Norfolk and at Guernsey, within reach of the net, winding wears out what fight is left (`spent`), so it is never stuck at your feet. A pike's strength keeps it off (`HOLD` in `places/pikefight.js`): it comes only as near as it is worn out, so the fight is out in the water, about half a minute for 5 lb and a minute for 18 lb. One hooked at your feet tears off first, whether you wind or not. The screen says which way to sweep a pike `EIGHT.lead` before the best moment, as a thumb takes half a second.

## Shimmering
The user has had to report it again and again: the Menai, the Broads, the Outlet, the town's buildings, the masts. It is never one bug. **Anything finer than a pixel comes and goes as you turn**, so every new thin, far or patterned thing brings it back unless it is made one of these ways:

| What | How to make it |
|---|---|
| Wires, rails, masts, ropes, poles | `Lines` (`js/softline.js`), as on the Menai bridge, or `Craft.thin` and `Craft.spar` (`places/boatshape.js`) on a boat: lines whose edges are blended, and a solid copy in layer 2 for the water to reflect. Never a thin solid tube or box against the sky |
| Bars, frames, gutters, balconies | No thinner than `PX * off(...)` (`places/houses.js`): far off, fewer and thicker |
| One thing over another: a cover over its frame, canvas, hatches | Outside it on every side, and by more the further off. `tests/boats.test.mjs` finds any two pieces of a boat that share a plane, which a picture of a whole harbour is too coarse to show. A new kind of boat goes in its `KINDS` |
| Panes, signs and boards on a wall | Stand them off it by more the further away they are (`.02 + .0007 * D`), or the two fight for the same pixels |
| Patterns worked out in a shader (brick, tiles, planks) | Fade them out by `fwidth`, never by distance. `dress()` does that to the noise (`SOFT` in `js/air.js`) |
| Pictures on walls and roofs | Mipmaps, always (`townskin.js`) |
| Leaves, reeds | `feathered` (`js/air.js`) |
| Several pictures on one sheet | Fade each out just inside its own edge (`js/trees.js`), or far off a line of dots shows from the one next to it |
| Pine needles, lying nearly edge on and close to | Look the picture up softer (`textureLod`, more than the pixel needs) and don't sharpen its edge again (`full` in `feathered`), as `PINE` in `js/trees.js` |
| Woods far off | `createFarWoods` (`js/farwoods.js`), as across the Strait: each kind drawn once from its full shape into a picture, then as the row below |
| Bare trees on cards | `cards(map, { blend: true })` (`places/cards.js`): truly see-through, in one mesh sorted from the furthest to the nearest. Cutting twigs out can't be made still, however it is faded |

**Before showing the user any new scenery, or anything changed in it:**
0. To know whether a figure is the picture's fault or the tool's, measure the same view drawn four times as fine each way: drawn well, a hard edge scores under 1%.
1. Put the swim in `PLACES` (`tools/shimmer.mjs`; the Menai's go by the day, `DAYS`), and give it limits in `MOST` (`tests/shimmer.test.mjs`).
2. Run `node tools/shimmer.mjs <place> <swim> <folder>` and look at the pictures: on the right, whatever is bright flickers. Look at what you added, not only the numbers: a mast is too small to move them.
3. Something thin against the sky gets a check of its own, like the quay's masts.
4. Never raise a limit to get a pass. When something is put right, bring its limit down.

**When the user reports some:** first find it with the tool. If the tool shows nothing, the check has a gap (a swim, a height or a direction it doesn't look in): close that gap in the same piece of work, then fix what it shows. Mend the shared way of making the thing, not the one object, and look for the same thing in the other places.
