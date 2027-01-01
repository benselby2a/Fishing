# Christmas Fish Challenge

Read this, then only the parts of `DESIGN.md` you need (search it by file name). `TODO.md` is what is waiting.

## Rules
- Plain ES modules, no build step, no CDN. One job per file, under 500 lines. Rules files never import three.js, so Node can test them.
- Words for players: brief, dry, British, no emoji. They live in `js/text.js`, `js/gametext.js`, `js/museumtext.js`, `places/words.js`.
- The daily challenge is the same for everybody: no help for beginners, no choice of lure, nothing random but the shared seed.
- Finished work goes straight to `main` and is pushed. Don't wait for GitHub Pages.

## A new location
It must look and behave as the Menai Strait does. Ask the user for what is needed first (the theme for the legends, the fish, the spot): the questions and the checklist are under "What every location needs" in `PLAN.md`.

## Saving tokens
- Never print `lib/`, `js/sleevedata.js` or `js/version.js`. `style.css` is 68 KB: search it.
- Lines are long. Search with `grep -no '.\{80\}word.\{80\}'`, and pipe anything else through `cut -c1-300`.
- To change part of a long line, replace a short unique piece of it by script; don't print the whole.

## Checking
- **New or changed scenery must not shimmer** (the user has reported it many times). Read "Shimmering" in `DESIGN.md` before making any, and run `tools/shimmer.mjs` and look at its pictures before calling it done.
- `node tests/run.mjs`: only what your changes touch (it follows the imports). `all` for everything, `quick` for no browser, or names.
- Don't run two lots at once, or edit files while they run. For one long run, start it in the background.
- Browser tests use `tests/browser.mjs`, which runs the game without drawing it. Only `page`, `placespage`, `placessky-*`, `shimmer-*` and `loading` draw.
- How hard it is: `node tools/compare.mjs 200 average Guernsey`. Pictures: `node tools/shot.mjs page out.png w h 'js'`, only when the look has changed.
- `node tools/stamp.mjs` just before testing and committing.

## Where things are
| | |
|---|---|
| Menai Strait rules | `js/bass.js`, `js/fight.js`, `js/strait.js` |
| The one camera, rod, twitch and frame loop, for every place (the Menai's own: never write a second) | `js/eye.js`, `js/loop.js`, tested by `tests/eye.test.mjs` |
| A cast, the same for every place: reach of each lure, force, flight, landing short, what is said | `js/cast.js`, tested by `tests/cast.test.mjs` |
| How a fish is seen to swim, and the line's end (every place) | `js/swimming.js`, tested by `tests/swimming.test.mjs` |
| Menai Strait play and picture | `js/game.js`, `js/view.js`, `js/scenery.js` |
| Guernsey (`reef`) | `places/reef.js`, `reeffight.js`, `reefplay.js`, `martinsview.js`, `martinsswims.js`, `pollack.js` |
| Norfolk (`broads`) | `places/broads.js`, `pikefight.js`, `broadsplay.js`, `broadsview.js`, `reeds.js`, `broadswims.js`, `pikemodel.js` |
| All but the Menai | `places/swimplay.js` (playing: every place is a kit for it, `...play.js`), `play.js` (the page and its cards), `aim.js`, `heed.js` (tips, help), `effects.js`, `haul.js`, `ratings.js`, `words.js` |
| Falmouth, unfinished and hidden | `places/falmouth*.js` |
| Lymington harbour (`lymington`) | rules `places/harbour.js`, `mulletlegends.js`; play `harbourplay.js`, `shoalview.js`; fish `mullet*.js`; views `lymington*.js` (never open `lymingtonmap.js`), `townskin.js` (brick, tiles, glass), `quaywalls.js`, `reedbeds.js` (and the town's skyline at the Outlet), `houses.js`, `shipinn.js`, `quayflats.js`, `outlet.js`, `railway.js` and `traincar.js` (bridge, train), `yachts.js` (moored boats: `boatshape.js`, `sailkinds.js`, `motorkinds.js`); Bath Road `bathroad.js`, `ferry.js` (timetable and wash), `ferryview.js`, `bathmap.js` (never open) |
| Daily challenge and its odds | `js/daily.js` (`LUCK`), `js/challenge.js` |
| Menus, controls, sound | `js/menu.js`, `js/ui.js`, `js/input.js`, `js/sound.js`, `js/settings.js` |
| High scores | `js/board.js`, `js/boardrules.js`, `js/scoreboard.js`, `server/worker.js` (deploys itself on push) |
| What is kept on the phone | `js/save.js` |
| Shared picture | `js/postcard.js` |
