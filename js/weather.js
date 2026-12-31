// The light and the weather, in a cold spell of winter: what the sky, sun and air are like at each time of day, how each weather changes that, and how it drifts during a trip.
import * as THREE from '../lib/three.module.min.js';
import { clamp, smooth } from './strait.js';

export const WEATHERS = [
  { id: 'fair', times: ['dawn', 'midday', 'evening'] },
  { id: 'mist', times: ['dawn', 'evening'] },
  { id: 'snow', times: ['dawn', 'midday', 'evening'] },
  { id: 'still', times: ['dawn', 'midday', 'evening'] },
  { id: 'rain', times: ['dawn', 'midday', 'evening'] },
  { id: 'grey', times: ['dawn', 'midday', 'evening'] },
  { id: 'windy', times: ['dawn', 'midday', 'evening'] },
];
const C = (r, g, b) => new THREE.Color(r, g, b), V = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
// Colours are linear light. hor: the horizon under the sun; mid: a little up, and the haze away from the sun; lit, shade: the two sides of a cloud
// cover: how much of the sky the clouds leave (higher = clearer); soft: how soft their edges are; veil: a grey sheet over all of it, 0..1
// haze: how much a metre of air hides; mist: thickness on the water, height in metres, 0..1 how patchy; shaft: how strongly beams of sun show
const TIMES = {
  dawn: { sun: V(.80, .160, .46), sunCol: C(1, .68, .47), power: 3.9, hor: C(.88, .60, .47), mid: C(.335, .470, .600), top: C(.070, .170, .37), glow: C(1.3, .66, .34),
    lit: C(1.42, 1.0, .78), shade: C(.195, .248, .325), cover: .56, soft: .10, cirrus: .45, veil: 0, haze: .00022, mist: [.0045, 1.8, .7], murk: C(.010, .019, .0195),
    hemi: [C(.40, .54, .76), C(.21, .235, .28)], hemiPower: 1.15, env: .9, exposure: 1, foam: C(.70, .66, .62), disc: 40, shaft: .30, rain: 0, snow: 0, calm: .3, wet: 0 },
  midday: { sun: V(-.42, .47, .66), sunCol: C(1, .90, .77), power: 4.2, hor: C(.68, .755, .82), mid: C(.31, .475, .69), top: C(.070, .180, .42), glow: C(.40, .38, .34),
    lit: C(1.55, 1.52, 1.46), shade: C(.36, .425, .50), cover: .555, soft: .085, cirrus: .35, veil: 0, haze: .00020, mist: [0, 1.5, 0], murk: C(.0095, .029, .029),
    hemi: [C(.47, .63, .88), C(.27, .30, .34)], hemiPower: .95, env: .85, exposure: .92, foam: C(.86, .89, .91), disc: 60, shaft: 0, rain: 0, snow: 0, calm: .3, wet: 0 },
  evening: { sun: V(-.74, .128, .52), sunCol: C(1, .58, .35), power: 3.8, hor: C(.92, .53, .29), mid: C(.285, .395, .50), top: C(.046, .125, .28), glow: C(1.4, .60, .19),
    lit: C(1.45, .86, .54), shade: C(.142, .180, .255), cover: .525, soft: .10, cirrus: .8, veil: 0, haze: .00022, mist: [.0010, 2.2, .5], murk: C(.0095, .0145, .0145),
    hemi: [C(.38, .46, .68), C(.20, .20, .235)], hemiPower: 1.15, env: .9, exposure: 1, foam: C(.74, .63, .56), disc: 40, shaft: .25, rain: 0, snow: 0, calm: .2, wet: 0 },
};
// what each weather changes. `drift` is how it moves during a trip
const LOOKS = {
  mist: { dawn: { sunCol: C(1, .74, .55), power: 3.0, hor: C(.82, .62, .48), mid: C(.385, .455, .515), top: C(.145, .245, .37), glow: C(1.6, .90, .40), lit: C(1.05, .82, .62), shade: C(.30, .335, .37),
    cover: .60, soft: .2, cirrus: .5, veil: .12, haze: .0006, mist: [.019, 5, .55], hemi: [C(.52, .61, .74), C(.24, .26, .29)], hemiPower: 1.25, env: .95, exposure: .94, disc: 14, shaft: .45, calm: .75, wet: .25 },
    evening: { sunCol: C(1, .62, .40), power: 2.9, hor: C(.80, .50, .34), mid: C(.32, .375, .45), top: C(.105, .175, .30), glow: C(1.6, .72, .28), lit: C(1.05, .70, .50), shade: C(.22, .245, .29),
      cover: .60, soft: .2, cirrus: .6, veil: .12, haze: .0006, mist: [.017, 4.5, .55], hemi: [C(.44, .50, .66), C(.22, .22, .25)], hemiPower: 1.25, env: .95, exposure: .98, disc: 14, shaft: .40, calm: .75, wet: .25 } },
  snow: {
    dawn: { sunCol: C(1, .78, .62), power: 2.1, hor: C(.66, .56, .50), mid: C(.31, .365, .425), top: C(.17, .22, .29), glow: C(.8, .50, .32), lit: C(.95, .80, .68), shade: C(.190, .222, .268), cover: .472, soft: .17, cirrus: .2, veil: .42,
      haze: .0006, mist: [.0022, 5, .5], hemi: [C(.46, .55, .69), C(.27, .30, .34)], hemiPower: 1.35, env: .95, exposure: 1, foam: C(.64, .67, .71), disc: 3, shaft: .12, snow: .55, calm: .35, wet: .3 },
    midday: { sunCol: C(1, .95, .88), power: 2.1, hor: C(.56, .61, .655), mid: C(.35, .41, .475), top: C(.21, .27, .345), glow: C(.36, .34, .31), lit: C(1.05, 1.05, 1.04), shade: C(.235, .272, .322), cover: .468, soft: .17, cirrus: .2, veil: .45,
      haze: .0006, mist: [.0012, 6, .5], hemi: [C(.52, .61, .74), C(.31, .34, .38)], hemiPower: 1.2, env: .95, exposure: .93, foam: C(.74, .77, .80), disc: 3, murk: C(.0095, .022, .0225), snow: .6, calm: .35, wet: .3 },
    evening: { sunCol: C(1, .66, .48), power: 2.2, hor: C(.68, .47, .385), mid: C(.255, .305, .385), top: C(.115, .150, .225), glow: C(1.0, .47, .24), lit: C(1.02, .72, .56), shade: C(.142, .168, .222), cover: .466, soft: .17, cirrus: .3, veil: .38,
      haze: .0006, mist: [.0016, 5, .5], hemi: [C(.40, .47, .64), C(.24, .25, .29)], hemiPower: 1.35, env: .95, exposure: 1.02, foam: C(.60, .60, .64), disc: 4, shaft: .12, snow: .6, calm: .35, wet: .3 } },
  still: {
    dawn: { cover: .665, soft: .12, cirrus: .75, haze: .00017, mist: [.0085, .9, .8], hor: C(.92, .61, .47), calm: 1, shaft: .35 },
    midday: { cover: .650, soft: .10, cirrus: .60, haze: .00016, mid: C(.33, .49, .69), calm: .95 },
    evening: { cover: .650, soft: .12, cirrus: 1, haze: .00017, mist: [.0030, 1.0, .8], hor: C(.98, .49, .28), calm: 1, shaft: .25 } },
  // a shower that never quite stops: low cloud, and the far side coming and going
  rain: {
    dawn: { sunCol: C(1, .84, .72), power: 1.0, hor: C(.47, .45, .45), mid: C(.265, .305, .35), top: C(.155, .190, .235), glow: C(.28, .20, .15), lit: C(.38, .37, .37), shade: C(.092, .108, .134), cover: .452, soft: .20, cirrus: 0, veil: .80,
      haze: .0010, mist: [.0030, 7, .5], hemi: [C(.44, .52, .63), C(.23, .25, .28)], hemiPower: 1.45, env: 1, exposure: 1.06, foam: C(.55, .57, .60), disc: 0, shaft: 0, rain: .75, calm: .12, wet: 1 },
    midday: { sunCol: C(1, .96, .90), power: 1.1, hor: C(.50, .535, .57), mid: C(.255, .295, .34), top: C(.130, .163, .205), glow: C(.14, .14, .13), lit: C(.46, .48, .50), shade: C(.108, .128, .156), cover: .450, soft: .20, cirrus: 0, veil: .80,
      haze: .0010, mist: [.0022, 8, .5], hemi: [C(.51, .59, .70), C(.29, .31, .34)], hemiPower: 1.3, env: 1, exposure: .96, foam: C(.66, .69, .71), disc: 0, murk: C(.0095, .021, .0212), rain: .8, calm: .12, wet: 1 },
    evening: { sunCol: C(1, .74, .58), power: 1.0, hor: C(.47, .385, .345), mid: C(.215, .245, .295), top: C(.110, .138, .185), glow: C(.40, .22, .13), lit: C(.38, .32, .30), shade: C(.072, .085, .112), cover: .448, soft: .20, cirrus: 0, veil: .76,
      haze: .0010, mist: [.0026, 7, .5], hemi: [C(.39, .45, .58), C(.21, .22, .25)], hemiPower: 1.45, env: 1, exposure: 1.10, foam: C(.52, .53, .56), disc: 0, shaft: 0, rain: .8, calm: .12, wet: 1 } },
  // dry, and lidded over: the sun is only a paler place in it
  grey: {
    dawn: { sunCol: C(1, .84, .72), power: 1.5, hor: C(.61, .555, .53), mid: C(.345, .385, .43), top: C(.205, .245, .295), glow: C(.55, .36, .25), lit: C(.80, .72, .66), shade: C(.205, .230, .265), cover: .462, soft: .22, cirrus: .2, veil: .62,
      haze: .00036, mist: [.0022, 2.5, .6], hemi: [C(.47, .55, .67), C(.25, .27, .30)], hemiPower: 1.4, env: 1, exposure: 1, foam: C(.62, .63, .65), disc: 2, shaft: 0, calm: .45, wet: .1 },
    midday: { sunCol: C(1, .96, .90), power: 1.6, hor: C(.63, .665, .695), mid: C(.41, .455, .505), top: C(.27, .315, .37), glow: C(.26, .25, .23), lit: C(.96, .97, .98), shade: C(.265, .295, .335), cover: .462, soft: .22, cirrus: .2, veil: .62,
      haze: .00034, hemi: [C(.54, .62, .73), C(.31, .33, .36)], hemiPower: 1.25, env: 1, exposure: .92, foam: C(.76, .78, .80), disc: 2, murk: C(.0095, .023, .0232), calm: .45, wet: .1 },
    evening: { sunCol: C(1, .70, .52), power: 1.5, hor: C(.60, .45, .375), mid: C(.265, .305, .365), top: C(.135, .170, .230), glow: C(.70, .36, .20), lit: C(.80, .59, .49), shade: C(.155, .178, .220), cover: .460, soft: .22, cirrus: .3, veil: .58,
      haze: .00036, mist: [.0014, 2.5, .6], hemi: [C(.41, .48, .62), C(.22, .23, .26)], hemiPower: 1.4, env: 1, exposure: 1.04, foam: C(.58, .57, .60), disc: 2, shaft: 0, calm: .4, wet: .1 } },
  // washed clean, with torn cloud and a chop on the water
  windy: {
    dawn: { cover: .528, soft: .055, cirrus: .9, haze: .00014, mist: [.0008, 1.5, .7], mid: C(.30, .455, .620), top: C(.058, .160, .385), shade: C(.170, .222, .300), calm: -.45, shaft: .30 },
    midday: { cover: .525, soft: .050, cirrus: .8, haze: .00013, mid: C(.285, .465, .715), top: C(.058, .170, .43), shade: C(.310, .375, .455), calm: -.45 },
    evening: { cover: .515, soft: .055, cirrus: 1, haze: .00014, mist: [.0004, 1.5, .5], mid: C(.265, .385, .515), top: C(.040, .118, .29), calm: -.45, shaft: .25 } },
};
export function lookOf(time, weather = 'fair') { return { ...TIMES[time], ...LOOKS[weather]?.[time] }; }

// the weather `age` seconds into the trip, starting `phase` (0..1) of the way through its round. Slow enough that nothing seems to change while you look
const ROUND = 270;
export function drift(k, weather, age, phase, out) {
  const p = (age / ROUND + phase) % 1;
  out.rain = out.snow = 0; out.glint = 1;
  if (weather === 'snow') {             // a flurry comes in, thickens, and thins again to a brighter spell with a few flakes in it
    const near = smooth(.06, .32, p) * (1 - smooth(.62, .88, p)), gust = .82 + .18 * Math.sin(age * .19) * Math.sin(age * .057 + 2);
    out.snow = clamp(k.snow * (.18 + 1.5 * near) * gust); out.calm = k.calm + .15 * (1 - near); out.sun = 1.25 - .70 * near; out.haze = 1 + 2.2 * near; out.mist = 1; out.glint = .45 - .37 * near;
  } else if (weather === 'mist') { const s = .5 + .5 * Math.sin(p * 6.283); out.calm = k.calm; out.sun = .82 + .30 * s; out.haze = 1; out.mist = 1.12 - .30 * s; }
  else if (weather === 'rain') { const near = .5 - .5 * Math.cos(p * 6.283); out.rain = clamp(k.rain * (.55 + .7 * near) * (.92 + .08 * Math.sin(age * .23))); out.calm = k.calm; out.sun = 1.15 - .35 * near; out.haze = .85 + .75 * near; out.mist = 1; out.glint = .1; }
  else if (weather === 'windy') { out.calm = k.calm + .18 * Math.sin(age * .11) * Math.sin(age * .043 + 1); out.sun = 1 + .06 * Math.sin(p * 12.566); out.haze = out.mist = 1; }        // it gusts
  else if (weather === 'grey') { out.calm = k.calm + .08 * Math.sin(p * 6.283); out.sun = out.haze = out.mist = 1; out.glint = .3; }
  else { out.calm = clamp(k.calm + (k.calm > .8 ? 0 : .10) * Math.sin(p * 6.283)); out.sun = out.haze = out.mist = 1; }
  return out;
}
