// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is building the best tray for a stranger's money fun ten times in a row, and does the player come out able to name the six ideas?
// Date: 2026-12-16
// What the customers say. {cash}, {left} are filled in by the game, and {tray} / {Tray} with the tray
// served ("three skewers and three teas"). Twins lines carry both voices, one per line. A miss is said
// by Talk.miss below, which works out the reason in their numbers. A line that says something about
// the tray either fills it in with {tray} or is listed in CLAIMS (end of file) with the test it needs;
// the game says it only when the tray passes, and evidence/lines-check.js checks every one.
'use strict';
window.LINES = {
  mina: {
    greet: ['{cash}, and an exam at nine. Surprise me.', '{cash}. Something good, please. I have notes to finish.', 'Back again. {cash}. Surprise me.'],
    three: ['Exactly what I would have picked.', 'Perfect. Going in my notes.', 'That is the one. How did you know?'],
    pref: "I'd have gone {best}.",
    broke: ['That is more than {cash}. I checked twice.', 'I have {cash}. That is it.'],
    meh: ['Another? That one barely did anything.'],
    keep: 'Keep the change. Nothing else would help.',
    empty: 'An empty tray. Very minimalist. Still hungry.',
  },
  bao: {
    greet: ['Evening. {cash}, and an appetite for the grill.', '{cash} aboard. Surprise an old sailor.', 'Back in port. {cash}. Mind the grill.'],
    three: ["That's a captain's supper.", 'A full hold. Well steered.', 'Forty years at sea, and that is the best tray yet.'],
    pref: "I'd have steered for {best}.",
    broke: ["That's past my {cash}, friend.", '{cash} is all the cargo I have.'],
    meh: ['More of that? I came for the grill.'], mehNot: ['S'],
    keep: 'Keep the change. Nothing more worth having.',
    empty: "An empty tray. I've eaten better in a storm.",
  },
  dot: {
    greet: ['I have {cash}! All my pocket money! Surprise me!', '{cash}! Surprise me!', 'I saved {cash}! Surprise me, please!'],
    three: ['BEST. TRAY. EVER.', 'This is the best tray in the history of trays!', "You're my favourite stall. Don't tell the others."],
    pref: 'I wanted {best}!',
    broke: ["I don't have that much! I counted.", "That's more than {cash}! I'm ten!"],
    meh: ['Another one? My tummy is getting full.'],
    keep: "You can keep the change! There's nothing else I want.",
    empty: 'Where is the food? Is it invisible food?',
  },
  twins: {
    greet: ['Rafi: We have {cash}.\nSol: Every skewer with its tea. Always.', 'Sol: {cash} between us.\nRafi: Pairs, please.'],
    three: ['Rafi: {Tray}. A tea for every skewer.\nSol: Nobody fights. Perfect.', 'Sol: Every skewer has its tea.\nRafi: Beautiful.'],
    broke: ['Rafi: That is over {cash}.\nSol: We share a wallet, not a bank.'],
    meh: ['Sol: That one has no partner yet.\nRafi: Find it a tea. Or a skewer.'], mehNot: ['D', 'M'],
    keep: 'Rafi: Keep the change.\nSol: It would not buy another pair.',
    empty: 'Rafi: Nothing?\nSol: Well, it is evenly split.',
  },
  jun: {
    greet: ['{cash}. Twelve-hour shift ahead. Surprise me.', 'Surprise me. {cash}. Whatever gets me to dawn.'],
    three: ['Efficient. I respect that.', 'Exactly right. I would prescribe this.'],
    pref: "I'd have gone {best}.",
    broke: ['Over {cash}. I do dosage math for a living.', "That's past {cash}. Recount, please."],
    meh: ['Fine.'],
    keep: 'Keep the change.',
    empty: 'Nothing. Bold. I am still on shift.',
  },
  hector: {
    greet: ['{cash}. Anything but tea.', 'Twenty minutes till my next route. {cash}. No tea.'],
    three: ['Now that is a driver\'s dinner.', 'Perfect. Not a pearl in sight.'],
    pref: '{best}. That would have been my order.',
    broke: ['That is over {cash}. I count fares all night.'],
    meh: ['Another of those? Fine.'],
    keep: 'Keep the change. I have a bus to catch.',
    empty: 'An empty tray. Like my bus at 4 a.m.',
    zero: "Tea? I can't stand the stuff. That one was worth nothing to me.", zeroFood: 'B',
  },
  priya: {
    greet: ['{cash}. One tea, for the sugar. Then fuel.', 'Mid-run. {cash}. You know my order.'],
    three: ['One tea, the rest fuel. Perfect.', 'Exactly my order. Back to the track.'],
    pref: '{best}. That is my order.',
    broke: ['Over {cash}. I am running, not rich.'],
    meh: ['A second tea? I only ever want one.'], mehOnly: { f: 'B', had: 1 },
    keep: 'Keep the change. I have a race to finish.',
    empty: 'Nothing? I am running on empty already.',
    zero: 'I only ever want one tea. That second one did nothing for me.', zeroFood: 'B',
  },
  celeste: {
    greet: ['{cash}. I am reviewing your stall. Surprise me.', 'One bite of each thing worth tasting. {cash}.'],
    three: ['One bite of each. Five stars, and I never give five.', 'Exactly the tasting I wanted.'],
    pref: '{best}. One bite of each is the whole point.',
    broke: ['That is past my {cash}. The paper is not paying for this.'],
    meh: ['Another bite? I already know what it tastes like.'],
    keep: 'Keep the change. One bite was enough.',
    empty: 'Nothing to review. That is a review in itself.',
    zero: 'One more of those added nothing. One bite is the point.',
  },
  tomo: {
    greet: ['{cash}. Tea. Mostly tea.', 'Is the tea fresh? {cash}. Surprise me.'],
    three: ['This is the correct amount of tea.', 'Perfect. Do you do a loyalty card?'],
    pref: '{best}, obviously.',
    broke: ['That is over {cash}. I spent the rest on tea.'],
    meh: ['More of that? I came for the tea.'], mehNot: ['B'],
    keep: 'Keep the change.',
    empty: 'No tea. No anything. Wow.',
  },
  ines: {
    greet: ['First night in town! {cash}. I have no idea what I like here. Surprise me.'],
    three: ['How did you know? I did not know.', 'Perfect. I am writing this stall in my diary.'],
    pref: "I'd have gone {best}.",
    broke: ['That is more than {cash}. Backpacker budget.'],
    meh: ['Another one? I am getting full.'],
    keep: 'Keep the change. I am saving for the ferry.',
    empty: 'An empty tray. Is this a local custom?',
  },
  kofi: {
    greet: ['{cash}. I flew here for the tea. Surprise me.', 'I photograph tea for a living. {cash}.'],
    three: ['This is going on the cover.', 'Perfect light, perfect tray.'],
    pref: "I'd have gone {best}.",
    broke: ['That is past {cash}. Cameras are expensive.'],
    meh: ['More of that? I came a long way for the tea.'], mehNot: ['B'],
    keep: 'Keep the change.',
    empty: 'Nothing on the tray. Nice composition, though.',
  },
  greta: {
    greet: ['Twenty kilometres on foot. {cash}. Feed me.', '{cash}. Something hot, and lots of it.'],
    three: ['Fuel! Exactly what I needed.', 'Now I could walk another twenty.'],
    pref: "I'd have gone {best}.",
    broke: ['That is past {cash}. I counted on the trail.'],
    meh: ['Another of those? I want food, not decoration.'], mehNot: ['S', 'D'],
    keep: 'Keep the change. Nothing else would help.',
    empty: 'An empty tray. After twenty kilometres.',
  },
  you: {
    greet: ['{cash}. Surprise me. You already know what I like.'],
    three: ['That is exactly what I would have picked.'],
    pref: "I'd have gone {best}.",
    broke: ['That is past {cash}.'],
    meh: ['Another?'],
    keep: 'Keep the change.',
    empty: 'Nothing?',
  },
};

// Greetings for particular visits, keyed "<night index>-<customer index>". A change in someone's
// cash always comes with their own reason.
window.GREETS = {
  '0-0': 'I have {cash}! All my pocket money! Surprise me!',
  '1-0': 'My tutoring paid out. {cash}! Surprise me.',
  '1-1': "I raked Grandma's leaves! {cash}!",
  '1-2': '{cash}. Tea costs what now? Not my problem.',
  '1-3': 'I bought a textbook, so {cash} left. Surprise me.',
  '3-0': 'First night in town! {cash}. I have no idea what I like here. Surprise me.',
  '3-2': '{cash}. You know my order. Anything but tea.',
  '3-4': 'Rafi: {cash}.\nSol: You know us. Pairs.',
  '4-0': 'Exam week. {cash}, and tea at the usual three. Surprise me.',
  '4-1': '{cash}. Tea is six? Then you know what I want.',
  '4-2': 'Two-dollar tea? I came straight back. Same {cash}.',
  '4-3': 'Two-dollar tea! I have {cash}! All of it!',
  '4-4': '{cash}. Tea is back to three. Surprise me.',
};

// Pip, the apprentice, on night 3.
window.PIP = {
  hello: "I'm Pip. I do exactly what the card says.",
  start: 'On it!',
  done: 'Line served. How did I do?',
  waved: 'Sending them your way!',
  taken: 'All yours, boss.',
};

// Night 4: Pip took an order and drew only the map. Whose is it? A wrong guess says why not, in
// terms of what the map shows. Keyed by the person tapped, then by whose map it really is.
window.PUZZLE = {
  ask: 'Pip took this order and drew only the map. Whose is it?',
  // what each one at the counter says about their own taste; the player matches a line to the map
  likes: {
    tomo: 'Tea. Mostly tea. Every one makes me happier.',
    hector: 'Skewers, please. Tea does nothing for me.',
    mina: 'A bit of both. Too much of one gets boring.',
    jun: "I'm easy. Every tea is worth a bit more to me than a skewer, however many I've had.",
    bao: 'The grill, mostly. A tea or two goes down fine.',
    twins: 'Rafi: A skewer is no good without its tea.\nSol: Pairs or nothing.',
  },
  mine: { hector: 'That one is mine. Not a drop of tea on it.', twins: 'Rafi: Ours!\nSol: Look at those corners. Pairs.' },
  not: {
    tomo: { hector: 'Not mine. On that map more tea gets you nowhere: the curves stand straight up. I live on tea.' },
    mina: { hector: 'Not mine. Those curves stand straight up, so only skewers count. I like a bit of both.' },
    hector: { twins: 'Not mine. Mine would only count skewers.' },
    jun: { twins: 'Not mine. Mine is straight lines: I swap one for the other at a fixed rate.', hector: 'Not mine. Mine is straight lines.' },
    bao: { twins: 'Not mine, friend. Mine bends smoothly. Those corners mean pairs.' },
  },
  others: 'We were just looking.',
};

// Night 5: what happens while the tray is on the counter, and what the customer says about it.
window.EVENTS = {
  truck: { sign: 'The tapioca truck broke down', sub: 'Tea is now {pB}', line: { mina: 'Six dollars for tea? Then I want a different tray.' } },
  delivery: { sign: 'A delivery just came in', sub: 'Tea is now {pB}', line: { jun: 'Two-dollar tea. Redo it, please. That changes everything.' } },
  soldOut: { sign: 'The cheap tea sold out', sub: 'Tea is back to {pB}', line: { dot: 'Three dollars again? Aww. Fix it, please!' } },
  grandma: { sign: 'Dot ran back', sub: 'She has {cash} now', line: { dot: 'WAIT! Grandma sent birthday money! I have {cash} now!' } },
};

// The shop: what customers say when the food looks new (once or twice each, never more).
window.REMARKS = {
  taro: ['Purple tea? Bold. I like it.', 'Taro! My grandmother would approve.'],
  matcha: ['Green tea with pearls. Very serious.', 'Matcha! Fancy.'],
  mango: ['Mango tea. It looks like a sunset.', 'Is that mango? Good choice.'],
  glazed: ['Those skewers are shining.', 'Honey glaze? You have been busy.'],
  chili: ['Chili flakes! Now we are talking.', 'Are those skewers spicy? Good.'],
  popping: ['The pearls pop! Do that again.', 'Rainbow pearls. Cheerful.'],
  tealLanterns: ['New lanterns? Very calm.', 'The light is different tonight.'],
  redAwning: ['New awning. Looks sharp.', 'I almost walked past. Nice red.'],
  cat: ['Is that your cat? What is its name?', 'The cat is judging my order.'],
  cream: ['Whipped cream on the tea! That changes things.', 'Cream on top? Now tea is worth more to me.'],
  creamHector: 'Cream on tea is still tea.',
};


// The last customer.
window.YOU_LINES = {
  ask: 'YOU are the last customer',
  sub: 'There is no right answer: this is your own taste. What would each one be worth to you?',
  rule: 'Each one can be worth as much as the one before, never more. $0 is fine. One dollar of worth is one util.',
  skewer: 'What would each skewer be worth to you?',
  tea: 'What would each tea be worth to you?',
  pip: "Sit down, boss. I'll make your tray.",
};

/**
 * What a customer says about a tray that was not their best: what they would have bought, then the
 * reason, in their own numbers. Works for any menu. o: { key, c, tray, best (the nearest best tray),
 * bestJ, j, prices, cash, foods, pip (Pip served it), FOODS }.
 */
window.Talk = (function () {
  const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'];
  const num = k => WORD[k] || String(k);
  const money = v => '$' + v;
  /** "five skewers and two teas", "all skewers", "one of each". */
  function trayWords(t, foods, F) {
    const have = foods.filter(f => t[f] > 0);
    if (!have.length) return 'nothing';
    if (have.length === 1) return 'all ' + F[have[0]].shorts;
    if (have.length > 2 && have.every(f => t[f] === 1)) return 'one ' + have.map(f => F[f].short).join(', one ').replace(/, one ([^,]*)$/, ' and one $1');
    const parts = have.map(f => `${num(t[f])} ${t[f] === 1 ? F[f].short : F[f].shorts}`);
    return parts.length === 2 ? parts.join(' and ') : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);

  function miss(o) {
    const { key, c, tray: t, best: bt, prices: p, foods, FOODS: F } = o, L = LINES[key];
    const left = o.cash - Econ.cost(t, p);
    const mu = (tt, f) => Econ.next(c, tt, f);
    const less = (tt, f) => Object.assign({}, tt, { [f]: tt[f] - 1 });
    if (c.kind === 'sets') {
      const spare = foods.find(f => (f === 'S' || f === 'B') && t[f] > Math.min(t.S, t.B));
      if (o.pip && t.S + t.B === 0) return 'Sol: One skewer on its own is worth nothing to us, so Pip never started.\nRafi: Pairs. A skewer and a tea.';
      if (spare) {
        const k = t[spare] - Math.min(t.S, t.B);
        return k === 1 ? `Sol: That spare ${F[spare].short} has no partner.\nRafi: A skewer and a tea, or it doesn't count.`
          : `Sol: Those ${num(k)} spare ${F[spare].shorts} have no partners.\nRafi: A skewer and a tea, or it doesn't count.`;
      }
      const junk = foods.find(f => f !== 'S' && f !== 'B' && t[f] > 0); // food that is no half of a pair
      if (junk) return `Sol: ${cap(F[junk].shorts)} are nothing to us.\nRafi: A skewer and a tea, or it doesn't count.`;
      if (left >= p.S + p.B) return `Rafi: You left ${money(left)}.\nSol: That's another pair.`;
      const have = Math.min(t.S, t.B), bp = Math.min(bt.S, bt.B);
      return `Rafi: ${cap(num(have))} pair${have === 1 ? '' : 's'}.\nSol: We could have had ${num(bp)}.`;
    }
    const best = trayWords(bt, foods, F), pref = (L.pref || "I'd have gone {best}.").replace('{best}', best);
    if (c.kind === 'linear') {
      const r = foods.map(f => ({ f, u: c[f] || 0, pr: p[f] })).sort((a, b) => b.u / b.pr - a.u / a.pr);
      return `${cap(pref)} I get ${r[0].u} utils for ${money(r[0].pr)} from a ${F[r[0].f].short} and only ${r[1].u} for ${money(r[1].pr)} from a ${F[r[1].f].short}.`;
    }
    // a wasted item: something on the tray that added nothing (a line naming a food only for that food)
    const wasted = foods.filter(f => t[f] > 0 && mu(less(t, f), f) === 0);
    if (L.zero && wasted.some(f => zeroOk(key, f))) return `${L.zero} ${cap(pref)}`;
    const over = foods.filter(f => t[f] > bt[f]), under = foods.filter(f => t[f] < bt[f]);
    if (!over.length) { // only under-spent
      if (under.length > 1) return `${cap(pref)} You left ${money(left)} on the counter: ${o.bestJ - o.j} utils I never got.`;
      const f = under[0], k = bt[f] - t[f];
      return `You left ${money(left)} on the counter. ${cap(num(k))} more ${k === 1 ? F[f].short : F[f].shorts} would have been ${o.bestJ - o.j} more utils.`;
    }
    const lo = over.map(f => ({ f, u: mu(less(t, f), f) })).sort((a, b) => a.u / p[a.f] - b.u / p[b.f])[0];
    if (!under.length) return `${cap(pref)} That ${t[lo.f] > 1 ? 'last ' : ''}${F[lo.f].short} was only ${lo.u} utils for ${money(p[lo.f])}. I'd rather keep the money.`;
    const hi = under.map(f => ({ f, u: mu(t, f) })).sort((a, b) => b.u / p[b.f] - a.u / p[a.f])[0];
    if (lo.u / p[lo.f] < hi.u / p[hi.f])
      return `${cap(pref)} My ${t[lo.f] > 1 ? 'last ' : ''}${F[lo.f].short} gave me ${lo.u} utils for ${money(p[lo.f])}. A ${F[hi.f].short} is ${hi.u} for ${money(p[hi.f])}.`;
    return `${cap(pref)} That's ${o.bestJ} utils. This is ${o.j}.`;
  }
  /** May this customer's zero line be said about food f? */
  function zeroOk(key, f) { const L = LINES[key]; return !!L.zero && (!L.zeroFood || L.zeroFood === f); }
  /** May this customer's meh line be said on adding food f to tray t (before the add)? */
  function mehOk(key, f, t) {
    const L = LINES[key];
    if (L.mehNot && L.mehNot.includes(f)) return false;
    if (L.mehOnly && (L.mehOnly.f !== f || (t[f] || 0) !== L.mehOnly.had)) return false;
    return true;
  }
  return { miss, trayWords, num, zeroOk, mehOk };
})();

// What each shop item does, on its card in the shop.
window.SHOP_TEXT = {
  taro: 'Purple tea. Same utils.',
  matcha: 'Green tea. Same utils.',
  mango: 'Orange tea. Same utils.',
  glazed: 'Shiny honey skewers. Same utils.',
  chili: 'Red-flecked skewers. Same utils.',
  popping: 'Pearls that pop. Same utils.',
  tealLanterns: 'The stall glows teal.',
  redAwning: 'A red striped awning.',
  cat: 'Sits on the counter. Judges.',
  cream: 'Tea is worth more to most customers. Their maps tilt toward tea.',
};

// Lines that say something about the tray without filling it in: the game says one only when the
// tray served passes its test (evidence/lines-check.js checks each against every tray it can meet).
window.CLAIMS = [
  { has: 'Not a pearl in sight', ok: t => !t.B },
  { has: 'One tea, the rest fuel', ok: t => t.B === 1 && (t.S + (t.D || 0) + (t.M || 0)) > 0 },
  { has: 'One bite of each', ok: t => ['S', 'B', 'D', 'M'].every(f => (t[f] || 0) <= 1) },
  { has: 'Every skewer has its tea', ok: t => t.S === t.B && t.S > 0 },
  { has: 'A tea for every skewer', ok: t => t.S === t.B && t.S > 0 },
];
