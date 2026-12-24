// Submarine branching unit with three cable legs, laid along x. Housing width, rigid length and overall length are those
// of the Huawei Marine BU 1650 passive unit (400, 1400 and 3600 mm); the inner unit, end covers and gimbals follow
// patent GB2388729 (inner unit 300 mm wide and 550 mm long with six vacuum relays).
import { stub } from './cable.js';
import { windowed, around, bell, gimbal, limiter } from './repeater.js';
export const meta = {
  id: 'branch', name: 'Branching unit', tier: 'Seabed',
  caption: 'Branching unit: splits a sea cable on the seabed, so that one trunk can serve several countries',
  source: ['https://web.archive.org/web/20201028222009/http://www.huaweimarine.com/en/Products/Wet_Plant_Products/Branch_Units', 'https://patents.google.com/patent/GB2388729A/en'],
  view: { height: 3.3, radius: 3.6, target: [.06, 0, -.2] },
};
const SPLAY = .2, FORK = .075; // half angle between the two branch legs, and half the distance between their sockets

export default k => {
  const { revolve, cyl, box, group, turn, at, washer, ring, many, weld, assembly } = k, lay = o => turn(group(o), 0, 0, -Math.PI / 2), H = .46, R = .2, open = 2.35;
  const out = g => g.clone().rotateX(Math.PI / 2);
  const housing = group(...windowed(k, { R, r: .168, a: -H, b: H, y0: -.31, y1: .31, open }, { tone: .85 }), many(out(cyl(.013, .013, .006, {}, 16).geometry), [...around(12, R - .002, .425), ...around(12, R - .002, -.425)], { tone: .05 }),
    many(box(.046, .02, .014), around(12, .162, .41, Math.PI / 12), { tone: .6 }), weld(group([.365, -.365].map(y => at(ring(R, .0035, {}, 72), 0, y, 0))), { tone: .3 }));
  // Inner unit about y. Local -x is the top (relays under the cover) and local +z the front (fiber tray).
  const top = o => turn(o, 0, -Math.PI / 2, 0), L = .55, disc = y => at(cyl(.15, .15, .014, {}, 56), 0, y, 0);
  const frame = weld(group(disc(0), disc(L - .014), ...[-1, 1].map(s => at(box(.012, L - .02, .11), .02, .01, s * .125)), at(washer(.034, .02, .008, {}, 32), 0, L, 0), ...around(4, .125, L, Math.PI / 4).map(p => at(cyl(.014, .014, .008, {}, 6), ...p.slice(0, 3)))), { tone: .75 });
  const board = at(box(.012, L - .03, .236), -.012, .015, 0), relay = weld(group(turn(cyl(.026, .026, .012, {}, 28), Math.PI / 2), at(turn(cyl(.022, .022, .062, {}, 28), Math.PI / 2), 0, 0, .012), at(turn(cyl(.012, .012, .02, {}, 20), Math.PI / 2), 0, 0, .074)));
  const relays = top(many(relay, [.1, .275, .45].flatMap(y => [-.058, .058].map(x => [x, y, .02])), { tone: .95 })), terminals = top(many(turn(cyl(.007, .007, .03, {}, 6), Math.PI / 2).children[0].geometry.clone().rotateX(Math.PI / 2), [.06, .165, .275, .385, .49].map(y => [0, y, .02]), { tone: .5, accent: 2 }));
  const tray = group(at(box(.19, L - .07, .012, { tone: .35 }), .06, .035, .1), weld(group([.165, .385].flatMap(y => [.03, .042, .054, .066].map(r => at(turn(ring(r, .0042, {}, 48), Math.PI / 2), .06, y, .112)))), { tone: .6, accent: 1 }));
  Object.assign(board.userData, { tone: .2 });
  const unit = group(frame, board, relays, terminals, tray);
  // Half shell that covers the relays, with ribs and slots.
  const shell = weld(group(revolve([[.146, .02], [.152, .02], [.152, L - .02], [.146, L - .02]], { open: Math.PI, start: 0 }).children[0], ...[.04, .16, .275, .39, .5].map(y => revolve([[.15, y], [.158, y], [.158, y + .012], [.15, y + .012]], { open: Math.PI, start: 0 }).children[0]), ...[1, -1].map(s => at(box(.012, L - .04, .022), -.004, .02, s * .155))), { tone: .97 });
  /** End cover with a gland for each cable leg at the offsets zs. */
  const cover = zs => group(revolve([[0, -.05], [.15, -.05], [.15, -.012], [.166, -.012], [.166, .014], [.152, .022], [.13, .034], [0, .034]], { crease: .85 }, { tone: .9 }, 72), many(washer(.158, .148, .009, {}, 64), [0, 1].map(i => [0, -.044 + i * .014, 0]), { tone: .1 }), many(cyl(.01, .01, .012, {}, 6), around(12, .141, .022).map(p => p.slice(0, 3)), { tone: .4 }),
    weld(group(zs.map(z => at(group(cyl(.036, .036, .05, {}, 6), at(cyl(.026, .026, .075, {}, 24), 0, .04, 0)), 0, .02, z))), { tone: .55 }), weld(group(zs.map(z => at(cyl(.009, .009, .08, {}, 12), 0, .12, z))), { tone: .6, accent: 1 }));
  // Fork housing: a dome with two sockets for the branch legs and a web between them.
  const leg = (s, o) => { const g = turn(o, s * SPLAY); g.position.set(0, .1, s * FORK); return g; }, sock = s => leg(s, group(cyl(.1, .1, .19, {}, 48), at(cyl(.086, .108, .03, {}, 48), 0, .19, 0)));
  const both = (f, h) => weld(group(leg(1, f()), leg(-1, f())), h);
  const fork = group(weld(group(revolve([[0, -.055], [R - .036, -.055], [R - .036, 0], [R, 0], [R, .03], [R * .99, .07], [R * .95, .11], [R * .86, .15], [R * .7, .18], [0, .195]], { crease: .75 }, {}, 72), sock(1), sock(-1), at(box(.05, .1, .2), 0, .17, 0)), { tone: .8 }), both(() => at(washer(.1, .078, .022, {}, 48), 0, .218, 0), { tone: .8 }), both(() => at(cyl(.078, .078, .004, {}, 48), 0, .222, 0), { tone: .03 }),
    many(box(.05, .018, .012), around(12, R - .032, -.05), { tone: .7 }), many(out(cyl(.0085, .0085, .006, {}, 14).geometry), around(12, R - .003, .016), { tone: .08 }), both(() => group([1, -1].map(q => at(turn(group(cyl(.03, .03, .014, {}, 28), at(cyl(.017, .017, .014, {}, 6), 0, .014, 0)), 0, 0, -q * Math.PI / 2), q * .098, .15, 0))), { tone: .6 }));
  const arm = () => group(limiter(k, .72, 10, .082, .044), at(stub(k, .3), 0, .66, 0)), G = .235; // G: gimbal along a branch leg
  // A branch leg moves with the fork housing and also a little along its own axis. at is the mouth of its socket.
  const FX = .9, row = (o, d) => ({ node: lay(o), explode: [d, 0, 0] }), side = (s, o, y, part) => {
    const p = [H + .1 + G * Math.cos(SPLAY), 0, s * (FORK + G * Math.sin(SPLAY))], d = .46;
    return { node: at(group(at(lay(leg(s, at(o, 0, y, 0))), H, 0, 0)), -p[0], 0, -p[2]), at: p, explode: [(FX + Math.cos(SPLAY) * d) * part, 0, s * Math.sin(SPLAY) * d * part] };
  };
  const back = o => lay(turn(o, Math.PI));
  return assembly({ id: 'branch', name: 'Branching unit', dims: [3.6, .4, .8], parts: [
    { name: 'Pressure housing', note: 'Keeps the inner unit dry and at normal air pressure on the seabed.', node: lay(housing) },
    { name: 'Relay unit', note: 'Six vacuum relays switch the power path, so that a fault on one leg does not stop the others.', node: at(lay(unit), -L / 2, 0, 0), explode: [0, .78, 0] },
    { name: 'Insulating cover', note: 'A polyethylene shell that insulates the high voltage parts.', node: at(lay(shell), -L / 2, 0, 0), explode: [0, 1.22, 0] },
    { name: 'Trunk cover', note: 'Seals the housing. One gland lets the trunk cable in.', node: back(at(cover([0]), 0, H - .05, 0)), explode: [-.47, 0, 0] },
    { name: 'Bell housing', note: 'Carries the pull of the trunk cable into the housing.', node: back(at(bell(k, { R }), 0, H, 0)), explode: [-.92, 0, 0] },
    { name: 'Gimbal', note: 'Lets the trunk cable swing in every direction.', node: back(at(gimbal(k), 0, H + .165, 0)), explode: [-1.16, 0, 0] },
    { name: 'Trunk leg', note: 'The cable from the first landing point, in a bend limiter.', node: back(at(arm(), 0, H + .25, 0)), explode: [-1.33, 0, 0] },
    { name: 'Branch cover', note: 'Seals the other end. Two glands let the two legs out.', ...row(at(cover([FORK, -FORK]), 0, H - .05, 0), .47) },
    { name: 'Fork housing', note: 'Holds the two outgoing legs apart, so that they do not twist round each other.', ...row(at(fork, 0, H, 0), FX) },
    { name: 'Gimbal', note: 'Lets the main leg swing in every direction.', ...side(1, gimbal(k), G - .045, .89) },
    { name: 'Main leg', note: 'The trunk goes on to its next landing point.', ...side(1, arm(), G + .04, 1) },
    { name: 'Gimbal', note: 'Lets the branch leg swing in every direction.', ...side(-1, gimbal(k), G - .045, .89) },
    { name: 'Branch leg', note: 'Leads some of the fibers to another country.', ...side(-1, arm(), G + .04, 1) },
  ] });
};
