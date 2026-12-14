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
  wheels: { name: 'Truck wheels' },
  ladder: { name: 'Truck ladder' },
  truckbody: { name: 'Truck body' },
  bell: { name: 'Truck bell' },
  dishes: { name: 'Dirty dishes' },
  blocks: { name: 'Toy blocks' },
  clothes: { name: 'Dirty washing' },
  batteries: { name: 'Batteries' },
  screwdriver: { name: 'Screwdriver' },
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
            // never the same as the other kid's request or this kid's last two
            const other = kid(id === 2 ? 3 : 2).wants, recent = k.recent || [];
            k.wants = pick(['snack', 'juice', 'comic', 'controller'].filter(w => w !== other && !recent.includes(w)));
            k.recent = [k.wants, ...recent].slice(0, 2);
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
  // -------------------------------------------------------------------------
  {
    title: 'The Big Clean-Up',
    brief: [
      'The party is over. The kids are finally asleep. The house is a <b>disaster</b>.',
      'Mum and Dad will be home any minute. Put everything away before they walk in:',
      '<b>dishes</b> in the kitchen sink, <b>toy blocks</b> in the playroom toy box, <b>dirty washing</b> in the laundry basket.',
      'You can carry three things at once. There is no time to tiptoe everywhere... but the Argon is right there in the middle of the house.',
    ],
    angle: 0,
    cap: 3,
    mess: ['dishes', 'clothes', 'blocks', 'clothes', 'blocks', 'dishes', 'clothes', 'dishes', 'blocks', 'dishes', 'blocks'],
    place: {
      M(at) { const it = this.mess[R.flags.mi = (R.flags.mi || 0) + 1, R.flags.mi - 1]; ent({ ...at, kind: 'item', item: it, tex: TX.spr[it], h: 0.28 }); },
      Y(at) { dropSpot(at, 'blocks', 'toy box', TX.spr.toybox, 0.4); },
      C(at) { dropSpot(at, 'dishes', 'sink', TX.spr.sink, 0.95); },
      L(at) { dropSpot(at, 'clothes', 'laundry basket', TX.spr.basket, 0.55); },
    },
    map: [
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BPPPPPPPPKKKKKKKKKWWWWWWWWWWWWB',
      'BPY......K..M..C..W...M.....LWB',
      'BP....x..K........W..........WB',
      'BP.M.....K.k.x....W....M.....WB',
      'BP.....n.K.......fW.c........WB',
      'BPPPPDPPPKKKKKDKKKWWWWWWDWWWWWB',
      'B#......p.x.....M.....o...x..#B',
      'B#..........M.o..q.xM........#B',
      'BWWWDWWWGGGGGGGAGGGGGSSSSDSSSSB',
      'BW....v.G.c..........S.....l.SB',
      'BW......G............S...M...SB',
      'BW.sM...G......z.....S....m..SB',
      'BW....M.G............S..f...MSB',
      'BWWWWWWWGGGGXXGGGXXGGSSSSSSSSSB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    ],
    setup(R) { R.flags.left = 135; R.flags.put = { dishes: 0, blocks: 0, clothes: 0 }; },
    update(R, dt) { deadline(R, dt, 'Mum and Dad came home to a messy house!', 'The front door bangs open: "WE\'RE HOOOME!"'); },
    objectives(R) {
      const p = R.flags.put, n = t => this.mess.filter(m => m === t).length;
      return [
        { text: `Mum and Dad home in: ${mmss(R.flags.left)}`, done: false },
        { text: `Dishes in the sink (${p.dishes}/${n('dishes')})`, done: p.dishes >= n('dishes') },
        { text: `Blocks in the toy box (${p.blocks}/${n('blocks')})`, done: p.blocks >= n('blocks') },
        { text: `Washing in the basket (${p.clothes}/${n('clothes')})`, done: p.clothes >= n('clothes') },
      ];
    },
    isWon(R) { const p = R.flags.put; return p.dishes + p.blocks + p.clothes >= this.mess.length; },
    winText: 'Keys rattle in the front door just as you drop the last sock in the basket. "Wow," says Mum. "Was it a quiet night?" You smile. "Very."',
  },
  // -------------------------------------------------------------------------
  {
    title: 'Little Shadow',
    brief: [
      '<b>Alfie</b> won\'t go to sleep. His dinosaur nightlight has gone out, and he won\'t let you out of his sight.',
      'Fix the nightlight: find <b>batteries</b> (kitchen) and a <b>screwdriver</b> (study). And find <b>Roary</b>, his toy dinosaur, who is somewhere in the laundry.',
      'Alfie follows you <b>everywhere</b>. Every so often he does a BIG dinosaur ROAR. Talk to him to shush him before he does.',
      'Don\'t run off and leave him behind, or he\'ll yell for you.',
    ],
    angle: 0,
    place: {
      I(at) { ent({ ...at, kind: 'item', item: 'batteries', tex: TX.spr.batteries, h: 0.22 }); },
      H(at) { ent({ ...at, kind: 'item', item: 'screwdriver', tex: TX.spr.screwdriver, h: 0.26 }); },
      R(at) { ent({ ...at, kind: 'item', item: 'dino', tex: TX.spr.dino, h: 0.3 }); },
      Q(at) {
        ent({ ...at, kind: 'use', tex: TX.spr.nightlightOff, h: 0.14, z: 0.3, solid: true, r: 0.3,
          prompt: () => R.flags.fixed ? null : (has('batteries') && has('screwdriver') ? "[E] Fix Alfie's nightlight" : "Alfie's nightlight is broken. You need batteries and a screwdriver."),
          use(R, e) {
            if (R.flags.fixed || !has('batteries') || !has('screwdriver')) return;
            take('batteries'); take('screwdriver'); R.flags.fixed = true;
            e.tex = TX.spr.nightlight; e.emissive = true; e.light = { r: 3, i: 0.35 }; computeLight();
            Aud.pickup(); say(kid(6), 'YAY! Dino light!', 3);
          } });
      },
    },
    map: [
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BTTTTTTTTGGGXXGGGXXGGSSSSSSSSSB',
      'BTeQ....yG.........f.S.....m.SB',
      'BT.......G.....z.....S.......SB',
      'BT....p6.G...........S.......SB',
      'BT.......G.c.........S.l....HSB',
      'BTTTTDTTTGGGGGGAGGGGGSSSSDSSSSB',
      'B#........x......q..x.o......#B',
      'B#......o.....x.........x....#B',
      'BKKKKDKKKKWWWWWDWWWWNNNNNDNNNNB',
      'BKc.k..j..Wl........N.c...f..NB',
      'BK...x....W..s..x...N........NB',
      'BKI......fW.......v.N.......RNB',
      'BKKKKKKKKKWWWWWWWWWWNNNNNNNNNNB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    ],
    setup(R) {
      const a = kid(6); a.follow = true; a.noTeleport = true; a.solid = false; R.followers.push(a);
      a.roarT = 14; a.shoutCD = 0; a.farT = 0;
      R.flags.left = 110;
    },
    update(R, dt) {
      const a = kid(6);
      if (deadline(R, dt, 'Alfie got overtired and had a meltdown!', 'Alfie flops on the floor and SCREAMS...')) return;
      if (R.flags.roary && R.flags.fixed) return;
      a.roarT -= dt;
      if (a.roarT < 3 && !a.warned) { a.warned = true; say(a, "I'm gonna do a BIG roar...", 2.5); }
      if (a.roarT <= 0) {
        a.roarT = 13 + Math.random() * 7; a.warned = false;
        playAt('roar', a.x, a.y, a.def.pitch); say(a, 'RAAAWWRRR!!', 2); addNoise(16, a.x, a.y);
      }
      a.shoutCD -= dt;
      if (dist(P.x, P.y, a.x, a.y) > 5.5) {
        if ((a.farT += dt) > 1.2 && a.shoutCD <= 0) {
          a.shoutCD = 3; playAt('shout', a.x, a.y, a.def.pitch); say(a, 'WAIT FOR MEEEE!', 2); addNoise(18, a.x, a.y);
        }
      } else a.farT = 0;
    },
    chatter(R, k) { return pick(['Where are we going?', 'Rawr!', 'Is the Argon a dinosaur?', "I'm not tired."]); },
    kidPrompt(R, k) {
      if (has('dino')) return '[E] Give Alfie Roary';
      return `[E] Shush Alfie${talkWait()}`;
    },
    interactKid(R, k) {
      if (has('dino')) { take('dino'); R.flags.roary = true; say(k, 'ROARY!! *hug*', 3); Aud.pickup(); return true; }
      if (R.talkCD > 0) { toast(`You've run out of shushing. Try again in ${Math.ceil(R.talkCD)}s.`, 1.5); return true; }
      R.talkCD = 15; k.roarT = Math.max(k.roarT, 16); k.warned = false;
      playerSay(pick(['Shhh! Dinosaurs hunt very, very quietly...', 'Shh, the quietest dinosaur wins!']));
      k.pending = { text: pick(['Okay... quiet dino...', '*tiny rawr*']), t: 0.8 };
      return true;
    },
    objectives(R) {
      const a = kid(6);
      return [
        { text: `Alfie gets overtired in: ${mmss(R.flags.left)}`, done: false },
        { text: 'Find batteries', done: has('batteries') || !!R.flags.fixed },
        { text: 'Find a screwdriver', done: has('screwdriver') || !!R.flags.fixed },
        { text: "Fix Alfie's nightlight", done: !!R.flags.fixed },
        { text: 'Give Alfie Roary', done: !!R.flags.roary },
        ...(R.flags.roary && R.flags.fixed ? [] : [{ text: 'Next roar', bar: 1 - Math.max(0, a.roarT) / 20 }]),
      ];
    },
    isWon(R) { return R.flags.fixed && R.flags.roary; },
    winText: 'Alfie climbs into bed with Roary, staring at his glowing dinosaur light. "Night night, Argon," he whispers. And he\'s asleep.',
  },
  // -------------------------------------------------------------------------
  {
    title: 'Some Assembly Required',
    brief: [
      'It\'s Alfie\'s birthday tomorrow. His present is a <b>toy fire truck</b>, still in pieces, and the pieces are hidden all over the house.',
      'Find the <b>body</b>, the <b>wheels</b>, the <b>ladder</b> and the <b>bell</b>, and bring them to the <b>workbench</b> in the lounge. You can carry two at a time.',
      'Stand by the workbench to build. Building goes <i>tap tap tap</i>, and the lounge backs onto the Argon\'s room. Step away to let things go quiet.',
      '<b>Amelia</b> is awake and wants to help. Keep her happy. And be quick: Alfie wakes up at dawn.',
    ],
    angle: Math.PI,
    cap: 2,
    parts: ['ladder', 'wheels', 'truckbody', 'bell'],
    place: {
      i(at) { const it = this.parts[R.flags.pi = (R.flags.pi || 0) + 1, R.flags.pi - 1]; ent({ ...at, kind: 'item', item: it, tex: TX.spr[it], h: 0.3 }); },
      a(at) {
        R.bench = ent({ ...at, kind: 'use', tex: TX.spr.bench0, h: 0.75, solid: true, r: 0.45,
          prompt: () => this.parts.some(has) ? '[E] Put the parts on the workbench' : (R.flags.queue ? 'Building... (stay close)' : null),
          use(R, e) { const n = R.inv.filter(i => ['ladder', 'wheels', 'truckbody', 'bell'].includes(i)).length; if (!n) return; R.inv = R.inv.filter(i => !['ladder', 'wheels', 'truckbody', 'bell'].includes(i)); R.flags.queue += n; Aud.pickup(); } });
      },
    },
    map: [
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BPPPPPPPTTTTTTTTSSSSSSSSKKKKKKKKB',
      'BP.i....T.e...e.S.m....lK.k.f..KB',
      'BP......T.......S.......K.....iKB',
      'BP......T..4....S.....i.K......KB',
      'BPn....wT....n..Sf......K.....jKB',
      'BPPPDPPPTTTTDTTTSSSSDSSSKKKKDKKKB',
      'B#.......x.........o..x..o.....#B',
      'B#....o.....q..x...........x...#B',
      'BGGGGGGAGGGGWWWWWDWWWNNNNNDNNNNNB',
      'BG.c........W.......lN.c.....y.NB',
      'BG..........W........N.........NB',
      'BG....z.....Wa..x....N...x.f..xNB',
      'BG..........W......p.N.........NB',
      'BG..........W...s....N........iNB',
      'BGGGXXGGGXXGWWWWWWWWWNNNNNNNNNNNB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    ],
    setup(R) {
      R.flags.left = 95; R.flags.queue = 0; R.flags.built = 0; R.flags.prog = 0; R.flags.tapT = 0;
      const a = kid(4); a.fuss = 20; a.fussRate = 0.6;
    },
    update(R, dt) {
      if (deadline(R, dt, 'Alfie woke up before his present was ready!', 'Alfie runs out shouting "IS IT MY BIRTHDAY?!"')) return;
      const b = R.bench;
      if (R.flags.queue > 0 && dist(P.x, P.y, b.x, b.y) < 1.8) {
        R.flags.prog += dt / 4;
        if ((R.flags.tapT -= dt) <= 0) { R.flags.tapT = 0.3; const [g, p] = posAudio(b.x, b.y); Aud.tap(Math.max(0.5, g), p); addNoise(4.5 * cls().noise, b.x, b.y); }
        if (R.flags.prog >= 1) {
          R.flags.prog = 0; R.flags.queue--; R.flags.built++;
          b.tex = TX.spr['bench' + R.flags.built]; Aud.pickup(); toast(R.flags.built >= 4 ? 'The fire truck is finished!' : 'Click! Another piece fitted.', 2);
        }
      }
    },
    chatter(R, k) { return k.fuss > 65 ? null : pick(['Can I help? I want to help!', 'Is it a present? Who for?', "I'm a good builder."]); },
    objectives(R) {
      return [
        { text: `Alfie wakes up in: ${mmss(R.flags.left)}`, done: false },
        { text: `Pieces built (${R.flags.built}/4)`, done: R.flags.built >= 4 },
        ...(R.flags.queue > 0 ? [{ text: 'Building', bar: R.flags.prog }] : []),
        { text: 'Amelia', bar: kid(4).fuss / 100 },
      ];
    },
    isWon(R) { return R.flags.built >= 4; },
    winText: 'One shiny red fire truck, bell and all, sits on the workbench with a bow on top. Amelia gives it a tiny ding. You both freeze. Nothing stirs. Phew.',
  },
  // -------------------------------------------------------------------------
  {
    title: 'Sleepwalkers',
    brief: [
      'Uh oh. <b>Jasper</b> and <b>Clara</b> sleepwalk. And tonight, they both keep wandering towards the Argon\'s door.',
      'If a sleepwalker reaches her door they\'ll start bumping into it. Get there first and <b>gently turn them around</b>. They\'ll go back to bed... for a while.',
      'Their rooms are at opposite ends of the house. Baby <b>Nell</b> is grizzling in the nursery too.',
      'Survive until sunrise.',
    ],
    angle: 0,
    map: [
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BTTTTTTTTGGGXXGGGXXGGPPPPPPPPPB',
      'BT.e.....G...........P.....e.PB',
      'BT....3..G.....z.....P..5....PB',
      'BT.......G...........P.......PB',
      'BT......nG.c.......f.Pn......PB',
      'BTTTTDTTTGGGGGGAGGGGGPPPPDPPPPB',
      'B#...x...x....p...x....o.....#B',
      'B#.....o....x........x...x...#B',
      'BKKKKDKKKKNNNNNDNNNNWWWWWDWWWWB',
      'BKc.....f.N.......c.W........WB',
      'BK........Nx...7....W.....s..WB',
      'BK.k......N.n......xW.f.....vWB',
      'BKKKKKKKKKNNNNNNNNNNWWWWWWWWWWB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    ],
    setup(R) {
      R.flags.left = 150;
      for (const [id, t] of [[3, 6], [5, 16]]) { const k = kid(id); k.sleepwalk = true; k.sleepT = t; k.hx = k.x; k.hy = k.y; k.onHome = sleepAgain; }
      const n = kid(7); n.fuss = 20; n.fussRate = 0.7;
    },
    update(R, dt) {
      R.flags.left -= dt;
      R.urgent = 0;
      for (const id of [3, 5]) {
        const k = kid(id);
        if (k.storming) R.urgent = Math.max(R.urgent, 0.5);
        if (!k.storming && !k.returning && (k.sleepT -= dt) <= 0) {
          k.storming = true; k.knockT = 0.5; k.stepAcc = 0;
          say(k, '...zzz...', 2); toast(`${k.def.name} is sleepwalking towards the Argon's room!`, 3);
        }
      }
    },
    chatter(R, k) { if (k.sleepwalk) return k.storming ? pick(['...mmh... zzz...', '...pancakes...', '...zzz...']) : 'Zzz...'; },
    kidPrompt(R, k) {
      if (k.sleepwalk) return k.storming ? `[E] Gently turn ${k.def.name} around` : `${k.def.name} is fast asleep`;
    },
    interactKid(R, k) {
      if (k.sleepwalk) { if (k.storming) turnBack(k); return true; }
    },
    objectives(R) {
      return [
        { text: `Sunrise in: ${mmss(R.flags.left)}`, done: R.flags.left <= 0 },
        { text: `Jasper: ${kid(3).storming ? 'SLEEPWALKING!' : 'asleep'}`, done: !kid(3).storming },
        { text: `Clara: ${kid(5).storming ? 'SLEEPWALKING!' : 'asleep'}`, done: !kid(5).storming },
        { text: 'Nell', bar: kid(7).fuss / 100 },
      ];
    },
    isWon(R) { return R.flags.left <= 0; },
    winText: 'The sky turns pink. Jasper and Clara are snoring in their beds, with no idea they went anywhere. You will need a very big coffee.',
  },
  // -------------------------------------------------------------------------
  {
    title: 'Everyone to Bed',
    brief: [
      'This is it. Mum and Dad are on their way home, and <b>every single kid</b> is out of bed.',
      'Find each of them and lead them back to the <b>kids\' bedroom</b>. They\'ll follow you once you find them. Several can follow you at once.',
      '<b>Victor</b> won\'t go to bed without a <b>snack</b> from the kitchen pantry.',
      'Kids left waiting get cross, and cross kids storm off to the Argon\'s door. Move fast. Stay quiet. Good luck.',
    ],
    angle: Math.PI,
    map: [
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BPPPPPPPTTTTTTTTTSSSSSSSSKKKKKKKKKB',
      'BP......TerrerrerS.m.....K.k....jKB',
      'BP.5....TrrrrrrrrS....2..K.......KB',
      'BP......TrrrrrrrrS.......K.....3.KB',
      'BPf...w.TrrrrrrrnSl.....fKc......KB',
      'BPPPDPPPTTTTTDTTTSSSSDSSSKKKKDKKKKB',
      'B#.....x......q..p......x.o....q.#B',
      'B#.......o.x.......x..........x..#B',
      'BWWWWDWWWWGGGGGAGGGGNNNNNNNDNNNNNNB',
      'BWl.......G.c.......N.c..........NB',
      'BW......v.G.........N............NB',
      'BW...x....G.........N..x..n....4.NB',
      'BW..1.....G....z....N........x...NB',
      'BW....o...G.........N....o.......NB',
      'BW.s......G.......f.N...6...f....NB',
      'BW......f.G.........N...........yNB',
      'BWWWWWWWWWGGGXXGXXGGNNNNNNNNNNNNNNB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    ],
    setup(R) {
      R.flags.left = 160; R.flags.home = 0;
      for (const id of [1, 2, 3, 4, 5, 6]) { const k = kid(id); k.fuss = 10 + Math.random() * 30; k.fussRate = 0.45 + Math.random() * 0.3; }
    },
    update(R, dt) {
      if (deadline(R, dt, 'Mum and Dad came home and everyone was still awake!', 'The front door bangs open: "WE\'RE HOOOME!"')) return;
      for (const k of R.followers.slice()) {
        if (R.zone[cellIdx(k.x, k.y)]) {
          k.follow = false; k.home = true; k.solid = true; R.flags.home++;
          R.followers.splice(R.followers.indexOf(k), 1);
          say(k, pick(['Night night...', 'Fiiine. Night.', 'Zzz...']), 3);
        }
      }
    },
    chatter(R, k) {
      if (k.home) return 'Zzz...';
      if (k.follow) return pick(["I'm not even tired.", 'Okay, okay.', '*yawn*']);
    },
    kidPrompt(R, k) {
      if (k.home || k.follow) return null;
      if (k.id === 1 && !has('snack')) return `[E] Tell Victor it's bedtime`;
      if (k.id === 1) return '[E] Give Victor a snack';
      return `[E] Time for bed, ${k.def.name}!`;
    },
    interactKid(R, k) {
      if (k.home || k.follow) return true;
      if (k.id === 1) {
        if (!has('snack')) { say(k, 'Not without a snack.', 2.5); return true; }
        take('snack');
      }
      k.follow = true; k.solid = false; k.fussRate = 0; k.fuss = 0; k.storming = false; k.returning = false; R.followers.push(k);
      say(k, k.id === 1 ? '*crunch* Fine.' : pick(['Okaaay...', 'Do I have to?', '*yawn* okay.']), 2.5); Aud.pickup();
      return true;
    },
    objectives(R) {
      const out = [{ text: `Mum and Dad home in: ${mmss(R.flags.left)}`, done: false }, { text: `Kids in bed (${R.flags.home}/6)`, done: R.flags.home >= 6 }];
      for (const id of [1, 2, 3, 4, 5, 6]) { const k = kid(id); if (!k.home && !k.follow) out.push({ text: k.def.name, bar: k.fuss / 100 }); }
      return out;
    },
    isWon(R) { return R.flags.home >= 6; },
    winText: 'Six kids. Six beds. Not a peep. The car pulls into the driveway just as the last light goes out.',
  },
];
