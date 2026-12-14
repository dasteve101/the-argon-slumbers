'use strict';
// ---------------------------------------------------------------------------
// Game data: player types, kids, items and the levels.
// Level hooks run at play time and use helpers defined in game.js.
// ---------------------------------------------------------------------------

const CLASSES = {
  sibling: {
    name: 'Sibling', titleF: 'Aunty', titleM: 'Uncle',
    blurb: 'The fun aunty or uncle. Quick on their feet, and the kids adore them.',
    perks: ['Fast', 'Normal torch', 'Kids stay happy longer'],
    stats: { Speed: 4, Quietness: 3, Torch: 3, 'Kid skills': 4 },
    walk: 3.3, run: 5.6, noise: 1.0, torch: 0.7, range: 7, dim: false, light: 1.0, fuss: 0.75, calm: 1.0,
  },
  inlaw: {
    name: 'In-law', titleF: 'Aunty', titleM: 'Uncle',
    blurb: 'Married into the family. Has never met the Argon. Stomps around like a baby elephant.',
    perks: ['Inexperienced', 'Fastest runner', 'LOUDEST feet', 'Huge bright torch (fills the light meter fast)'],
    stats: { Speed: 5, Quietness: 1, Torch: 5, 'Kid skills': 2 },
    walk: 3.1, run: 6.0, noise: 1.4, torch: 1.0, range: 11, dim: false, light: 1.45, fuss: 1.0, calm: 0.9,
  },
  grandparent: {
    name: 'Grandparent', titleF: 'Grandma', titleM: 'Grandpa',
    blurb: 'Slow, but has decades of Argon experience. Moves like a whisper.',
    perks: ['Slow', 'Very quiet ("Argon experience")', 'Dimmable torch (mouse wheel)', 'Kids listen a bit better'],
    stats: { Speed: 1, Quietness: 5, Torch: 3, 'Kid skills': 4 },
    walk: 2.1, run: 3.0, noise: 0.45, torch: 0.5, range: 7, dim: true, light: 1.0, fuss: 1.0, calm: 1.4,
  },
};

const KIDS = {
  1: { name: 'Victor', age: 12, h: 0.80, hair: '#3a2414', style: 'short', skin: '#f1c9a5', pj: '#2b4a8b', pj2: '#1d335f', pattern: 'stripes', pitch: 0.9,
       idle: ['This is so boring.', "I'm not even tired.", 'Did you hear that?'], talk: ['Fine.', 'Whatever.', 'Okay, okay.'],
       upset: ['Ugh, hurry UP!'], cry: ['THIS IS SO UNFAIR!'] },
  2: { name: 'Benji', age: 10, h: 0.74, hair: '#c4782f', style: 'spiky', skin: '#f6d2b5', pj: '#3d8b4a', pj2: '#2a6234', pattern: 'star', pitch: 1.05,
       idle: ["I'm starving.", 'Can we stay up all night?', 'Is the Argon real?'], talk: ['Okay...', 'Yeah, yeah.', 'Fine.'],
       upset: ["I'm STILL waiting!", 'Hurry uuup!'], cry: ['MUUUUM!', 'NOT FAIR!'] },
  3: { name: 'Jasper', age: 7, h: 0.64, hair: '#6b3f1f', style: 'curly', skin: '#eac09a', pj: '#c0392b', pj2: '#8e2a20', pattern: 'stripes', pitch: 1.25,
       idle: ['I heard scratching...', 'Watch this!', 'Do dragons eat kids?'], talk: ['Okay!', 'Hehe, okay.', 'Fiiine.'],
       upset: ['I need it NOW!', 'Pleeeease!'], cry: ['WAAAH!', 'MUUUUM!'] },
  4: { name: 'Amelia', age: 6, h: 0.59, hair: '#e3b35b', style: 'pigtails', skin: '#f7d6bf', pj: '#8e44ad', pj2: '#6c3483', pattern: 'dots', pitch: 1.4,
       idle: ['Have you found my toys?', 'Mr Flops is scared of the dark.'], talk: ['Okay...', '*sniff* okay.', 'Promise?'],
       upset: ['I want my toys NOW!'], cry: ['WAAAH! MY TOYS!', 'WAAAAAH!'] },
  5: { name: 'Clara', age: 4, h: 0.51, hair: '#a0522d', style: 'long', skin: '#f5cfb2', pj: '#f19cbf', pj2: '#d9779f', pattern: 'dots', pitch: 1.6,
       idle: ['Hee hee!', "You can't find me!"], talk: ['Okay!', 'Hee hee!'],
       upset: ["I'm boooored!"], cry: ['WAAAAH!'] },
  6: { name: 'Alfie', age: 3, h: 0.47, hair: '#e8c872', style: 'hood', skin: '#f7d6bf', pj: '#2e8b57', pj2: '#226b43', pj3: '#9be37f', pattern: 'dino', pitch: 1.75,
       idle: ["Rawr! I'm a dinosaur!", 'Hee hee!'], talk: ['Rawr!', 'Okay!'],
       upset: ['ROAR! Bored!'], cry: ['WAAAAH!'] },
  7: { name: 'Nell', age: 1, h: 0.3, crib: true, pitch: 2.0,
       idle: ['Ba ba ba...', 'Goo?', 'Mmm... bah!'], talk: ['Goo!', '*hiccup*', 'Ba!'],
       upset: ['Mmmh... BAH!', 'Nnnngh!'], cry: ['WAAAAH!', 'WAAH! WAAH!'] },
};

const ITEMS = {
  bottle: { name: "Nell's bottle" },
  bunny: { name: 'Mr Flops' },
  unicorn: { name: 'Sparkle' },
  dino: { name: 'Roary' },
  snack: { name: 'Snack' },
  juice: { name: 'Juice box' },
  comic: { name: 'Comic' },
  controller: { name: 'Game controller' },
  brush: { name: "The Argon's hairbrush" },
};

const SOOTHE = ["Shhh, it's okay.", 'Shhh! Quiet as a mouse, okay?', "It's alright, I'm here.", 'Shh shh shh...'];

// Map legend --------------------------------------------------------------
// Walls: B brick  # hallway  W wood  K tiles  P playroom  N nursery  T kids' room
//        G Argon's room  S bookshelf  X window  D door  A the Argon's door
// Floor: .   r = playroom target zone
// Things: p player  z the Argon's bed  1-7 kids (1 Victor .. 7 Nell)
//   b bottle  t toy  h hairbrush  o lego  q squeaky duck
//   k pantry (snacks)  j fridge (juice)  m comic shelf  g games box (controller)
//   l lamp  n nightlight  v TV  e bed  s sofa  y plant  u table  w toy box
// Noise traps: c rattly cupboard (bump it)  f plates & bowls (knock them, they smash)  x creaky floorboard
// ---------------------------------------------------------------------------

function kid(id) { return R.ents.find(e => e.kind === 'kid' && e.id === id); }
function pick(a) { return a[(Math.random() * a.length) | 0]; }
function mmss(t) { t = Math.max(0, Math.ceil(t)); return `${(t / 60) | 0}:${String(t % 60).padStart(2, '0')}`; }

const LEVELS = [
  // -------------------------------------------------------------------------
  {
    title: 'The Midnight Bottle',
    brief: [
      "It's 2 o'clock in the morning. You're babysitting the kids... in the house where <b>the Argon</b> lives.",
      "She's asleep in the end bedroom. Nobody has seen her clearly. Everybody has <i>heard</i> her.",
      "Baby <b>Nell</b> has woken up and she's grizzling. If she starts properly crying, the Argon will hear.",
      "Sneak to the <b>kitchen</b>, find Nell's <b>bottle</b> and bring it to her in the nursery.",
      'Walk, don\'t run. And don\'t leave your torch on too long.',
    ],
    angle: 0,
    cryNoise: 30,
    map: [
      'BBBBBBBBBBBBBBBBBBBBBBBBB',
      'BNNNNNNNBXXXBGGGGGGGGGGGB',
      'BN..7..N#...#G.........GB',
      'BN.....N#...#G....z....GB',
      'BNn....N#.y.#G.........GB',
      'BNNNDNNN#...#GGGGGAGGGGGB',
      'B#.x....p......x.......#B',
      'B#...x....c............#B',
      'BKKKKKDKKKKKK####D######B',
      'BK..........K#......l..#B',
      'BK..bf...k.jK#..s......#B',
      'BK....u.....K#.........#B',
      'BKKKKKKKKKKKK###########B',
      'BBBBBBBBBBBBBBBBBBBBBBBBB',
    ],
    setup(R) { const n = kid(7); n.fuss = 25; n.fussRate = 1.4; },
    kidPrompt(R, k) { if (k.id === 7 && has('bottle')) return '[E] Give Nell her bottle'; },
    interactKid(R, k) {
      if (k.id === 7 && has('bottle')) {
        take('bottle'); k.fuss = 0; k.fussRate = 0; k.crying = false; R.flags.fed = true;
        say(k, '*glug glug glug*... zzz', 4); Aud.pickup(); return true;
      }
    },
    objectives(R) {
      return [
        { text: "Find Nell's bottle in the kitchen", done: has('bottle') || R.flags.fed },
        { text: 'Give the bottle to Nell', done: !!R.flags.fed },
        { text: 'Nell', bar: kid(7).fuss / 100 },
      ];
    },
    isWon(R) { return R.flags.fed; },
    winText: 'Nell drinks her bottle and drifts back to sleep. Somewhere down the hall, the Argon rolls over in bed... and goes back to sleep.',
  },
  // -------------------------------------------------------------------------
  {
    title: 'Hide and Seek',
    brief: [
      '<b>Clara</b> and <b>Alfie</b> were meant to be asleep. Instead they\'re playing hide and seek.',
      'In the dark. In the Argon\'s house.',
      'Find them both and bring them back to the <b>playroom</b> (the yellow room you start in). When you find them, they\'ll follow you.',
      '<b>Listen for giggles.</b> If they get bored of waiting they\'ll shout to give you a clue, VERY loudly.',
      'Watch out for squeaky bath ducks in the hallway!',
    ],
    angle: Math.PI / 2,
    map: [
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BPPPPPPPPPSSXXXSSTTTTTTTTTTTTTB',
      'BPrrrrrrrP.c.....T...........TB',
      'BPrrrwrrrP...l...Te...e....6.TB',
      'BPrrrrrrrP.......T.......f...TB',
      'BPrrrprrrP.......T......n....TB',
      'BPPPPDPPPP###D###TTTTTDTTTTTTTB',
      'B#..........q....x.....q.....#B',
      'B#......x..........c......x..#B',
      'BKKKKDKKKGGGGGGGAGGGGGWWWWDWWWB',
      'BK.......G...........G.......WB',
      'BK.f...5.G.....z.....G.s.....WB',
      'BK.y.....G...........G.....v.WB',
      'BKKKKKKKKGGGGGGGGGGGGGWWWWWWWWB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    ],
    setup(R) {
      for (const id of [5, 6]) { const k = kid(id); k.hidden = true; k.fuss = 35; k.fussRate = 0.6; k.noCry = true; k.solid = true; }
      R.flags.home = 0;
    },
    chatter(R, k) {
      if (k.hidden) { playAt('giggle', k.x, k.y, k.def.pitch); addNoise(1.5, k.x, k.y); return pick(['hee hee!', 'hehehe!', 'shhh!']); }
      if (k.follow) return pick(['Can we play again?', "I'm sleepy...", 'Where are we going?']);
      if (k.home) return pick(['Night night...', 'Zzz...']);
    },
    update(R, dt) {
      for (const id of [5, 6]) {
        const k = kid(id);
        if (k.hidden && k.fuss >= 100) {
          k.fuss = 55; say(k, "I'M OVER HEEERE!", 3); playAt('shout', k.x, k.y, k.def.pitch); addNoise(32, k.x, k.y);
        }
        if (k.follow && R.zone[cellIdx(k.x, k.y)]) {
          k.follow = false; k.home = true; k.solid = true; R.flags.home++;
          say(k, k.id === 6 ? 'Rawr! Playroom!' : 'Yay! Playroom!', 3);
        }
      }
    },
    kidPrompt(R, k) { if (k.hidden) return `[E] Found you, ${k.def.name}!`; },
    interactKid(R, k) {
      if (k.hidden) {
        k.hidden = false; k.follow = true; k.solid = false; k.fussRate = 0; k.fuss = 0; R.followers.push(k);
        say(k, k.id === 6 ? 'Rawr! You found me!' : 'Aww! You found me!', 3); Aud.pickup(); return true;
      }
    },
    objectives(R) {
      const c = kid(5), a = kid(6);
      return [
        { text: 'Find Clara', done: !c.hidden },
        { text: 'Find Alfie', done: !a.hidden },
        { text: `Bring them to the playroom (${R.flags.home}/2)`, done: R.flags.home >= 2 },
        ...(c.hidden ? [{ text: 'Clara (bored)', bar: c.fuss / 100 }] : []),
        ...(a.hidden ? [{ text: 'Alfie (bored)', bar: a.fuss / 100 }] : []),
      ];
    },
    isWon(R) { return R.flags.home >= 2; },
    winText: 'Clara and Alfie curl up on the playroom beanbags and fall asleep mid-giggle. The house is silent. Almost.',
  },
  // -------------------------------------------------------------------------
  {
    title: 'The Lost Toys',
    brief: [
      '<b>Amelia</b> can\'t sleep without her three favourite toys, and they\'re scattered all over the house.',
      'Find <b>Mr Flops</b> the bunny, <b>Sparkle</b> the unicorn and <b>Roary</b> the dinosaur, and bring them back to her room.',
      'She\'s getting upset. Talk to her to calm her down, or grab a snack from the kitchen pantry.',
      '<b>Careful:</b> if she gets <i>really</i> upset she\'ll stomp off to wake the Argon. Talk to her to turn her around!',
      'Someone left <b>LEGO</b> all over the floor. You will step on it. It will hurt. Try not to yell.',
    ],
    angle: 0,
    cryNoise: 30,
    map: [
      'BBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BTTTTTTTTKKKKKKGGGGGGGGGGGB',
      'BT......T...f.KG.........GB',
      'BT..4...T..t..KG....z....GB',
      'BTe.....T.....KG.........GB',
      'BT....n.T.....KG.........GB',
      'BTTTDTTTTKKDKKKGGGGGAGGGGGB',
      'B#p..o......o..x..o......#B',
      'B#......o.x.....c..q..x..#B',
      'BKKKKDKKKKKWWWWWWDWWWWWWWWB',
      'BK........Kc.............WB',
      'BK.t....k.K....s.....o...WB',
      'BKf.....j.K.......o...t..WB',
      'BK..u.....K..l........v..WB',
      'BKKKKKKKKKKWWWWWWWWWWWWWWWB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBB',
    ],
    setup(R) { const a = kid(4); a.fuss = 30; a.fussRate = 0.9; R.flags.toys = 0; },
    kidPrompt(R, k) {
      if (k.id === 4 && ['bunny', 'unicorn', 'dino'].some(has)) return '[E] Give Amelia her toys';
    },
    interactKid(R, k) {
      if (k.id !== 4) return;
      let n = 0;
      for (const t of ['bunny', 'unicorn', 'dino']) if (has(t)) { take(t); n++; R.flags.toys++; }
      if (!n) return;
      k.fuss = Math.max(0, k.fuss - 35 * n); Aud.pickup();
      say(k, R.flags.toys >= 3 ? 'All of them! Thank you!' : pick(['Yay! Thank you!', 'You found one!']), 3);
      if (R.flags.toys >= 3) k.fussRate = 0;
      return true;
    },
    chatter(R, k) {
      if (k.id === 4 && !k.crying && R.flags.toys < 3) {
        return k.fuss > 65 ? 'I want my toys NOW!' : `Have you found ${pick(['Mr Flops', 'Sparkle', 'Roary'])}?`;
      }
    },
    objectives(R) {
      return [
        { text: `Find Amelia's toys (${R.flags.toys + R.inv.filter(i => ['bunny', 'unicorn', 'dino'].includes(i)).length}/3)`, done: R.flags.toys + R.inv.filter(i => ['bunny', 'unicorn', 'dino'].includes(i)).length >= 3 },
        { text: `Give them to Amelia (${R.flags.toys}/3)`, done: R.flags.toys >= 3 },
        { text: 'Amelia', bar: kid(4).fuss / 100 },
      ];
    },
    isWon(R) { return R.flags.toys >= 3; },
    winText: 'Amelia tucks Mr Flops, Sparkle and Roary in beside her and is asleep in seconds. Your foot still hurts.',
  },
  // -------------------------------------------------------------------------
  {
    title: 'Keep Them Busy',
    brief: [
      '<b>Benji</b> and <b>Jasper</b> can\'t sleep. They\'re in the lounge, and they want things. Lots of things.',
      '<b>Snacks</b> from the pantry and <b>juice</b> from the fridge (kitchen), <b>comics</b> from the study, the <b>game controller</b> from the kids\' room.',
      'Keep them happy until Mum and Dad get home. You can only carry two things at once.',
      'Oh, and the lounge is right next door to the Argon\'s bedroom.',
      'If one of them gets too cross, they\'ll storm off to knock on her door. Talk to them to turn them around!',
    ],
    angle: Math.PI,
    cryNoise: 26,
    cap: 2,
    stations: true,
    time: 150,
    map: [
      'BBBBBBBBBBBBBBBBBBBBBBBBB',
      'BWWWWWWWWWWGGGGGGGGGGGGGB',
      'BW......f.WG...........GB',
      'BW..v.....WG.....z.....GB',
      'BW.s...l..WG...........GB',
      'BW.2..3.p.WG...........GB',
      'BWWWWDWWWWWGGGGGGAGGGGGGB',
      'B#...x.......c..x......#B',
      'B#..........x.......x..#B',
      'BKKKKDKKKSSSDSSSTTTTDTTTB',
      'BK......KS.....ST......TB',
      'BK.j..k.KS..m..ST..g.e.TB',
      'BKf.....KS..l..ST.n....TB',
      'BKKKKKKKKSSSSSSSTTTTTTTTB',
      'BBBBBBBBBBBBBBBBBBBBBBBBB',
    ],
    setup(R) {
      R.flags.left = this.time;
      for (const [id, t] of [[2, 4], [3, 9]]) { const k = kid(id); k.fuss = 10; k.wants = null; k.nextReq = t; }
    },
    update(R, dt) {
      R.flags.left -= dt;
      for (const id of [2, 3]) {
        const k = kid(id);
        if (!k.wants) {
          k.fussRate = -3;
          if ((k.nextReq -= dt) <= 0) {
            const other = kid(id === 2 ? 3 : 2).wants;
            k.wants = pick(['snack', 'juice', 'comic', 'controller'].filter(w => w !== other));
            const ask = { snack: 'Can I have a snack?', juice: "I'm thirsty! Juice please!", comic: 'Can I have a comic?', controller: 'I want the game controller!' }[k.wants];
            say(k, ask, 4);
          }
        } else k.fussRate = 2.2;
      }
    },
    chatter(R, k) {
      if (k.wants) return k.fuss > 60 ? pick(k.def.upset) + ` (${ITEMS[k.wants].name}!)` : `Where's my ${ITEMS[k.wants].name.toLowerCase()}?`;
      return pick(['Best. Night. Ever.', 'Hehe.', 'This is awesome.']);
    },
    kidPrompt(R, k) {
      if (k.wants && has(k.wants)) return `[E] Give ${k.def.name} the ${ITEMS[k.wants].name.toLowerCase()}`;
      if (k.wants) return `[E] Talk to ${k.def.name} (wants: ${ITEMS[k.wants].name.toLowerCase()})${talkWait()}`;
    },
    interactKid(R, k) {
      if (k.wants && has(k.wants)) {
        take(k.wants); k.wants = null; k.fuss = Math.max(0, k.fuss - 55); k.nextReq = 7 + Math.random() * 7;
        say(k, pick(['Yesss!', 'Thanks!', 'Awesome!']), 2.5); Aud.pickup(); return true;
      }
    },
    objectives(R) {
      const b = kid(2), j = kid(3);
      return [
        { text: `Keep them happy until Mum & Dad get home: ${mmss(R.flags.left)}`, done: R.flags.left <= 0 },
        { text: `Benji wants: ${b.wants ? ITEMS[b.wants].name : 'nothing (for now)'}`, bar: b.fuss / 100 },
        { text: `Jasper wants: ${j.wants ? ITEMS[j.wants].name : 'nothing (for now)'}`, bar: j.fuss / 100 },
      ];
    },
    isWon(R) { return R.flags.left <= 0; },
    winText: 'Headlights in the driveway! Mum and Dad are home. Benji and Jasper are asleep on the couch, covered in crumbs and comics.',
  },
  // -------------------------------------------------------------------------
  {
    title: 'The Dare',
    brief: [
      '<b>Victor</b> says nobody has ever gone into the Argon\'s bedroom and come back out.',
      'He dares you to fetch <b>the Argon\'s hairbrush</b> from her dresser.',
      'You are a grown-up. You should say no.',
      '<b>You did not say no.</b>',
      'Sneak into her room, grab the hairbrush and bring it back to Victor. She is RIGHT THERE. Every sound in that room is extra loud, and if you switch your torch on in there she will wake up in about a second.',
    ],
    angle: Math.PI / 2,
    argonDoor: true,
    map: [
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BTTTTTTTTSSSSSSSNNNNNNKKKKKKB',
      'BT......T......S.....N.....KB',
      'BT.e..1.T..l...S..n..N.....KB',
      'BT....p.T......S.....N.....KB',
      'BT......T......S.....N.....KB',
      'BTTTTDTTTSSDSSSSNNDNNNKKDKKKB',
      'B#...o..x..o.........o.....#B',
      'B#..........q...x..........#B',
      'BGGGGGGGGGAGGGGGGGGWWWWWDWWWB',
      'BG................G........WB',
      'BG.........x.c....G..s.....WB',
      'BG.......z....x...G....l...WB',
      'BG.............f..G........WB',
      'BG..............uhG......v.WB',
      'BGGGGXXGGGGGGXXGGGGWWWWWWWWWB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    ],
    setup(R) {},
    update(R, dt) {
      if (!R.flags.entered && R.argonRoom[cellIdx(P.x, P.y)]) {
        R.flags.entered = true; sub('', 'Shhh... the Argon is sleeping right here...');
      }
    },
    onPickup(R, item) {
      if (item === 'brush') { Aud.mumble(1); sub('The Argon', '...mmmy... bruuush...'); addNoise(8); }
    },
    chatter(R, k) {
      if (has('brush')) return 'NO WAY. Bring it here!';
      return pick(['Scared?', "Bet you won't do it.", "Nobody's ever come back out...", 'Go on. I dare you.']);
    },
    kidPrompt(R, k) { if (has('brush')) return '[E] Show Victor the hairbrush'; },
    interactKid(R, k) {
      if (has('brush')) { take('brush'); R.flags.won = true; say(k, 'NO WAY! You actually did it!!', 4); Aud.pickup(); return true; }
    },
    objectives(R) {
      return [
        { text: "Get the Argon's hairbrush from her dresser", done: has('brush') || R.flags.won },
        { text: 'Bring it back to Victor', done: !!R.flags.won },
      ];
    },
    isWon(R) { return R.flags.won; },
    winText: 'Victor stares at the hairbrush, then at you. "Legend," he whispers. You decide to put it back tomorrow. Probably.',
  },
];
