import test from "node:test";
import assert from "node:assert/strict";
import { apply, bankMonth, billLines, billsDue, cardLimit, choicesNow, comingUp, loanOffer, onlyMinimum, invested, price, worth, canSpendOn, fits, goalCost, goalMissing, loadSave, monthMoney, newGame, RULES, skillReport, skillStatus, total, type Command, type GameEvent, type GameState } from "../src/index.ts";
import { aMonth, checkContent, coming, content as c, firstPay, grownups, survey } from "../../content/src/index.ts";
import { answersAsText, questionsFor } from "../../game/js/survey.js";

const run = (s: GameState, ...cmds: Command[]) => { for (const x of cmds) { const r = apply(s, x, c); assert.ok(r.ok, !r.ok ? `${x.type}: ${r.error}` : ""); s = r.state; } return s; };
const work = (s: GameState, pick = 0) => { while (s.shiftsLeft) { s = run(s, { type: "finishShift" }); if (s.event) s = run(s, { type: "answerEvent", choice: c.events[s.event]!.choices[pick]!.id }); } return s; };
const refused = (s: GameState, x: Command) => { const r = apply(s, x, c); assert.equal(r.ok, false); assert.deepEqual(r.state, s); };

test("content has no mistakes", () => assert.deepEqual(checkContent(c), []));

test("speech bubbles hold one short idea: 15 words at most, for every goal", () => {
  const jars = [{ bills: 0, goal: 0, safety: 0 }, { bills: 850, goal: 600, safety: 0 }, { bills: 0, goal: 600, safety: 0 }].map((j) => ({ jars: j, due: 850, cost: 560 }));
  for (const g of Object.values(c.goals)) {
    const goal = g.name.toLowerCase(), pay = firstPay(goal), month = aMonth(goal);
    const said = [pay.start, ...jars.flatMap((s) => [pay.about.bills(s), pay.about.goal(s), pay.about.safety()]), month.work, month.bills("$1,240"), month.left("$390"), month.end];
    for (const line of said) assert.ok(line.split(" ").length <= 15, line);
  }
});

test("playtest questions: short, can be answered honestly, and the right answer moves around", () => {
  const all = survey.questions, ids = all.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(all.filter((q) => !q.choices).length >= 2, "some questions are typed");
  for (const q of all) {
    assert.ok(q.ask.split(" ").length <= 25, q.ask);
    if (!q.choices) { assert.equal(q.right, undefined); continue; }
    assert.ok(q.choices.length >= 3 && new Set(q.choices.map((x) => x.id)).size === q.choices.length, q.id);
    if (q.right) { assert.ok(q.choices.some((x) => x.id === q.right), q.id); assert.equal(q.choices.at(-1)!.id, "unsure", "a guess is never forced"); }
  }
  // Always tapping the same place must not look like learning.
  const spots = all.filter((q) => q.right).map((q) => q.choices!.findIndex((x) => x.id === q.right));
  assert.equal(new Set(spots).size, spots.length);
});

test("playtest questions: nobody is asked about something that has not opened yet", () => {
  const asked = (month: number) => questionsFor(month).map((q) => q.id);
  assert.ok(!asked(RULES.opens.loan - 1).includes("borrow") && asked(RULES.opens.loan).includes("borrow"));
  assert.ok(!asked(RULES.opens.taxes - 1).includes("tax") && asked(RULES.opens.taxes).includes("tax"));
});

test("playtest questions: the copied answers say what was picked, typed and left out", () => {
  const text = answersAsText([{ month: 1, answers: { again: "month", first: "bills", safety: " For  when\nthings break " } }, { month: 2, answers: { first: "room" } }]);
  const [one, two] = text.split("Player 2");
  for (const part of ["Player 1, in month 1", "Play another month", "Put money in the bills jar (right)", "\"For when things break\"", "No answer"]) assert.ok(one!.includes(part), part);
  assert.ok(two!.includes("Buy something for my room (not right)"));
});

test("event cards: every answer lands in every place about equally often, and none goes missing", () => {
  for (const [id, card] of Object.entries(c.events)) {
    const n = card.choices.length, games = 600, seen = card.choices.map(() => Array(n).fill(0) as number[]);
    for (let seed = 1; seed <= games; seed++) {
      const list = choicesNow({ ...newGame(seed * 7919, "gaming", c), event: id }, c);
      assert.deepEqual(new Set(list), new Set(card.choices));
      list.forEach((x, at) => seen[card.choices.indexOf(x)]![at]++);
    }
    for (const row of seen) for (const k of row) assert.ok(Math.abs(k / games - 1 / n) < 0.1, `${id}: ${seen.join(" | ")}`);
  }
});

test("event cards: the order stays put after a reload, and looking at it changes nothing", () => {
  const s: GameState = { ...newGame(11, "gaming", c), event: "loans" }, before = structuredClone(s), order = choicesNow(s, c);
  assert.deepEqual(choicesNow(s, c), order);
  assert.deepEqual(s, before);
  assert.deepEqual(choicesNow(loadSave(JSON.parse(JSON.stringify(s)), c)!, c), order);
  assert.deepEqual(choicesNow({ ...s, event: null }, c), []);
});

test("event cards: where a button sits never hints at how a risky choice turns out", () => {
  // The fridge can break later by chance. Its luck must be the same whether the choice is on top or not.
  const luck = { top: [0, 0], other: [0, 0] };
  const risky = Object.entries(c.events).flatMap(([id, e]) => e.choices.filter((x) => x.effect?.later && x.effect.later.chance < 1).map((x) => ({ id, x })))[0]!;
  for (let seed = 1; seed <= 3000; seed++) {
    let s: GameState = { ...newGame(seed * 7919, "gaming", c), event: risky.id, cash: 5000, shiftsLeft: 0 };
    const place = choicesNow(s, c)[0] === risky.x ? luck.top : luck.other;
    s = run(s, { type: "answerEvent", choice: risky.x.id });
    for (let m = 0; m < risky.x.effect!.later!.inMonths; m++) s = run(s, { type: "endMonth" });
    place[0]++; if (s.report!.news.includes(risky.x.effect!.later!.text)) place[1]++;
  }
  const rate = ([n, hit]: number[]) => hit! / n!;
  assert.ok(luck.top[1]! > 0 && luck.other[1]! > 0, JSON.stringify(luck));
  assert.ok(Math.abs(rate(luck.top) - rate(luck.other)) < 0.08, JSON.stringify(luck));
});

test("same save and same commands give the same result", () => {
  const go = () => run(work(newGame(7, "gaming", c)), { type: "endMonth" });
  assert.deepEqual(go(), go());
});

test("apply never changes the state it was given", () => {
  const s = newGame(1, "gaming", c), copy = structuredClone(s);
  apply(s, { type: "finishShift" }, c); apply(s, { type: "endMonth" }, c);
  assert.deepEqual(s, copy);
  const t = run(s, { type: "setJar", jar: "goal", amount: 50 }), before = structuredClone(t);
  run(t, { type: "setJar", jar: "goal", amount: 90 }); run(t, { type: "setJar", jar: "goal", amount: 0 }); run(t, { type: "endMonth" });
  assert.deepEqual(t, before);
});

test("moving money between jars never creates money", () => {
  let s = newGame(1, "gaming", c);
  s = run(s, { type: "setJar", jar: "goal", amount: 150 }, { type: "setJar", jar: "safety", amount: 50 }, { type: "setJar", jar: "goal", amount: 0 });
  assert.equal(total(s), 300); assert.equal(s.cash, 250);
  refused(s, { type: "setJar", jar: "bills", amount: 999 });
  refused(s, { type: "setJar", jar: "bills", amount: -10 });
  refused(s, { type: "setJar", jar: "bills", amount: 0.5 });
});

test("bills use the bills jar, then spending money, then safety, then goal", () => {
  const s = { ...newGame(1, "gaming", c), cash: 100, jars: { bills: 500, goal: 400, safety: 200 } };
  const e = run(s, { type: "endMonth" });
  assert.deepEqual([e.cash, e.jars.bills, e.jars.safety, e.jars.goal, e.owed], [0, 0, 0, 350, 0]);
});

test("a short month becomes a payment plan, not a loss of home or items", () => {
  const s = run(newGame(1, "gaming", c), { type: "endMonth" });
  assert.equal(s.report!.short, 550); assert.equal(s.owed, 550);
  assert.equal(billsDue(s, c), 850 + 190); assert.equal(s.placed.length, 2);
});

test("goal items can use the goal jar, other items cannot", () => {
  const s = { ...newGame(1, "gaming", c), cash: 0, jars: { bills: 0, goal: 380, safety: 0 } };
  refused(s, { type: "buyItem", item: "sofa" });
  assert.equal(run(s, { type: "buyItem", item: "desk" }).jars.goal, 0);
});

test("buying and selling back never makes money", () => {
  for (const i of Object.keys(c.items)) { if (c.items[i]!.sold === false) continue;
    const s = { ...newGame(1, "gaming", c), cash: 1000 }; assert.ok(total(run(s, { type: "buyItem", item: i }, { type: "sellItem", item: i })) < 1000); }
});

test("a free trial can be canceled before it costs anything", () => {
  const s = { ...newGame(1, "gaming", c), event: "trial" }, on = run(s, { type: "answerEvent", choice: "yes" });
  assert.equal(billsDue(on, c), 850);
  assert.equal(billsDue(run(on, { type: "endMonth" }), c) - 190, 890);
  const off = run(on, { type: "cancelCharge", id: "stream" }); assert.equal(off.charges.length, 0); assert.equal(skillStatus(off, "value").good, 1);
});

test("pay later is charged exactly four times", () => {
  let s = run({ ...newGame(1, "gaming", c), event: "later", cash: 9000 }, { type: "answerEvent", choice: "take" }), n = 0;
  for (let i = 0; i < 8; i++) { if (billsDue(s, c) > 850) n++; s = run(s, { type: "endMonth" }); }
  assert.equal(n, 4);
});

test("a skill needs three good results, two situations and two months", () => {
  const s = newGame(1, "gaming", c), e = (situation: string, month: number) => ({ skill: "value" as const, situation, month, good: true });
  s.evidence = [e("a", 1), e("a", 2), e("a", 3)]; assert.equal(skillStatus(s, "value").learned, false);
  s.evidence = [e("a", 1), e("b", 1), e("c", 1)]; assert.equal(skillStatus(s, "value").learned, false);
  s.evidence = [e("a", 1), e("b", 1), e("a", 2)]; assert.equal(skillStatus(s, "value").learned, true);
});

test("the fridge always breaks in month 3", () => {
  for (let seed = 0; seed < 50; seed++) { let s = newGame(seed, "gaming", c); for (let m = 0; m < 2; m++) s = run(work(s), { type: "endMonth" }); while (!s.event) s = run(s, { type: "finishShift" }); assert.equal(s.event, "fridge"); }
});

test("taxes: gross minus tax is net, and tax time settles the difference", () => {
  let s: GameState = { ...newGame(2, "gaming", c), month: 4 };
  const r = apply(s, { type: "finishShift" }, c); assert.ok(r.ok);
  const stub = r.events.find((e) => e.type === "payStub"); assert.ok(stub && stub.type === "payStub");
  assert.equal(stub.gross - stub.tax, stub.net); assert.equal(r.state.cash - s.cash, stub.net);
  s = { ...newGame(2, "gaming", c), month: 6, cash: 2000, tax: { gross: 4000, withheld: 600, other: 0 } };
  assert.equal(run(s, { type: "endMonth" }).cash, 2000 - 850 + 120);
  s.tax.other = 2000; assert.equal(run(s, { type: "endMonth" }).cash, 2000 - 850 - 120);
});

test("banks: interest is paid on savings, and a fee can cost more than it earns", () => {
  const s: GameState = { ...newGame(1, "gaming", c), month: 2, cash: 850, jars: { bills: 0, goal: 200, safety: 100 } };
  refused({ ...s, month: 1 }, { type: "openAccount", bank: "harbor" });
  assert.deepEqual(bankMonth(s, c, "harbor"), { interest: 3, fee: 0 }); assert.deepEqual(bankMonth(s, c, "flash"), { interest: 6, fee: 10 });
  assert.equal(total(run(s, { type: "openAccount", bank: "harbor" }, { type: "endMonth" })), 303);
  assert.equal(total(run(s, { type: "openAccount", bank: "flash" }, { type: "endMonth" })), 296);
});

test("bonds pay a set amount and give the money back", () => {
  let s: GameState = run({ ...newGame(1, "gaming", c), month: 7, cash: 9000 }, { type: "buyBond" }); const start = total(s);
  for (let i = 0; i < 6; i++) s = run(s, { type: "endMonth" });
  assert.equal(total(s) - start, 118 - 850 * 6); assert.equal(s.bonds.length, 0);
});

test("buying and selling shares in the same month neither makes nor loses money", () => {
  const s: GameState = { ...newGame(1, "gaming", c), month: 7, cash: 900 }, b = run(s, { type: "buyShares", id: "fund", n: 5 });
  assert.equal(worth(b), worth(s)); assert.equal(invested(b), 5 * price(s, "fund"));
  assert.equal(run(b, { type: "sellShares", id: "fund", n: 5 }).cash, 900);
  refused(s, { type: "sellShares", id: "fund", n: 1 }); refused({ ...s, month: 6 }, { type: "buyShares", id: "pixel", n: 1 });
});

test("the fund is steadier than one company, and any of them can lose", () => {
  const change: Record<string, number[]> = { fund: [], pixel: [] };
  for (let seed = 0; seed < 1500; seed++) { let s: GameState = { ...newGame(seed * 31, "gaming", c), cash: 20000 }; for (let m = 0; m < 10; m++) s = run(s, { type: "endMonth" });
    for (const id of ["fund", "pixel"]) change[id]!.push(price(s, id) / price(newGame(1, "gaming", c), id) - 1); }
  const sd = (a: number[]) => { const m = a.reduce((x, y) => x + y) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };
  assert.ok(sd(change.fund!) < sd(change.pixel!) * 0.7); assert.ok(change.fund!.some((x) => x < 0)); assert.ok(change.fund!.reduce((a, b) => a + b) > 0);
});

test("insurance covers accidents, but only if bought first", () => {
  const s: GameState = { ...newGame(1, "gaming", c), month: 5, event: "bike" }, a = { type: "answerEvent", choice: "new" } as const;
  assert.equal(billsDue(run(s, a), c), 850 + 420); assert.equal(billsDue(run({ ...s, insured: true }, a), c), 850 + 30 + 100);
  refused(run(s, a), { type: "setInsurance", on: true });
});

test("jobs: good work pays more, but a poor shift still pays most of it", () => {
  const s: GameState = { ...newGame(1, "gaming", c), month: 2 }, pay = (job: "sort" | "checkout", score: number) => run(s, { type: "finishShift", job, score }).cash - s.cash;
  assert.deepEqual([pay("sort", 0), pay("sort", 100), pay("sort", 9999), pay("sort", NaN)], [270, 330, 330, 270]); assert.deepEqual([pay("checkout", 0), pay("checkout", 100)], [260, 340]);
  refused(newGame(1, "gaming", c), { type: "finishShift", job: "checkout", score: 100 });
});

test("fishing: three casts a month, and a full book gives one prize", () => {
  let s = newGame(4, "gaming", c), prizes = 0;
  for (let i = 0; i < 3; i++) s = run(s, { type: "fish", hooked: false });
  assert.deepEqual(s.bucket, {}); refused(s, { type: "fish", hooked: true }); refused(s, { type: "sellFish" });
  for (let i = 0; i < 600; i++) { const r = apply({ ...s, bait: 1 }, { type: "fish", hooked: true }, c); assert.ok(r.ok); s = r.state; prizes += r.events.filter((e) => e.type === "fishPrize").length; }
  assert.equal(prizes, 1); assert.ok(s.owned.includes("trophy")); assert.equal(s.fishBook.boot, undefined);
  const avg = Object.entries(s.fishBook).reduce((a, [k, n]) => a + c.fish[k]!.value * n, 0) / 600; assert.ok(avg > 13 && avg < 26, `average catch ${avg}`);
});

test("version 3 saves still open, with an empty garden", () => {
  const { beds, stock, market, marketDone, boost, regulars, friends, ...old } = newGame(3, "music", c);
  const s = loadSave({ ...old, v: 3, bank: "harbor" }, c)!; assert.equal(s.bank, "harbor"); assert.deepEqual(s.beds, [null, null]); assert.equal(s.friends.dez!.points, 0);
});

test("garden: seeds grow only when a month ends, and ripe crops wait", () => {
  let s = run(newGame(1, "gaming", c), { type: "plant", bed: 0, crop: "lettuce" });
  assert.equal(s.cash, 290); refused(s, { type: "harvest", bed: 0 }); refused(s, { type: "plant", bed: 0, crop: "tomato" }); refused(s, { type: "plant", bed: 5, crop: "tomato" });
  for (let i = 0; i < 3; i++) s = run(s, { type: "endMonth" });
  s = run(s, { type: "harvest", bed: 0 }); assert.deepEqual(s.stock.lettuce, { n: 8, cost: 10 }); assert.equal(s.beds[0], null);
  assert.equal(run(s, { type: "endMonth" }).stock.lettuce, undefined);
});

test("market: profit is sales minus seeds, booth and flyers, once a month", () => {
  const s: GameState = { ...newGame(5, "gaming", c), month: 3, stock: { lettuce: { n: 8, cost: 10 }, pumpkin: { n: 6, cost: 50 } } };
  refused(s, { type: "openStand", prices: { lettuce: 4 }, flyers: false });
  const e = run(s, { type: "openStand", prices: { lettuce: 4, pumpkin: 24 }, flyers: true }), m = e.market!;
  assert.equal(m.profit, m.revenue - m.seeds - 20); assert.equal(e.cash - s.cash, m.revenue - 20);
  assert.equal(m.revenue, m.visits.reduce((a, v) => a + v.n * (v.crop === "lettuce" ? 4 : 24), 0));
  assert.equal(m.seeds + Object.values(e.stock).reduce((a, k) => a + k.cost, 0), 60);
  refused(e, { type: "openStand", prices: { lettuce: 4, pumpkin: 24 }, flyers: false });
});

test("fair prices build regulars, high prices lose them", () => {
  const s: GameState = { ...newGame(5, "gaming", c), month: 3, regulars: 4, stock: { lettuce: { n: 99, cost: 10 } } };
  assert.equal(run(s, { type: "openStand", prices: { lettuce: 3 }, flyers: false }).regulars, 6);
  assert.equal(run(s, { type: "openStand", prices: { lettuce: 9 }, flyers: false }).regulars, 2);
});

test("market: a very high price sells nothing and a tiny price sells out for little", () => {
  const s: GameState = { ...newGame(5, "gaming", c), month: 3, stock: { tomato: { n: 9, cost: 20 } } };
  assert.equal(run(s, { type: "openStand", prices: { tomato: 99 }, flyers: false }).market!.revenue, 0);
  const cheap = run(s, { type: "openStand", prices: { tomato: 1 }, flyers: false }); assert.equal(cheap.stock.tomato, undefined); assert.ok(cheap.market!.profit < 0);
});

test("friends: one talk and one present a month count, and the thank-you comes once", () => {
  let s = newGame(1, "gaming", c), gifts = 0;
  for (let m = 0; m < 6; m++) {
    s = { ...s, stock: { berry: { n: 2, cost: 5 } } };
    for (const x of [{ type: "talk", who: "dez" }, { type: "talk", who: "dez" }, { type: "giveCrop", who: "dez", crop: "berry" }] as Command[]) { const r = apply(s, x, c); assert.ok(r.ok); s = r.state; gifts += r.events.filter((e) => e.type === "friendGift").length; }
    assert.equal(s.friends.dez!.points, (m + 1) * 4); refused(s, { type: "giveCrop", who: "dez", crop: "berry" }); s = run(s, { type: "endMonth" });
  }
  assert.equal(gifts, 1); assert.ok(s.owned.includes("hats"));
});

test("version 2 saves still open", () => {
  const { bank, insured, tax, monthTax, prices, shares, bonds, town, ...old } = newGame(3, "music", c);
  const s = loadSave({ ...old, v: 2, month: 6, cash: 77 }, c)!; assert.deepEqual([s.v, s.month, s.cash, s.goal, s.bank, s.bonds], [7, 6, 77, "music", null, []]); assert.equal(price(s, "fund"), 33);
});

test("old demo saves still open", () => {
  const s = loadSave({ v: 1, month: 4, cash: 320, left: 2, own: ["rug"], placed: [{ k: "bed", x: 0, z: 0, r: 0 }] }, c)!;
  assert.deepEqual([s.month, s.cash, s.owned, s.placed[0]!.item], [4, 320, ["rug"], "bed"]);
  assert.equal(loadSave("nonsense", c), null); assert.equal(loadSave({ v: 9 }, c), null);
});

/* ---------- Credit and trust ---------- */
const at = (month: number, more: Partial<GameState> = {}): GameState => ({ ...newGame(5, "gaming", c), month, cash: 3000, ...more });
/** Ends the month with every bill covered. */
const payAll = (s: GameState) => run(s, { type: "fillBills" }, { type: "endMonth" });

test("cart loan: the total cost is the price plus interest, and longer loans cost more", () => {
  const s = at(3), short = loanOffer(s, c, 4)!, long = loanOffer(s, c, 8)!;
  assert.ok(short.total > c.cart.price && long.total > short.total && long.pay < short.pay);
  let t = run(s, { type: "buyCart", months: 4 }), paid = 0;
  assert.equal(t.cash, s.cash); assert.equal(t.cart, true); assert.equal(worth(t), worth(s) - c.cart.price);
  while (t.loan) { assert.ok(billLines(t, c).some((b) => b.amount === short.pay)); paid += short.pay; t = payAll(t); }
  assert.equal(paid, short.total);
  refused(t, { type: "buyCart", months: 4 });
});

test("a cart can be bought with cash, and paying a loan off early saves interest", () => {
  const s = at(3), cash = run(s, { type: "buyCart" });
  assert.equal(s.cash - cash.cash, c.cart.price); assert.equal(cash.loan, null);
  let t = payAll(run(s, { type: "buyCart", months: 8 }));
  const offer = loanOffer(s, c, 8)!, before = t.cash;
  t = run(t, { type: "payLoan" });
  assert.equal(t.loan, null); assert.ok(before - t.cash + offer.pay < offer.total); assert.ok(before - t.cash + offer.pay >= c.cart.price);
});

test("the cart adds to delivery pay only", () => {
  const pay = (s: GameState, job: "delivery" | "sort") => run(s, { type: "finishShift", job, score: 50 }).cash - s.cash;
  assert.equal(pay(at(3, { cart: true }), "delivery") - pay(at(3), "delivery"), c.cart.bonus);
  assert.equal(pay(at(3, { cart: true }), "sort"), pay(at(3), "sort"));
});

test("trust rises with on-time bills, faster with a loan, and falls after a short month", () => {
  const s = at(3), plain = payAll(s), loan = payAll(run(s, { type: "buyCart", months: 4 }));
  assert.ok(plain.trust > s.trust && loan.trust > plain.trust);
  const short = run({ ...s, cash: 0 }, { type: "endMonth" });
  assert.ok(short.trust < s.trust); assert.equal(short.report!.trust, short.trust - s.trust);
  let t = { ...s, trust: 0 }; for (let i = 0; i < 12; i++) t = payAll({ ...t, cash: 3000 });
  assert.ok(loanOffer(t, c, 4), "a year of paid bills earns a loan again");
  t = { ...s, trust: 99 }; for (let i = 0; i < 3; i++) t = payAll({ ...t, cash: 3000 }); assert.equal(t.trust, 100);
});

test("more trust means a cheaper loan, too little means none, and nobody borrows during a payment plan", () => {
  const cost = (trust: number) => loanOffer(at(3, { trust }), c, 4)?.total ?? Infinity;
  assert.ok(cost(90) < cost(55) && cost(55) < cost(35) && cost(10) === Infinity);
  refused(at(3, { trust: 10 }), { type: "buyCart", months: 4 }); refused(at(3, { owed: 100 }), { type: "buyCart", months: 4 });
  refused(at(2), { type: "buyCart", months: 4 }); refused(at(3), { type: "buyCart", months: 5 as 4 });
});

test("credit card: paid in full it costs nothing extra", () => {
  const s = run(at(6), { type: "openCard" }), price = c.items.lamp!.price;
  let t = run(s, { type: "buyItem", item: "lamp", card: true });
  assert.equal(t.cash, s.cash); assert.equal(t.card!.balance, price); assert.equal(worth(t), worth(s) - price);
  t = payAll(t); assert.equal(t.card!.balance, price, "no interest before the first bill"); assert.equal(t.card!.due, price);
  const before = t.cash; t = run(t, { type: "payCard", amount: price }); assert.equal(before - t.cash, price);
  t = payAll(t); assert.deepEqual([t.card!.balance, t.card!.due], [0, 0]);
});

test("credit card: paying only the minimum costs interest, and the screen says how much", () => {
  let t = payAll(run(at(6), { type: "openCard" }, { type: "buyItem", item: "sofa", card: true }));
  const guess = onlyMinimum(t.card!.due); let paid = 0, months = 0;
  while (t.card!.balance) { paid += billLines(t, c).find((b) => b.label === "Card, smallest payment")!.amount; t = payAll({ ...t, cash: 3000 }); assert.ok(++months < 60); }
  assert.deepEqual({ months, interest: paid - c.items.sofa!.price }, guess); assert.ok(guess.interest > 0);
});

test("the card has a limit, buys furniture only, and needs trust", () => {
  refused(at(5), { type: "openCard" }); refused(at(6, { trust: 20 }), { type: "openCard" });
  refused(at(6), { type: "buyItem", item: "lamp", card: true });
  const s = run(at(7, { cash: 0 }), { type: "openCard" });
  assert.ok(cardLimit(s) < c.items.desk!.price); refused(s, { type: "buyItem", item: "desk", card: true });
  refused(s, { type: "buyShares", id: "fund", n: 1 }); refused(s, { type: "plant", bed: 0, crop: "lettuce" });
  refused({ ...s, owed: 50 }, { type: "buyItem", item: "lamp", card: true });
  refused(s, { type: "payCard", amount: 10 });
});

test("a missed loan payment joins the payment plan, and the cart is kept", () => {
  const t = run({ ...run(at(3), { type: "buyCart", months: 4 }), cash: 0 }, { type: "endMonth" });
  assert.equal(t.cart, true); assert.equal(t.loan!.left, 3); assert.ok(t.owed > 0 && t.owed <= RULES.maxOwed);
});

test("version 5 saves still open, with a fresh start on trust", () => {
  const { trust, cart, loan, card, ...old } = newGame(3, "gaming", c);
  const s = loadSave({ ...old, v: 5, month: 9 }, c)!;
  assert.deepEqual([s.v, s.month, s.trust, s.cart, s.loan, s.card], [7, 9, RULES.trust.start, false, null, null]);
});

const pots = (s: GameState) => ({ cash: s.cash, ...s.jars });
const lines = (s: GameState) => s.log.map((l) => [l.why, l.kind, l.moves]);

test("money log: each line says why, and which jar the money came from", () => {
  const s = run({ ...newGame(1, "gaming", c), cash: 400 }, { type: "setJar", jar: "goal", amount: 200 }, { type: "buyItem", item: "desk" }, { type: "plant", bed: 0, crop: "lettuce" });
  assert.deepEqual(lines(s), [
    ["Moved to Goal", "move", { cash: -200, goal: 200 }],
    ["Gaming desk", "home", { cash: -180, goal: -200 }],
    ["Lettuce seeds", "garden", { cash: -10 }],
  ]);
  assert.deepEqual(s.log.map((l) => [l.month, l.cash]), [[1, 200], [1, 20], [1, 10]]);
});

test("money log: dragging a jar slider leaves one line, and dragging it back leaves none", () => {
  const drag = (s: GameState, ...to: number[]) => run(s, ...to.map((amount) => ({ type: "setJar", jar: "safety", amount }) as Command));
  let s = drag(newGame(1, "gaming", c), 10, 50, 120, 90);
  assert.deepEqual(lines(s), [["Moved to Safety", "move", { cash: -90, safety: 90 }]]); assert.equal(s.log[0]!.cash, 210);
  s = drag(s, 0); assert.deepEqual(s.log, []);
  s = drag(run(drag(s, 100), { type: "plant", bed: 0, crop: "lettuce" }), 60);
  assert.deepEqual(s.log.map((l) => l.why), ["Moved to Safety", "Lettuce seeds", "Moved from Safety"]);
});

test("money log: the month's bills are listed one by one, and a short one says so", () => {
  const s = run({ ...newGame(1, "gaming", c), cash: 100, jars: { bills: 500, goal: 0, safety: 20 } }, { type: "endMonth" });
  assert.deepEqual(lines(s), [["Rent", "bills", { bills: -500 }], ["Groceries, part paid", "bills", { cash: -100, safety: -20 }]]);
  assert.equal(s.report!.short, 230); assert.equal(s.report!.safetyUsed, 20);
});

test("money log: borrowing is never shown as money in", () => {
  const t = run(at(3), { type: "buyCart", months: 4 }), l = t.log.at(-1)!;
  assert.deepEqual([l.kind, l.why, l.moves, l.owe], ["borrowed", c.cart.name, {}, c.cart.price]);
  assert.deepEqual(monthMoney(t, 3), { in: 0, out: 0, kinds: {} });
  const u = run({ ...t, cash: 3000 }, { type: "endMonth" });
  assert.equal(u.log.find((x) => x.kind === "credit")!.moves.cash, -t.loan!.pay);
});

test("money log: goal money left over comes back as a move, not as earning", () => {
  let s = { ...newGame(1, "gaming", c), cash: 0, jars: { bills: 0, goal: 700, safety: 0 } };
  s = run(s, { type: "buyItem", item: "desk" }, { type: "buyItem", item: "bean" }, { type: "buyItem", item: "rug" });
  assert.deepEqual(lines(s).at(-1), ["Goal money left over", "move", { cash: 140, goal: -140 }]);
  assert.equal(monthMoney(s, 1).in, 0); assert.deepEqual(monthMoney(s, 1).kinds, { home: 560 });
});

test("money log: a year of lines is kept, then only each month's totals", () => {
  let s = newGame(1, "gaming", c); const want: { month: number; in: number; out: number }[] = [];
  for (let m = 1; m <= 15; m++) { s = run({ ...work(s), cash: 2000 }, { type: "endMonth" }); const { in: i, out } = monthMoney(s, m); want.push({ month: m, in: i, out }); assert.ok(i > 0 && out > 0); }
  assert.equal(s.month, 16); assert.equal(Math.min(...s.log.map((l) => l.month)), 4);
  assert.deepEqual(s.past, want.slice(0, 3)); assert.ok(JSON.stringify(s.log).length < 60000);
});

test("version 6 saves still open, with an empty log", () => {
  const { log, past, ...old } = newGame(3, "gaming", c), s = loadSave({ ...old, v: 6, month: 9, cash: 41 }, c)!;
  assert.deepEqual([s.v, s.month, s.cash, s.log, s.past], [7, 9, 41, [], []]);
  assert.deepEqual(loadSave({ ...s, log: "broken", past: null }, c)!.log, []);
});

/** Presses random buttons, including nonsense ones. */
function randomPlay(seed: number, steps: number, check: (s: GameState, ev: GameEvent[], before: GameState) => void) {
  let x = seed * 9973 + 1; const r = (n: number) => { x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff; return (x >> 8) % n; };
  let s = newGame(seed, "gaming", c); const items = Object.keys(c.items), goals = Object.keys(c.goals), jars = ["bills", "goal", "safety"] as const;
  for (let i = 0; i < steps; i++) {
    const cmds: Command[] = [{ type: "finishShift" }, { type: "finishShift", job: (["delivery", "sort", "checkout"] as const)[r(3)]!, score: r(140) - 20 }, { type: "fish", hooked: r(3) > 0 }, { type: "sellFish" }, { type: "setJar", jar: jars[r(3)]!, amount: r(60) * 10 }, { type: "fillBills" }, { type: "buyItem", item: items[r(items.length)]! }, { type: "sellItem", item: items[r(items.length)]! },
      { type: "placeItem", item: s.owned[0] ?? "bed", x: r(12) - 1, z: r(10) - 1, r: r(4) }, { type: "pickUpItem", index: r(6) }, { type: "setGoal", goal: goals[r(4)]! }, { type: "cancelCharge", id: "stream" }, { type: "openAccount", bank: ["harbor", "flash"][r(2)]! }, { type: "setInsurance", on: r(2) === 0 }, { type: "buyShares", id: ["fund", ...Object.keys(c.companies)][r(6)]!, n: r(6) }, { type: "sellShares", id: ["fund", ...Object.keys(c.companies)][r(6)]!, n: r(6) }, { type: "buyCart", months: ([undefined, 4, 8] as const)[r(3)] }, { type: "payLoan" }, { type: "openCard" }, { type: "payCard", amount: r(60) * 10 }, { type: "buyItem", item: items[r(items.length)]!, card: true }, { type: "buyBond" }, { type: "buyBed" }, { type: "plant", bed: r(7), crop: Object.keys(c.crops)[r(4)]! }, { type: "harvest", bed: r(7) }, { type: "openStand", prices: Object.fromEntries(Object.keys(c.crops).map((k) => [k, r(30)])), flyers: r(2) === 0 }, { type: "talk", who: ["dez", "park", "theo", "x"][r(4)]! }, { type: "giveCrop", who: ["dez", "park", "theo"][r(3)]!, crop: Object.keys(c.crops)[r(4)]! }, { type: "endMonth" }];
    const cmd: Command = s.event ? { type: "answerEvent", choice: c.events[s.event]!.choices[r(c.events[s.event]!.choices.length)]!.id } : cmds[r(cmds.length)]!;
    const before = s, out = apply(s, cmd, c); if (out.ok) { s = out.state; check(s, out.events, before); }
  }
  return s;
}

test("coming up: the goal jar, what opens and what is growing, all in the next month", () => {
  const s = { ...newGame(1, "gaming", c), month: 2, jars: { bills: 0, goal: 30, safety: 0 }, beds: [{ crop: "berry", left: 1, hurt: false }, null] };
  assert.deepEqual(comingUp(s, c), [
    { kind: "goal", item: "bean", left: 60 },
    { kind: "opens", what: ["loan"], month: 3 },
    { kind: "crop", crop: "berry", month: 3 },
  ]);
  assert.deepEqual(comingUp({ ...s, month: 4 }, c)[1], { kind: "opens", what: ["insurance", "invest"], month: 5 });
});

test("coming up: a goal that can be bought now, then the next goal, then nothing to say", () => {
  const s = { ...newGame(1, "gaming", c), month: 9, jars: { bills: 0, goal: 90, safety: 0 } };
  assert.deepEqual(comingUp(s, c), [{ kind: "goal", item: "bean", left: 0 }]);
  const done = { ...s, owned: [...c.goals.gaming!.items], goalsDone: ["gaming"] };
  assert.deepEqual(comingUp(done, c), [{ kind: "nextGoal" }]);
  assert.deepEqual(comingUp({ ...done, goalsDone: Object.keys(c.goals) }, c), []);
});

test("coming up: bonds, the last loan payment and tax time are promises the month keeps", () => {
  const s: GameState = { ...newGame(1, "gaming", c), month: 6, cash: 3000, goalsDone: Object.keys(c.goals), owned: [...c.goals.gaming!.items], bonds: [1, 4], loan: { borrowed: 480, months: 4, left: 1, pay: 130 }, tax: { gross: 1000, withheld: 150, other: 0 } };
  // Month 7 opens single companies, so that comes first and the list stops at three.
  assert.deepEqual(comingUp(s, c), [{ kind: "opens", what: ["companies"], month: 7 }, { kind: "bond", back: 100, month: 6 }, { kind: "loan", month: 6 }]);
  const later = { ...s, month: 12 };
  assert.deepEqual(comingUp(later, c), [{ kind: "bond", back: 100, month: 12 }, { kind: "loan", month: 12 }, { kind: "taxTime", month: 12 }]);
  const next = run(later, { type: "endMonth" });
  assert.equal(next.loan, null); assert.equal(next.bonds.length, 1);
  assert.ok(next.report!.news.some((n) => n.startsWith("A town bond finished"))); assert.ok(next.report!.news.some((n) => n.startsWith("Tax time")));
});

test("coming up: everything that opens after the first report has words", () => {
  for (const [what, month] of Object.entries(RULES.opens)) if (month > 2) assert.ok(coming.opens[what as keyof typeof RULES.opens], what);
});

test("coming up: looking ahead changes nothing, and a promised crop is always ready on time", () => {
  for (let seed = 1; seed <= 50; seed++) {
    let s = run({ ...newGame(seed, "gaming", c), cash: 2000 }, { type: "plant", bed: 0, crop: "pumpkin" }, { type: "endMonth" });
    const before = structuredClone(s), crop = comingUp(s, c).find((x) => x.kind === "crop");
    assert.deepEqual(s, before); assert.ok(crop?.kind === "crop");
    s = run(s, { type: "endMonth" });
    assert.equal(s.month, crop.month); assert.equal(s.beds[0]!.left, 0);
  }
});

test("for grown-ups: what comes up lately decides the group, so one slip is not failing and an old success can fade", () => {
  const s = newGame(1, "gaming", c), e = (situation: string, month: number, good: boolean) => ({ skill: "value" as const, situation, month, good });
  const of = (...list: GameState["evidence"]) => skillReport({ ...s, evidence: list }).find((x) => x.skill === "value")!;
  assert.equal(of().group, "later");
  assert.equal(of(e("snacks", 1, false)).group, "practicing");
  assert.equal(of(e("snacks", 1, false), e("later", 2, false)).group, "talk");
  assert.equal(of(e("snacks", 1, false), e("later", 2, false), e("scam", 3, true), e("later", 9, true)).group, "practicing");
  const good = [e("snacks", 1, true), e("sale", 2, true), e("scam", 3, true)];
  assert.equal(of(...good).group, "learned");
  assert.equal(of(...good, e("later", 4, false)).group, "learned");
  assert.equal(of(...good, e("later", 4, false), e("scam", 5, false)).group, "talk");
});

test("for grown-ups: shows the latest misses, newest first and each once, and changes nothing", () => {
  const s = newGame(1, "gaming", c); s.evidence = [["a normal month", 1], ["a month with extra bills", 2], ["a month with extra bills", 3]].map(([situation, month]) => ({ skill: "budget", situation: situation as string, month: month as number, good: false }));
  const before = structuredClone(s), list = skillReport(s), budget = list.find((x) => x.skill === "budget")!;
  assert.deepEqual(budget.missed, [{ situation: "a month with extra bills", month: 3 }, { situation: "a normal month", month: 1 }]);
  assert.deepEqual([budget.good, budget.seen], [0, 3]);
  assert.deepEqual(s, before);
});

test("for grown-ups: everything that can go wrong in a game has words of its own", () => {
  const seen = new Set<string>();
  for (let seed = 0; seed < 150; seed++) for (const e of randomPlay(seed, 300, () => {}).evidence) if (!e.good) seen.add(`${e.skill}|${e.situation}`);
  for (const [id, card] of Object.entries(c.events)) if (card.skill && card.choices.some((x) => x.good === false)) seen.add(`${card.skill}|${id}`);
  assert.ok(seen.size > 20, `${seen.size}`);
  for (const k of seen) { const [skill, situation] = k.split("|"); assert.ok(grownups.missed(skill as "value", situation!), k); }
});

test("random play: money is never negative, never broken, and every change is accounted for", () => {
  for (let seed = 0; seed < 300; seed++) randomPlay(seed, 300, (s, ev, before) => {
    for (const n of [s.cash, ...Object.values(s.jars), s.owed, s.trust, s.loan?.left ?? 0, s.card?.balance ?? 0, s.card?.due ?? 0]) assert.ok(Number.isInteger(n) && n >= 0, `bad amount ${n}`);
    assert.equal(total(s) - total(before), ev.reduce((a, e) => a + (e.type === "money" ? e.amount : 0), 0));
    assert.ok(s.trust <= 100 && (!s.card || (s.card.due <= s.card.balance && s.card.balance < 600)));
    s.placed.forEach((p, i) => assert.ok(fits({ ...s, placed: s.placed.filter((_, j) => j !== i) }, c, p)));
  });
});

test("random play: the money log explains every dollar, jar by jar", () => {
  const add = (all: Partial<Record<string, number>>[]) => { const t: Record<string, number> = { cash: 0, bills: 0, goal: 0, safety: 0 }; for (const m of all) for (const [k, n] of Object.entries(m)) t[k]! += n!; return t; };
  const gap = (a: GameState, b: GameState) => { const x: Record<string, number> = pots(a), y: Record<string, number> = pots(b); return Object.fromEntries(Object.keys(x).map((k) => [k, y[k]! - x[k]!])); };
  let months = 0;
  for (let seed = 0; seed < 150; seed++) { let start = newGame(seed, "gaming", c); randomPlay(seed, 300, (s, ev, before) => {
    assert.deepEqual(add(ev.map((e) => (e.type === "money" || e.type === "moved" ? e.moves : {}))), gap(before, s));
    for (const e of ev) if (e.type === "money") assert.equal(e.amount, Object.values(e.moves).reduce((a, n) => a + n!, 0));
    const mine = s.log.filter((l) => l.month === before.month);
    assert.deepEqual(add(mine.map((l) => l.moves)), gap(start, s), `seed ${seed}, month ${before.month}`);
    for (const l of mine) assert.ok(l.why && l.why.length < 60 && l.cash >= 0 && (l.kind === "borrowed" ? l.owe! > 0 && !Object.keys(l.moves).length : Object.values(l.moves).some((n) => n)), JSON.stringify(l));
    const sum = monthMoney(s, before.month); assert.equal(sum.in - sum.out, total(s) - total(start)); assert.equal(Object.values(sum.kinds).reduce((a, n) => a + n!, 0), sum.out);
    if (s.month !== before.month) { start = s; months++; }
  }); }
  assert.ok(months > 500);
});

test("nobody can get stuck: after any random play, working and saving reaches the next goal", () => {
  for (let seed = 0; seed < 200; seed++) {
    let s = randomPlay(seed, 200, () => {});
    if (s.event) s = run(s, { type: "answerEvent", choice: c.events[s.event]!.choices[0]!.id });
    const next = Object.keys(c.goals).find((g) => !s.goalsDone.includes(g)); if (!next) continue;
    s = run(s, { type: "setGoal", goal: next });
    let months = 0;
    while (goalMissing(s, c).length && months++ < 24) {
      for (const x of s.charges.filter((q) => q.canCancel)) s = run(s, { type: "cancelCharge", id: x.id });
      s = run(work(s), { type: "fillBills" });
      for (const i of goalMissing(s, c)) if (canSpendOn(s, c, i) >= c.items[i]!.price) s = run(s, { type: "buyItem", item: i });
      s = run(s, { type: "endMonth" });
    }
    assert.equal(goalCost(s, c), 0, `seed ${seed} stuck, owed ${s.owed}`); assert.ok(s.owed <= RULES.maxOwed);
  }
});
