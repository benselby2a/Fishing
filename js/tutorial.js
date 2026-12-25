// The first cast, step by step. Each step points at one control and waits until you have used it. The first fish cannot get away.
import { ROCKS, depth } from './strait.js';
import { goodDepth } from './bass.js';

const ROCK = ROCKS[0], MARK = { x: ROCK.x - 2.5, z: ROCK.z - 1.6 }, NEAR = 1.1;   // the ring has to come this close to the mark
const STEPS = ['aim', 'cast', 'wind', 'depth', 'twitch', 'strike', 'fight', 'catch', 'done'];
export const SPOT = 'swellies', LURE = 'shad';

export function createTutorial({ ui, onEnd }) {
  let step = null, way = '', wound = 0, wait = 0, turned = false, held = 0, offered = false;
  const go = s => { step = s; wound = 0; wait = 0; held = 0; if (s === 'cast') offered = false; ui.teach(s, STEPS.indexOf(s) + 1); };
  return {
    get on() { return !!step; }, get step() { return step; }, mark: MARK,
    start: () => { turned = false; go('aim'); },
    end(done) { if (!step) return; step = null; ui.teach(null); onEnd(done === true); },          // done: played right through, not skipped
    // may you cast yet?
    get canCast() { return !step || step === 'cast' || step === 'done'; },
    // the game reports what happened: mode changes and twitches
    did(what) {
      if (!step) return;
      if (what === 'cast' && step === 'done') this.end(true);
      else if (what === 'retrieve' && step === 'cast') go('wind');
      else if (what === 'twitch' && step === 'twitch') { wait ||= .01; ui.teachTwitch(); }       // once, either way, is enough
      else if (what === 'strike') go('strike');
      else if (what === 'fight') go('fight');
      else if (what === 'catch') go('catch');
      else if (what === 'aim' && step === 'catch') go('done');
      else if (what === 'aim' && step !== 'done' && step !== 'aim') go('cast');       // the lure came home early: throw it again
    },
    // which arrow to hold next: across first, then out or in. '' once the ring is there. yaw, dist: where the ring is; to: the same for the mark
    toward(yaw, dist, to) {
      const over = Math.atan2(Math.sin(to.yaw - yaw), Math.cos(to.yaw - yaw)) * to.dist, out = to.dist - dist, across = Math.abs(over) > (way === 'up' || way === 'down' ? .9 : .5);
      way = across || Math.abs(over) > Math.abs(out) && Math.hypot(over, out) >= NEAR * .9 ? (over > 0 ? 'left' : 'right') : Math.hypot(over, out) >= NEAR * .9 ? (out > 0 ? 'up' : 'down') : ''; return way;
    },
    // true once the ring is there; the game then sets it exactly on the mark
    aim(ring, dt) {
      if (step !== 'aim') return false;
      wait = Math.hypot(ring.x - MARK.x, ring.z - MARK.z) < NEAR ? wait + dt : 0;
      if (wait < .3) return false;
      go('cast'); return true;
    },
    // winding, held back before the lure comes right in. Returns the line to wind
    wind(wind, dt, water, from) {
      if (step !== 'wind' && step !== 'depth' && step !== 'twitch' && step !== 'strike') return wind;
      const l = water.lure; if (!l) return wind;
      l.caught = null; for (const f of water.fish) { if (!offered && f.state === 'follow') water.turnAway(f, 5); f.wary = Math.max(f.wary, 3); }        // nothing bites until you have done the rest, not even one that saw it land
      if (!offered && water.bite) { water.flee(water.bite.fish, from, 30); water.bite = null; }
      const close = Math.hypot(l.x - from.x, l.z - from.z) < 8;
      wound += wind * dt;
      if (step === 'wind' && wound > 2) go('depth');
      else if (step === 'depth') {
        const [a, z] = goodDepth(l.id, depth(l.x, l.z), water.low, water.sky), where = l.y < a ? 'high' : l.y > z ? 'deep' : 'good';
        if (close) l.y = Math.max(.1, l.y - wind * .6 * dt);        // it comes no nearer, but winding still lifts it
        ui.teachDepth(where); wait += dt; if (where === 'good') held += dt; if (held > 2 && wait > 3.5) go('twitch');
      }
      if (step === 'twitch' && wait && (wait += dt) > .8) { wait = 0; offered = true; water.offer(); }
      if (water.bite) water.bite.window = Infinity;           // any fish waits for you to strike, and if one slips off another comes
      else if (step === 'strike' && (wait += dt) > 1.2) { wait = 0; water.offer(); }
      return close ? 0 : wind;
    },
    // nothing is lost while you are learning
    fight(f, lean, advice) {
      if (step !== 'fight') return;
      f.strain = f.slack = f.stuck = 0; f.result = null; turned ||= Math.abs(lean) > .3;
      ui.teachLine(advice || 'wind', !turned);
    },
  };
}
