// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is building the best tray for a stranger's money fun ten times in a row, and does the player come out able to name the six ideas?
// Date: 2026-12-16
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // Prices on nights that do not set their own ($).
  priceSkewer: { value: 2, min: 1, max: 6, step: 1 },
  priceBoba: { value: 3, min: 1, max: 8, step: 1 },
  // Stars: three for the best utils, two at or above this share of the best utils, else one.
  twoStarShare: { value: 0.9, min: 0.5, max: 1, step: 0.01 },
  // Tip ($) = tipShare x cash x (utils / best utils) ^ tipCurve, rounded, at least $1.
  tipShare: { value: 0.2, min: 0, max: 0.5, step: 0.01 },
  tipCurve: { value: 2, min: 1, max: 4, step: 0.5 },
  // Extra $ on top of the tip for a three-star (best possible) tray.
  perfectBonus: { value: 2, min: 0, max: 10, step: 1 },
  // Night 4: a whose-map puzzle named right first time adds this to that serve's tip ($).
  puzzleBonus: { value: 2, min: 0, max: 10, step: 1 },
  // Night 5: each earlier tray in a serve that was already the best for its prices adds this ($).
  fixBonus: { value: 1, min: 0, max: 5, step: 1 },
  creamTea: { value: 1.2, min: 1, max: 2, step: 0.05 },   // whipped cream: every listed tea rung times this (rounded)
  creamFlat: { value: 2, min: 0, max: 6, step: 1 },        // whipped cream: added to a flat tea value (Jun)
  // The last customer: seconds per item as Pip puts your best tray together.
  youItem: { value: 0.32, min: 0.1, max: 1, step: 0.02 },
  // Lantern glow gained per three-star serve (0..1 scale), and the cap.
  lanternNotch: { value: 0.06, min: 0, max: 0.2, step: 0.01 },
  lanternMax: { value: 1.0, min: 0.3, max: 1.5, step: 0.05 },
  // Motion (seconds).
  walkIn: { value: 0.9, min: 0.2, max: 2, step: 0.05 },
  walkOut: { value: 0.7, min: 0.2, max: 2, step: 0.05 },
  hopTime: { value: 0.28, min: 0.1, max: 0.8, step: 0.02 },
  flyTime: { value: 0.42, min: 0.15, max: 1, step: 0.01 },
  swingTime: { value: 1.1, min: 0.2, max: 3, step: 0.05 },
  revealDelay: { value: 0.45, min: 0, max: 2, step: 0.05 },
  // Three stars: a still beat after the reveal, then each star drops in (slam) one after another.
  starStill: { value: 0.35, min: 0, max: 1.5, step: 0.05 },
  starSlam: { value: 0.14, min: 0.05, max: 0.5, step: 0.01 },
  starGap: { value: 0.11, min: 0, max: 0.4, step: 0.01 },
  // Screen shake when the third star lands (px); off under reduced motion.
  starShake: { value: 4, min: 0, max: 12, step: 0.5 },
  // How many faint indifference curves the taste lens draws besides the one through your tray.
  lensCurves: { value: 4, min: 1, max: 8, step: 1 },
  // The first customer: the hand's demonstration tap starts this long after she reaches the counter.
  demoDelay: { value: 0.5, min: 0, max: 3, step: 0.1 },
  // The taste card: most bars drawn per food (the window slides along as the tray fills).
  cardBars: { value: 8, min: 4, max: 12, step: 1 },
  // Night 3, the apprentice: seconds per item Pip puts on a tray, and the pause after each serve.
  pipItem: { value: 0.14, min: 0.05, max: 1, step: 0.01 },
  pipPause: { value: 0.4, min: 0.1, max: 3, step: 0.05 },
  // ...and the same while you watch Pip's customer at your own counter (slower, so it can be read).
  pipWatchItem: { value: 0.19, min: 0.05, max: 1.5, step: 0.01 },
  pipWatchPause: { value: 0.8, min: 0.2, max: 4, step: 0.1 },
  // ...and the fast-forward button: how many times faster Pip's line runs while your counter is free.
  ffSpeed: { value: 3, min: 1, max: 8, step: 0.5 },
  // Night 3 rush: a customer served by hand within rushWindow seconds of reaching your counter tips
  // up to rushBonus $ more, falling to nothing at the window's end. Slowness costs only this bonus.
  rushBonus: { value: 3, min: 0, max: 10, step: 1 },
  rushWindow: { value: 20, min: 5, max: 60, step: 1 },
  // The first customers' taste cards carry a label saying what the bars are, for this many serves.
  cardHelp: { value: 2, min: 0, max: 6, step: 1 },
  // Closing time: a right answer to a graph question tips this much ($).
  quizTip: { value: 1, min: 0, max: 5, step: 1 },
  // The whipped cream switch on the board: seconds the curves take to move, and how long the
  // best-tray star stays up after a flip.
  creamMorph: { value: 0.9, min: 0.2, max: 3, step: 0.1 },
  creamPeek: { value: 2.6, min: 0.5, max: 6, step: 0.1 },
};

// The foods. Short names are for tight spaces.
window.FOODS = {
  S: { name: 'skewer', names: 'skewers', short: 'skewer', shorts: 'skewers', sign: 'SKEWER' },
  B: { name: 'bubble tea', names: 'bubble teas', short: 'tea', shorts: 'teas', sign: 'BUBBLE TEA' },
  D: { name: 'dumplings', names: 'dumplings', short: 'basket of dumplings', shorts: 'baskets of dumplings', sign: 'DUMPLINGS' },
  M: { name: 'mango ice', names: 'mango ices', short: 'mango ice', shorts: 'mango ices', sign: 'MANGO ICE' },
};

// The cast. Utils are counted per item.
// ladder: utils is the sum of the ladder values for the items on the tray; past the list each item
//   adds `tail` (a number, or one per food). A food a person does not list adds its tail.
// sets: utils = perSet for each complete set of setS skewers and setB teas; leftovers add nothing.
// linear: every item of a food adds the same.
// D and M (dumplings, mango ice) only matter on night 3, the one night with four foods.
window.CAST = {
  mina: { name: 'Mina', who: 'student, likes balance', kind: 'ladder', S: [12, 10, 8, 6, 4, 2], B: [15, 12, 9, 6, 3, 2], D: [10, 8, 6, 4, 2], M: [9, 6, 3], tail: 1 },
  bao: { name: 'Old Bao', who: 'retired ferry captain', kind: 'ladder', S: [16, 14, 12, 10, 8, 6, 4, 2], B: [9, 6, 3, 2], D: [14, 10, 6, 3], M: [4, 2], tail: 1 },
  dot: { name: 'Dot', who: 'ten, sweet tooth', kind: 'ladder', S: [8, 6, 4, 2], B: [18, 15, 12, 9, 6, 3], D: [6, 4, 2], M: [16, 12, 8, 4], tail: 1 },
  twins: { name: 'Rafi and Sol', who: 'twins, everything in pairs', kind: 'sets', setS: 1, setB: 1, perSet: 14 },
  jun: { name: 'Jun', who: 'night-shift nurse', kind: 'linear', S: 4, B: 5 },
  // the new four
  hector: { name: 'Hector', who: 'bus driver, hates tea', kind: 'ladder', S: [10, 9, 8, 7, 6, 5, 4, 3], B: [], D: [9, 7, 5, 3], M: [5, 3], tail: { S: 1, B: 0, D: 1, M: 1 } },
  priya: { name: 'Priya', who: 'runner, one tea only', kind: 'ladder', S: [], B: [14], D: [4, 2], M: [3, 1], tail: { S: 6, B: 0, D: 0, M: 0 } },
  celeste: { name: 'Celeste', who: 'food critic, one bite each', kind: 'ladder', S: [16, 3, 1], B: [20, 4, 1], D: [15, 3, 1], M: [18, 3, 1], tail: 0 },
  tomo: { name: 'Tomo', who: 'here for the tea', kind: 'ladder', S: [3, 2, 1], B: [16, 14, 12, 10, 8, 6, 4, 2], D: [4, 2, 1], M: [8, 5, 2], tail: 1 },
  // night 4's tourists: no taste card, only their map
  ines: { name: 'Ines', who: 'backpacker, first night in town', tourist: true, kind: 'ladder', S: [10, 8, 6, 4, 2], B: [12, 10, 8, 6, 4, 2], tail: 1 },
  kofi: { name: 'Kofi', who: 'photographer, tea pilgrim', tourist: true, kind: 'ladder', S: [6, 5, 4, 3, 2], B: [20, 17, 14, 11, 8, 5, 2], tail: 1 },
  greta: { name: 'Greta', who: 'hiker, starving', tourist: true, kind: 'ladder', S: [16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2], B: [16, 8], tail: 1 },
};

// The five nights. prices: what tonight costs. foods: tonight's menu. pB on a customer overrides
// tea for that customer; ghost draws an earlier budget line ({cash, pB}) beside this one.
// mode 'apprentice' (night 3): no board; Pip serves the line by a rule card; you serve the rest.
window.NIGHTS = [
  { title: 'By hand', foods: ['S', 'B'], prices: { S: 2, B: 3 }, board: true, tool: 'budget',
    customers: [{ who: 'dot', cash: 6 }, { who: 'mina', cash: 12 }, { who: 'hector', cash: 10 }, { who: 'bao', cash: 14 }] },
  { title: 'The pricey one', intro: 'Bubble tea is $5 tonight.', foods: ['S', 'B'], prices: { S: 2, B: 5 }, board: true, tool: 'perDollar', ask: 1,
    customers: [{ who: 'mina', cash: 20 }, { who: 'dot', cash: 16 }, { who: 'bao', cash: 14 }, { who: 'mina', cash: 13 }] },
  { title: 'The apprentice', intro: 'A long line. Pip follows your rule.', foods: ['S', 'B', 'D', 'M'], prices: { S: 2, B: 5, D: 3, M: 4 }, board: false, mode: 'apprentice', tool: 'rule',
    customers: [{ who: 'mina', cash: 18 }, { who: 'hector', cash: 12 }, { who: 'twins', cash: 14 }, { who: 'dot', cash: 17 }, { who: 'celeste', cash: 9 }, { who: 'priya', cash: 13 }, { who: 'bao', cash: 15 }, { who: 'tomo', cash: 14 }] },
  // Night 4: tourists. No taste card: the teal map on the board is the only information (mode 'map').
  // lesson: the first tourist learns the map by hand; the tray starts as given ({S, B}), on one teal curve.
  // puzzle: Pip drew this order as a map and forgot the name. The three listed stand at the counter;
  //   `who` is the one whose map it is.
  { title: 'Tourists', intro: 'No taste cards tonight. Read the teal map.', foods: ['S', 'B'], prices: { S: 2, B: 3 }, board: true, mode: 'map', tool: 'shortage',
    customers: [
      { who: 'ines', cash: 14, lesson: { S: 2, B: 2 } },
      { who: 'kofi', cash: 16 },
      { who: 'hector', cash: 12, puzzle: ['tomo', 'hector', 'mina'] },
      { who: 'greta', cash: 14 },
      { who: 'twins', cash: 15, puzzle: ['jun', 'bao', 'twins'] }] },
  // Night 5: the shortage. Prices and cash change while the tray is on the counter (mode 'shortage').
  // A customer starts at their own pB and cash; each step in `then` happens when Serve is pressed, and
  // the tray stays on the counter to be fixed. Every serve drops a point on that customer's demand chart.
  { title: 'The shortage', intro: 'Prices change while the tray is on the counter.', foods: ['S', 'B'], prices: { S: 2, B: 3 }, board: true, mode: 'shortage', tool: 'you',
    charts: ['mina', 'jun', 'dot'],
    customers: [
      { who: 'mina', cash: 24, pB: 3, then: [{ pB: 6, why: 'truck' }] },
      { who: 'jun', cash: 12, pB: 6, then: [{ pB: 2, why: 'delivery' }] },
      { who: 'mina', cash: 24, pB: 2 },
      { who: 'dot', cash: 15, pB: 2, then: [{ pB: 3, why: 'soldOut' }, { cash: 21, why: 'grandma' }] },
      { who: 'jun', cash: 12, pB: 3 }] },
];

// Night 3's rule cards, in the order shown: a short chip and the whole rule Pip follows to the letter.
window.RULES = [
  { id: 'utils', chip: 'most utils', text: 'Add the item that adds the most utils. Repeat until nothing fits.' },
  { id: 'perDollar', chip: 'most utils per $', text: 'Add the item with the most utils per dollar. Repeat until nothing fits.' },
  { id: 'cheapest', chip: 'lowest price', text: 'Add the cheapest item that still adds utils. Repeat until nothing fits.' },
  { id: 'teaFirst', chip: 'teas first', text: 'Add as many bubble teas as they can afford, then skewers until nothing fits.' },
  { id: 'alternate', chip: 'tea, skewer, tea', text: 'Alternate one bubble tea and one skewer. When one stops fitting, keep adding the other.', say: 'One tea, one skewer, and round again. Got it.' },
  { id: 'eachRound', chip: 'one of each', text: 'Add one of everything on the menu, then another round, until nothing fits.' },
];

// The demand charts plot these prices of tea (night 5), cash held fixed per customer.
window.DEMAND = { prices: [2, 3, 6] };

// The last customer is you. Each bar is what one more of a food is worth to you, in dollars; the
// game reads each dollar as one util. You start from this baseline and change it; each item must
// be worth no more than the one before; equal is fine, and so is $0 (min), up to max.
window.YOU = { cash: 16, prices: { S: 2, B: 3 }, S: [5, 4, 2, 1], B: [6, 4, 3, 1], max: 12, min: 0, chartPrices: [2, 3, 4, 6] };

// Closing time: how many graph questions after each night's summary (one per night is the floor).
window.QUIZ = { perNight: [2, 2, 2, 3, 2] };

// The shop, open between nights. Tips are spent here. Only whipped cream changes anybody's utils:
// it multiplies every listed tea rung by creamTea (and adds creamFlat to a flat tea value), both in
// CONFIG above. Items in a group replace each other (one tea flavour, one skewer style). `from` is the
// night after which it is on sale.
window.CREAM = { get creamTea() { return window.CONFIG.creamTea.value; }, get creamFlat() { return window.CONFIG.creamFlat.value; } };
window.SHOP = [
  { id: 'taro', name: 'Taro tea', group: 'tea', price: 6, from: 1 },
  { id: 'matcha', name: 'Matcha tea', group: 'tea', price: 6, from: 1 },
  { id: 'mango', name: 'Mango tea', group: 'tea', price: 8, from: 1 },
  { id: 'glazed', name: 'Honey glaze', group: 'skewer', price: 8, from: 1 },
  { id: 'chili', name: 'Chili skewers', group: 'skewer', price: 6, from: 1 },
  { id: 'popping', name: 'Popping pearls', price: 5, from: 1 },
  { id: 'tealLanterns', name: 'Teal lanterns', group: 'lantern', price: 10, from: 1 },
  { id: 'redAwning', name: 'Red awning', group: 'awning', price: 10, from: 1 },
  { id: 'cat', name: 'Stall cat', price: 14, from: 1 },
  { id: 'cream', name: 'Whipped cream', price: 24, from: 4, econ: true }, // after night 4: it would flatten night 4's map lesson
];

// Rank titles on the results card, by share of all stars earned (highest first).
window.RANKS = [
  { min: 0.97, title: 'Night Market Legend', sub: 'They are naming a lantern after you.' },
  { min: 0.88, title: 'Reader of Appetites', sub: 'You know what they want before they do.' },
  { min: 0.75, title: 'Skewer Whisperer', sub: 'The grill trusts you. So does Old Bao.' },
  { min: 0.6, title: 'Promising Apprentice', sub: 'Pip would like a word.' },
  { min: 0, title: 'Enthusiastic Amateur', sub: 'Everyone got fed. That counts.' },
];
