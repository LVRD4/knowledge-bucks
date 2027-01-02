import type { Charge, Choice, Coming, Command, Content, Effect, Evidence, GameEvent, GameState, JarId, JobId, LogLine, Market, MoneyKind, BillLine, Opening, Placed, Pot, Result, SkillId, SkillReport } from "./types.ts";
export type * from "./types.ts";

export const RULES = {
  startCash: 300,
  shifts: 4,
  pay: [290, 310, 330],
  /** Delivery pays by luck of the day. The other jobs pay a base, plus up to `bonus` for doing well (score 0 to 100). */
  jobs: { delivery: { opens: 1, base: 0, bonus: 0 }, sort: { opens: 1, base: 270, bonus: 60 }, checkout: { opens: 2, base: 260, bonus: 80 } },
  bait: 3,
  /** The most a player can owe. Anything above this is forgiven, so nobody can get stuck. */
  maxOwed: 600,
  maxRepay: 200,
  room: { w: 10, d: 8 },
  timesToLearn: 3,
  /** A grown-up sees how the last `recent` times went. This many misses among them is worth talking about. */
  recent: 3, talkAfter: 2,
  /** The month each part of money life opens. */
  opens: { bank: 2, stand: 2, loan: 3, card: 6, taxes: 4, insurance: 5, invest: 5, companies: 7 },
  /** Percent taken from each paycheck, and percent really owed at tax time. */
  withhold: 15, taxRate: 12, taxEvery: 6,
  garden: { beds: 2, most: 6, bedCost: 60 },
  stand: { booth: 10, flyers: 10, flyerCustomers: 5, customers: 12, mostRegulars: 10 },
  /** Friendship points needed for a thank-you gift. */
  friendAt: 6,
  insurance: { cost: 30, youPay: 100 },
  /** Points added at the end of a month. `credit` comes on top of `onTime` when a loan or card was paid. */
  trust: { start: 50, onTime: 3, credit: 5, short: -10, nearLimit: -4 },
  loan: {
    terms: [4, 8],
    /** Percent of the borrowed money charged for each month, by trust. Below the last line there is no loan. */
    rates: [{ trust: 70, rate: 1 }, { trust: 50, rate: 2 }, { trust: 30, rate: 3 }],
  },
  card: { trust: 50, limit: 300, highTrust: 70, highLimit: 500, rate: 2, least: 20, leastPart: 10 },
  bond: { price: 100, pays: 3, months: 6, most: 5 },
} as const;
export const SKILLS: SkillId[] = ["needs", "saving", "budget", "surprise", "value", "bank", "credit", "business", "tax", "risk", "invest"];

const JARS: JarId[] = ["bills", "goal", "safety"];
const POTS: Pot[] = ["cash", ...JARS];
const MOVED: Record<JarId, [string, string]> = { bills: ["Moved to Bills", "Moved from Bills"], goal: ["Moved to Goal", "Moved from Goal"], safety: ["Moved to Safety", "Moved from Safety"] };
/** Months whose lines stay in the log, besides the current one. Older months keep only their totals. */
const LOG_MONTHS = 12;
const PAY: Record<JobId, string> = { delivery: "Pay, delivery", sort: "Pay, sorting", checkout: "Pay, checkout" };
const tens = (n: number) => Math.ceil(n / 10) * 10;

/** Seeded random numbers. The seed lives in the save, so any month can be replayed exactly. */
function roll(s: { rng: number }): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function newGame(seed: number, goal: string, c: Content): GameState {
  return {
    v: 7, rng: seed | 0, month: 1, cash: RULES.startCash, jars: { bills: 0, goal: 0, safety: 0 },
    shiftsLeft: RULES.shifts, owed: 0, extras: [], charges: [], later: [], event: null, seen: [],
    goal, goalsDone: [], goalClean: true, owned: [],
    placed: [{ item: "bed", x: 0, z: 0, r: 0 }, { item: "plant", x: 9, z: 0, r: 0 }],
    earned: 0, spent: 0, goalJarStart: 0, surprise: null, evidence: [], report: null,
    bank: null, trust: RULES.trust.start, cart: false, loan: null, card: null, insured: false, tax: { gross: 0, withheld: 0, other: 0 }, monthTax: 0,
    prices: Object.fromEntries(Object.entries(c.companies).map(([id, x]) => [id, [x.start * 100]])), shares: {}, bonds: [], town: [],
    beds: Array.from({ length: RULES.garden.beds }, () => null), stock: {}, market: null, marketDone: false, boost: 0, regulars: 0, bait: RULES.bait, bucket: {}, fishBook: {}, fishPrize: false, log: [], past: [],
    friends: Object.fromEntries(Object.keys(c.friends).map((id) => [id, { points: 0, talked: false, given: false, thanked: false }])),
  };
}

/* ---------- Questions the screens can ask ---------- */

export const total = (s: GameState) => s.cash + s.jars.bills + s.jars.goal + s.jars.safety;
const repayment = (s: GameState) => Math.min(RULES.maxRepay, s.owed, tens(s.owed / 3));

export function billLines(s: GameState, c: Content): BillLine[] {
  const lines: BillLine[] = [...c.bills, ...s.extras.map((x): BillLine => ({ ...x, kind: "surprise" }))];
  for (const x of s.charges) if (x.startsIn <= 0) lines.push({ label: x.label, amount: x.amount });
  if (s.insured) lines.push({ label: "Insurance", amount: RULES.insurance.cost });
  if (s.loan) lines.push({ label: "Cart loan", amount: s.loan.pay, kind: "credit" });
  if (s.card?.due) lines.push({ label: "Card, smallest payment", amount: leastPayment(s.card.due), kind: "credit" });
  if (s.owed > 0) lines.push({ label: "Payment plan", amount: repayment(s) });
  return lines;
}
export const billsDue = (s: GameState, c: Content) => billLines(s, c).reduce((a, b) => a + b.amount, 0);

/** Today's price in whole dollars. The fund holds an equal piece of every company. */
export function price(s: GameState, id: string, back = 0): number {
  const at = (h: number[]) => h[Math.max(0, h.length - 1 - back)]!;
  if (id !== "fund") return Math.round(at(s.prices[id]!) / 100);
  const all = Object.values(s.prices);
  return Math.round(all.reduce((a, h) => a + at(h), 0) / all.length / 100);
}
export const invested = (s: GameState) => s.bonds.length * RULES.bond.price + Object.entries(s.shares).reduce((a, [id, h]) => a + h.n * price(s, id), 0);
/** What it costs to end the loan today. The interest for the months that are left is not charged. */
export const loanPayoff = (s: GameState) => s.loan ? Math.ceil(s.loan.borrowed * s.loan.left / s.loan.months) : 0;
export const worth = (s: GameState) => total(s) + invested(s) - s.owed - loanPayoff(s) - (s.card?.balance ?? 0);

/** What a lender offers for the cart, or null if trust is too low. */
export function loanOffer(s: GameState, c: Content, months: number): { rate: number; pay: number; total: number } | null {
  const line = RULES.loan.rates.find((r) => s.trust >= r.trust);
  if (!line) return null;
  const pay = Math.ceil(c.cart.price * (100 + line.rate * months) / 100 / months);
  return { rate: line.rate, pay, total: pay * months };
}
export const cardLimit = (s: GameState) => s.trust >= RULES.card.highTrust ? RULES.card.highLimit : RULES.card.limit;
export const cardRoom = (s: GameState) => s.card && !s.owed ? Math.max(0, cardLimit(s) - s.card.balance) : 0;
export const leastPayment = (due: number) => Math.min(due, Math.max(RULES.card.least, tens(due * RULES.card.leastPart / 100)));
const cardInterest = (due: number) => Math.ceil(due * RULES.card.rate / 100);
/** How long a card bill lasts, and what it costs, if only the smallest payment is ever made. */
export function onlyMinimum(due: number): { months: number; interest: number } {
  let months = 0, interest = 0;
  while (due > 0) { due -= leastPayment(due); const more = cardInterest(due); due += more; interest += more; months++; }
  return { months, interest };
}
export const isOpen = (s: GameState, what: keyof typeof RULES.opens) => s.month >= RULES.opens[what];
/** What a bank would pay and charge this month for the savings the player has now. */
export function bankMonth(s: GameState, c: Content, id: string): { interest: number; fee: number } {
  const b = c.banks[id]!, saved = s.jars.goal + s.jars.safety;
  return { interest: Math.round(saved * b.rate / 100), fee: saved >= b.freeAt ? 0 : b.fee };
}

export const has = (s: GameState, item: string) => s.owned.includes(item) || s.placed.some((p) => p.item === item);
export const goalMissing = (s: GameState, c: Content) => (c.goals[s.goal]?.items ?? []).filter((i) => !has(s, i));
export const goalCost = (s: GameState, c: Content) => goalMissing(s, c).reduce((a, i) => a + c.items[i]!.price, 0);
export const canSpendOn = (s: GameState, c: Content, item: string) => s.cash + (goalMissing(s, c).includes(item) ? s.jars.goal : 0);
export const sellPrice = (c: Content, item: string) => Math.floor(c.items[item]!.price / 20) * 10;

export function skillStatus(s: GameState, skill: SkillId): { good: number; seen: number; learned: boolean } {
  const all = s.evidence.filter((e) => e.skill === skill), good = all.filter((e) => e.good);
  const learned = good.length >= RULES.timesToLearn && new Set(good.map((e) => e.situation)).size >= 2 && new Set(good.map((e) => e.month)).size >= 2;
  return { good: good.length, seen: all.length, learned };
}

/** Every skill for the grown-ups' page. It only reads the save. Recent times count most, so an old success cannot hide a new problem. */
export function skillReport(s: GameState): SkillReport[] {
  return SKILLS.map((skill) => {
    const { good, seen, learned } = skillStatus(s, skill), bad = s.evidence.filter((e) => e.skill === skill).slice(-RULES.recent).filter((e) => !e.good).reverse();
    const missed = bad.filter((e, i) => bad.findIndex((x) => x.situation === e.situation) === i).map(({ situation, month }) => ({ situation, month }));
    return { skill, group: !seen ? "later" : bad.length >= RULES.talkAfter ? "talk" : learned ? "learned" : "practicing", good, seen, missed };
  });
}

export function size(p: Placed, c: Content): [number, number] {
  const i = c.items[p.item]!;
  return p.r % 2 ? [i.d, i.w] : [i.w, i.d];
}
export function fits(s: GameState, c: Content, p: Placed): boolean {
  if (![p.x, p.z, p.r].every(Number.isInteger)) return false;
  const [w, d] = size(p, c), flat = !!c.items[p.item]!.flat;
  if (p.x < 0 || p.z < 0 || p.x + w > RULES.room.w || p.z + d > RULES.room.d) return false;
  if (!flat && p.x < 6 && p.x + w > 4 && p.z + d > 7) return false; // keep the doorway clear
  return s.placed.every((q) => {
    if (!!c.items[q.item]!.flat !== flat) return true;
    const [a, b] = size(q, c);
    return p.x >= q.x + a || q.x >= p.x + w || p.z >= q.z + b || q.z >= p.z + d;
  });
}

/** What a line added to the player's money. Moving it between jars and borrowing both come to 0. */
export const lineAmount = (l: { moves: LogLine["moves"] }) => Object.values(l.moves).reduce((a, n) => a + n, 0);

/** Money in and out during one month, and what the money out was for. Works for the months still in the log. */
export function monthMoney(s: GameState, month: number): { in: number; out: number; kinds: Partial<Record<MoneyKind, number>> } {
  const sum = { in: 0, out: 0, kinds: {} as Partial<Record<MoneyKind, number>> };
  for (const l of s.log) {
    if (l.month !== month) continue;
    const n = lineAmount(l);
    if (n > 0) sum.in += n;
    if (n < 0) { sum.out -= n; sum.kinds[l.kind] = (sum.kinds[l.kind] ?? 0) - n; }
  }
  return sum;
}

/** The most a month report says about what is ahead. */
const MOST_COMING = 3;
/** What is ahead, most useful first. Only what is certain: never prices, accidents or other luck, so it can't mislead or give a hint. */
export function comingUp(s: GameState, c: Content): Coming[] {
  const list: Coming[] = [], next = s.month + 1;
  const missing = goalMissing(s, c).sort((a, b) => c.items[a]!.price - c.items[b]!.price)[0];
  if (missing) list.push({ kind: "goal", item: missing, left: Math.max(0, c.items[missing]!.price - s.jars.goal) });
  else if (Object.keys(c.goals).some((id) => !s.goalsDone.includes(id))) list.push({ kind: "nextGoal" });
  const what = (Object.keys(RULES.opens) as Opening[]).filter((k) => RULES.opens[k] === next);
  if (what.length) list.push({ kind: "opens", what, month: next });
  const growing = s.beds.filter((b) => b !== null).filter((b) => b.left > 0).sort((a, b) => a.left - b.left)[0];
  if (growing) list.push({ kind: "crop", crop: growing.crop, month: s.month + growing.left });
  const back = s.bonds.filter((m) => m === 1).length * RULES.bond.price;
  if (back) list.push({ kind: "bond", back, month: s.month });
  if (s.loan?.left === 1) list.push({ kind: "loan", month: s.month });
  if (s.tax.gross && s.month % RULES.taxEvery === 0) list.push({ kind: "taxTime", month: s.month });
  return list.slice(0, MOST_COMING);
}

/* ---------- The one function that changes the game ---------- */

export function apply(before: GameState, cmd: Command, c: Content): Result {
  // Log lines never change once written, so they are shared instead of copied. Replace a line, never edit it.
  const s: GameState = { ...structuredClone({ ...before, log: [] }), log: [...before.log] }, events: GameEvent[] = [];
  const no = (error: string): Result => ({ ok: false, state: before, error });
  const yes = (): Result => ({ ok: true, state: s, events });
  // Notes measure what really left or entered each pot since the last note, so the log cannot disagree with the money.
  const pots = (): Record<Pot, number> => ({ cash: s.cash, ...s.jars });
  let last = pots();
  const note = (why: string, kind: MoneyKind) => {
    const now = pots(), moves: LogLine["moves"] = {};
    for (const p of POTS) if (now[p] !== last[p]) moves[p] = now[p] - last[p];
    last = now;
    if (!Object.keys(moves).length) return;
    if (kind === "move") events.push({ type: "moved", why, moves });
    else events.push({ type: "money", amount: lineAmount({ moves }), why, kind, moves });
    s.log.push({ month: before.month, why, kind, moves: { ...moves }, cash: s.cash });
  };
  const borrow = (owe: number, why: string) => { events.push({ type: "borrowed", amount: owe, why }); s.log.push({ month: before.month, why, kind: "borrowed", moves: {}, cash: s.cash, owe }); };
  /** Money between spending and one jar. A slider sends many small moves in a row, so they join into one line. */
  const moved = (jar: JarId) => {
    const prev = s.log.at(-1);
    note(MOVED[jar][s.jars[jar] > before.jars[jar] ? 0 : 1], "move");
    const line = s.log.at(-1);
    if (!prev || line === prev || prev.month !== before.month || !MOVED[jar].includes(prev.why)) return;
    s.log.splice(-2);
    const n = prev.moves[jar]! + line!.moves[jar]!;
    if (n) s.log.push({ ...prev, why: MOVED[jar][n > 0 ? 0 : 1], moves: { cash: -n, [jar]: n }, cash: s.cash });
  };
  const learn = (skill: SkillId, situation: string, good: boolean) => { s.evidence.push({ skill, situation, good, month: s.month } satisfies Evidence); };
  const pull = (jar: JarId | "cash", want: number) => {
    const have = jar === "cash" ? s.cash : s.jars[jar], got = Math.min(have, want);
    if (jar === "cash") s.cash -= got; else s.jars[jar] -= got;
    return got;
  };
  const gain = (item: string) => {
    s.owned.push(item);
    if (!s.goalsDone.includes(s.goal) && !goalMissing(s, c).length) {
      s.goalsDone.push(s.goal);
      learn("saving", s.goal, s.goalClean);
      events.push({ type: "goalReached", goal: s.goal });
      s.cash += s.jars.goal; s.jars.goal = 0; s.goalJarStart = 0; note("Goal money left over", "move");
    }
  };
  const lose = (cost: number, label: string, kind: MoneyKind) => {
    const paid = pull("cash", cost);
    note(label, kind);
    if (paid < cost) s.extras.push({ label, amount: cost - paid });
  };

  if (s.event && cmd.type !== "answerEvent") return no("Answer the card first.");

  switch (cmd.type) {
    case "finishShift": {
      if (s.shiftsLeft < 1) return no("No shifts left this month.");
      const id = cmd.job ?? "delivery", job = RULES.jobs[id];
      if (!job) return no("Unknown job.");
      if (s.month < job.opens) return no("That job is not open yet.");
      const score = Math.min(100, Math.max(0, Math.round(Number(cmd.score) || 0)));
      const pay: number = id === "delivery" ? RULES.pay[Math.floor(roll(s) * RULES.pay.length)]! + (s.cart ? c.cart.bonus : 0) : job.base + Math.round(job.bonus * score / 1000) * 10;
      let net: number = pay;
      if (isOpen(s, "taxes")) {
        const gross = Math.round(pay / (1 - RULES.withhold / 100)), held = Math.round(gross * RULES.withhold / 100);
        net = gross - held; s.tax.gross += gross; s.tax.withheld += held; s.monthTax += held;
        events.push({ type: "payStub", gross, tax: held, net });
      }
      s.shiftsLeft--; s.cash += net; s.earned += net; note(PAY[id], "work");
      if (s.shiftsLeft === 2) {
        const card = pickEvent(s, c);
        if (card) { s.event = card; s.seen.push(card); events.push({ type: "eventArrived", id: card }); }
      }
      return yes();
    }
    case "setJar": {
      if (!JARS.includes(cmd.jar) || !Number.isInteger(cmd.amount) || cmd.amount < 0) return no("That amount does not work.");
      const change = cmd.amount - s.jars[cmd.jar];
      if (change > s.cash) return no("Not enough spending money.");
      s.jars[cmd.jar] = cmd.amount; s.cash -= change; moved(cmd.jar);
      return yes();
    }
    case "fillBills": {
      s.jars.bills += pull("cash", Math.max(0, billsDue(s, c) - s.jars.bills)); moved("bills");
      return yes();
    }
    case "buyItem": {
      const i = c.items[cmd.item];
      if (!i || i.sold === false) return no("The store does not sell that.");
      if (cmd.card) {
        if (!s.card) return no("You do not have a card.");
        if (s.owed) return no("The card is on hold until your payment plan is done.");
        if (cardRoom(s) < i.price) return no("That is over your card's limit.");
        if (goalMissing(s, c).includes(cmd.item)) s.goalClean = false; // borrowed, not saved
        s.card.balance += i.price; s.spent += i.price; borrow(i.price, i.name); gain(cmd.item);
        return yes();
      }
      if (canSpendOn(s, c, cmd.item) < i.price) return no("Not enough money for that yet.");
      const fromGoal = goalMissing(s, c).includes(cmd.item) ? pull("goal", i.price) : 0;
      pull("cash", i.price - fromGoal);
      s.spent += i.price; note(i.name, "home"); gain(cmd.item);
      return yes();
    }
    case "sellItem": {
      const at = s.owned.indexOf(cmd.item);
      if (at < 0) return no("Pick the item up first.");
      s.owned.splice(at, 1);
      const got = sellPrice(c, cmd.item);
      s.cash += got; note(`Sold ${c.items[cmd.item]!.name}`, "sales");
      return yes();
    }
    case "placeItem": {
      const at = s.owned.indexOf(cmd.item), p: Placed = { item: cmd.item, x: cmd.x, z: cmd.z, r: ((cmd.r % 4) + 4) % 4 };
      if (at < 0) return no("You do not own that.");
      if (!fits(s, c, p)) return no("It does not fit there.");
      s.owned.splice(at, 1); s.placed.push(p);
      return yes();
    }
    case "pickUpItem": {
      const p = s.placed[cmd.index];
      if (!p) return no("Nothing to pick up.");
      s.placed.splice(cmd.index, 1); s.owned.push(p.item);
      return yes();
    }
    case "setGoal": {
      if (!c.goals[cmd.goal]) return no("Unknown goal.");
      if (s.goalsDone.includes(cmd.goal)) return no("You already finished that goal.");
      s.goal = cmd.goal; s.goalClean = true;
      if (!goalMissing(s, c).length) { s.goalsDone.push(cmd.goal); events.push({ type: "goalReached", goal: cmd.goal }); }
      return yes();
    }
    case "answerEvent": {
      const id = s.event, card = id ? c.events[id] : undefined;
      if (!id || !card) return no("There is no card to answer.");
      const ch = card.choices.find((x) => x.id === cmd.choice);
      if (!ch) return no("Unknown choice.");
      if (ch.effect) run(ch.effect, card.title);
      s.event = null;
      if (card.skill === "surprise") s.surprise = id;
      else if (card.skill && ch.good !== undefined) learn(card.skill, id, ch.good);
      events.push({ type: "eventAnswered", id, result: ch.result });
      return yes();
    }
    case "cancelCharge": {
      const at = s.charges.findIndex((x) => x.id === cmd.id && x.canCancel);
      if (at < 0) return no("That cannot be canceled.");
      const [x] = s.charges.splice(at, 1) as [Charge];
      if (x.startsIn > 0) learn("value", `canceled ${x.id}`, true);
      return yes();
    }
    case "openAccount": {
      if (!isOpen(s, "bank")) return no("The bank is not open yet.");
      if (!c.banks[cmd.bank]) return no("Unknown bank.");
      if (s.bank === cmd.bank) return no("You already bank there.");
      const net = (id: string) => { const m = bankMonth(s, c, id); return m.interest - m.fee; };
      learn("bank", s.bank ? "switching banks" : "choosing a bank", Object.keys(c.banks).every((id) => net(cmd.bank) >= net(id)));
      s.bank = cmd.bank;
      return yes();
    }
    case "buyCart": {
      const { price: cost, name } = c.cart;
      if (!isOpen(s, "loan")) return no("The cart is not for sale yet.");
      if (s.cart) return no("You already have one.");
      if (cmd.months === undefined) {
        if (s.cash < cost) return no("Not enough spending money.");
        s.cash -= cost; note(name, "cart");
      } else {
        if (!(RULES.loan.terms as readonly number[]).includes(cmd.months)) return no("The bank does not offer that.");
        if (s.owed) return no("Finish your payment plan first.");
        const offer = loanOffer(s, c, cmd.months);
        if (!offer) return no("The bank needs to see more bills paid on time first.");
        s.loan = { borrowed: cost, months: cmd.months, left: cmd.months, pay: offer.pay };
        borrow(cost, name);
      }
      s.cart = true;
      return yes();
    }
    case "payLoan": {
      const cost = loanPayoff(s);
      if (!s.loan) return no("You have no loan.");
      if (s.cash < cost) return no("Not enough spending money.");
      s.cash -= cost; s.loan = null; note("Paid off the loan", "credit"); learn("credit", "paying a loan off early", true);
      return yes();
    }
    case "openCard": {
      if (!isOpen(s, "card")) return no("Cards are not open yet.");
      if (s.card) return no("You already have a card.");
      if (s.owed) return no("Finish your payment plan first.");
      if (s.trust < RULES.card.trust) return no("The bank needs to see more bills paid on time first.");
      s.card = { balance: 0, due: 0, billed: 0 };
      return yes();
    }
    case "payCard": {
      if (!s.card?.balance) return no("You owe nothing on a card.");
      if (!Number.isInteger(cmd.amount) || cmd.amount < 1) return no("That amount does not work.");
      const paid = Math.min(cmd.amount, s.card.balance);
      if (paid > s.cash) return no("Not enough spending money.");
      s.cash -= paid; s.card.balance -= paid; s.card.due = Math.max(0, s.card.due - paid); note("Card payment", "credit");
      return yes();
    }
    case "setInsurance": {
      if (!isOpen(s, "insurance")) return no("Insurance is not open yet.");
      if (s.surprise && cmd.on) return no("Insurance has to be in place before something breaks.");
      s.insured = cmd.on;
      return yes();
    }
    case "buyShares": {
      if (!isOpen(s, cmd.id === "fund" ? "invest" : "companies")) return no("That is not open yet.");
      if (cmd.id !== "fund" && !c.companies[cmd.id]) return no("Unknown company.");
      if (!Number.isInteger(cmd.n) || cmd.n < 1) return no("Pick at least one share.");
      const cost = price(s, cmd.id) * cmd.n;
      if (cost > s.cash) return no("Not enough spending money.");
      const h = (s.shares[cmd.id] ??= { n: 0, paid: 0 });
      h.n += cmd.n; h.paid += cost; s.cash -= cost; note(`Bought shares, ${shareName(cmd.id)}`, "invest"); safetyFirst();
      return yes();
    }
    case "sellShares": {
      const h = s.shares[cmd.id];
      if (!h || !Number.isInteger(cmd.n) || cmd.n < 1 || cmd.n > h.n) return no("You do not own that many.");
      const got = price(s, cmd.id) * cmd.n, basis = Math.round(h.paid * cmd.n / h.n);
      h.n -= cmd.n; h.paid -= basis; if (!h.n) delete s.shares[cmd.id];
      s.tax.other += got - basis; s.cash += got; note(`Sold shares, ${shareName(cmd.id)}`, "invest");
      return yes();
    }
    case "buyBond": {
      if (!isOpen(s, "invest")) return no("That is not open yet.");
      if (s.bonds.length >= RULES.bond.most) return no("The town has no more bonds for you right now.");
      if (s.cash < RULES.bond.price) return no("Not enough spending money.");
      s.cash -= RULES.bond.price; s.bonds.push(RULES.bond.months); note("Bought a town bond", "invest"); safetyFirst();
      return yes();
    }
    case "buyBed": {
      const g = RULES.garden;
      if (s.beds.length >= g.most) return no("The garden is full.");
      if (s.cash < g.bedCost) return no("Not enough spending money.");
      s.cash -= g.bedCost; s.beds.push(null); note("Garden bed", "garden");
      return yes();
    }
    case "plant": {
      const crop = c.crops[cmd.crop];
      if (!crop) return no("Unknown seed.");
      if (s.beds[cmd.bed] !== null) return no("That bed is not empty.");
      if (s.cash < crop.seed) return no("Not enough spending money.");
      s.cash -= crop.seed; note(`${crop.name} seeds`, "garden");
      s.beds[cmd.bed] = { crop: cmd.crop, left: crop.months, hurt: false };
      return yes();
    }
    case "harvest": {
      const b = s.beds[cmd.bed];
      if (!b || b.left > 0) return no("Nothing is ready there.");
      const crop = c.crops[b.crop]!, k = (s.stock[b.crop] ??= { n: 0, cost: 0 });
      k.n += b.hurt ? Math.ceil(crop.yield / 2) : crop.yield; k.cost += crop.seed; s.beds[cmd.bed] = null;
      return yes();
    }
    case "openStand": {
      if (!isOpen(s, "stand")) return no("The market opens next month.");
      if (s.marketDone) return no("Market day is once a month.");
      const crops = Object.keys(s.stock), st = RULES.stand, flyers = cmd.flyers ? st.flyers : 0;
      if (!crops.length) return no("Harvest something to sell first.");
      if (!crops.every((id) => Number.isInteger(cmd.prices[id]) && cmd.prices[id]! >= 1)) return no("Every crop needs a price.");
      if (s.cash < st.booth + flyers) return no("Not enough spending money for the booth.");
      const visits: Market["visits"] = []; let revenue = 0, seeds = 0;
      const people = st.customers + Math.floor(roll(s) * 4) + s.boost + s.regulars + (cmd.flyers ? st.flyerCustomers : 0);
      for (let i = 0; i < people; i++) {
        const id = crops[Math.floor(roll(s) * crops.length)]!, crop = c.crops[id]!, k = s.stock[id];
        const max = Math.max(1, Math.round(crop.fair * (0.6 + roll(s)))), want = 1 + Math.floor(roll(s) * crop.most), p = cmd.prices[id]!;
        if (p > max) { visits.push({ crop: id, max, n: 0, why: "price" }); continue; }
        if (!k || !k.n) { visits.push({ crop: id, max, n: 0, why: "gone" }); continue; }
        const n = Math.min(want, k.n), part = Math.round(k.cost * n / k.n);
        k.n -= n; k.cost -= part; seeds += part; revenue += n * p; if (!k.n) delete s.stock[id];
        visits.push({ crop: id, max, n, why: "bought" });
      }
      // Fair prices bring people back. High prices send them away.
      const shoppers = visits.filter((v) => v.why !== "gone"), happy = shoppers.filter((v) => v.why === "bought").length;
      const change = !happy ? -2 : happy >= shoppers.length * 0.6 ? 2 : happy >= shoppers.length * 0.35 ? 1 : -2;
      s.regulars = Math.min(st.mostRegulars, Math.max(0, s.regulars + change));
      const profit = revenue - seeds - st.booth - flyers;
      s.cash += revenue; note("Market sales", "sales");
      s.cash -= st.booth; note("Market booth", "garden");
      s.cash -= flyers; note("Market flyers", "garden");
      s.earned += Math.max(0, revenue - st.booth - flyers); if (isOpen(s, "taxes")) s.tax.other += profit;
      learn("business", `selling ${crops.sort().join(" and ")}`, profit > 0);
      s.market = { visits, revenue, seeds, booth: st.booth, flyers, profit, regulars: change }; s.marketDone = true; s.boost = 0;
      return yes();
    }
    case "fish": {
      if (s.bait < 1) return no("You are out of bait until next month.");
      s.bait--;
      if (!cmd.hooked) return yes();
      const all = Object.entries(c.fish); let at = roll(s) * all.reduce((a, [, f]) => a + f.weight, 0), got = all[0]![0];
      for (const [id, f] of all) { at -= f.weight; if (at < 0) { got = id; break; } }
      const f = c.fish[got]!, first = !s.fishBook[got];
      if (!f.junk) { s.bucket[got] = (s.bucket[got] ?? 0) + 1; s.fishBook[got] = (s.fishBook[got] ?? 0) + 1; }
      events.push({ type: "caught", fish: got, first: first && !f.junk });
      if (!s.fishPrize && all.every(([id, x]) => x.junk || s.fishBook[id])) { s.fishPrize = true; events.push({ type: "fishPrize", item: c.fishPrize }); gain(c.fishPrize); }
      return yes();
    }
    case "sellFish": {
      const got = Object.entries(s.bucket).reduce((a, [id, n]) => a + c.fish[id]!.value * n, 0);
      if (!got) return no("Your bucket is empty.");
      s.bucket = {}; s.cash += got; s.earned += got; if (isOpen(s, "taxes")) s.tax.other += got; note("Sold fish", "sales");
      return yes();
    }
    case "talk": {
      const f = s.friends[cmd.who];
      if (!f) return no("Nobody is there.");
      if (!f.talked) { f.talked = true; f.points++; thank(cmd.who); }
      return yes();
    }
    case "giveCrop": {
      const f = s.friends[cmd.who], k = s.stock[cmd.crop];
      if (!f) return no("Nobody is there.");
      if (f.given) return no("One present a month is plenty.");
      if (!k) return no("You have none of those.");
      k.cost -= Math.round(k.cost / k.n); if (!--k.n) delete s.stock[cmd.crop];
      f.given = true; f.points += c.friends[cmd.who]!.likes === cmd.crop ? 3 : 1; thank(cmd.who);
      return yes();
    }
    case "endMonth": {
      endMonth();
      return yes();
    }
  }

  function thank(who: string) {
    const f = s.friends[who]!, item = c.friends[who]!.gift;
    if (f.thanked || f.points < RULES.friendAt) return;
    f.thanked = true; events.push({ type: "friendGift", who, item }); gain(item);
  }

  function shareName(id: string) { return c.companies[id]?.name ?? "Island fund"; }

  /** Investing works best with a safety jar. Counted once a month. */
  function safetyFirst() {
    if (!s.evidence.some((e) => e.situation === "safety money first" && e.month === s.month)) learn("invest", "safety money first", s.jars.safety >= 200);
  }

  function run(e: Effect, label: string) {
    if (e.cash && e.cash > 0) { s.cash += e.cash; note(label, "surprise"); }
    if (e.cash && e.cash < 0) lose(-e.cash, label, "surprise");
    if (e.jar) { s.jars[e.jar.id] += e.jar.amount; note(label, "surprise"); }
    if (e.bill) {
      const { insurable, amount } = e.bill, covered = !!insurable && s.insured;
      if (insurable) learn("risk", s.event ?? label, covered || s.jars.safety >= amount);
      s.extras.push({ label: covered ? e.bill.label + ", your share" : e.bill.label, amount: covered ? Math.min(amount, RULES.insurance.youPay) : amount });
    }
    if (e.town && !s.town.includes(e.town)) s.town.push(e.town);
    if (e.charge && !s.charges.some((x) => x.id === e.charge!.id)) s.charges.push({ ...e.charge });
    if (e.customers) s.boost += e.customers;
    if (e.later) s.later.push({ ...e.later, label });
    if (e.item) gain(e.item);
  }

  function endMonth() {
    const due = billsDue(s, c), setAside = s.jars.bills >= due, extra = due > c.bills.reduce((a, b) => a + b.amount, 0);
    const repay = s.owed > 0 ? repayment(s) : 0, safetyBefore = s.jars.safety;
    // Each bill is paid from the bills jar first, then spending money, then safety, then goal.
    const used: Record<Pot, number> = { bills: 0, cash: 0, safety: 0, goal: 0 };
    let left = 0;
    for (const b of billLines(s, c)) {
      let need = b.amount;
      for (const pot of ["bills", "cash", "safety", "goal"] as const) { const paid = pull(pot, need); need -= paid; used[pot] += paid; }
      note(need ? `${b.label}, part paid` : b.label, b.kind ?? "bills");
      left += need;
    }
    const { safety: safetyUsed, goal: goalUsed } = used;
    s.owed = Math.min(RULES.maxOwed, s.owed - repay + left);
    if (left) s.goalClean = false;

    // Lenders watch one thing: was everything paid on time?
    const wasTrusted = s.trust, tr = RULES.trust, usedCredit = !!s.loan || !!s.card?.billed;
    let trust = left ? tr.short : tr.onTime + (usedCredit ? tr.credit : 0), cardCost = 0;
    if (s.loan) { learn("credit", "paying a loan on time", left === 0); if (!--s.loan.left) s.loan = null; }
    if (s.card) {
      const k = s.card;
      if (k.due) { const paid = leastPayment(k.due); k.due -= paid; k.balance -= paid; }
      if (k.billed) learn("credit", "paying the whole card bill", k.due === 0 && left === 0);
      // Interest is charged only on an old bill that was not paid in full.
      cardCost = cardInterest(k.due); k.balance += cardCost; if (cardCost) borrow(cardCost, "Card interest"); k.due = k.billed = k.balance;
      if (k.balance > cardLimit(s) / 2) trust += tr.nearLimit;
    }
    s.trust = Math.min(100, Math.max(0, s.trust + trust));

    s.extras = [];
    learn("budget", extra ? "a month with extra bills" : "a normal month", left === 0);
    learn("needs", s.spent > 0 ? "a month with shopping" : "a month without shopping", setAside);
    if (s.jars.goal >= s.goalJarStart + 50) learn("saving", "adding to the goal jar", left === 0);
    if (s.surprise) learn("surprise", s.surprise, left === 0 && (safetyBefore > 0 || s.insured));

    const grown: string[] = [];
    const ended = s.month, news: string[] = [], add = (n: number, why: string, kind: MoneyKind) => { s.cash += n; note(why, kind); };

    // The bank pays interest on what is still saved, and may charge a fee.
    let interest = 0, fee = 0;
    if (s.bank) {
      ({ interest, fee } = bankMonth(s, c, s.bank));
      s.jars.safety += interest; note("Interest", "bank"); s.tax.other += interest;
      let owe = fee; owe -= pull("safety", owe); owe -= pull("goal", owe); owe -= pull("cash", owe); fee -= owe; note("Bank fee", "bank");
      if (interest || fee) learn("bank", "interest beats the fee", interest > fee);
    }

    // Bonds pay a set amount. Share prices move, and nobody knows which way.
    const bondPay = s.bonds.length * RULES.bond.pays, back = s.bonds.filter((m) => m === 1).length * RULES.bond.price;
    s.bonds = s.bonds.filter((m) => m > 1).map((m) => m - 1);
    if (bondPay) { add(bondPay, "Bond payment", "invest"); s.tax.other += bondPay; }
    if (back) { add(back, "Bond paid back", "invest"); news.push(`A town bond finished. The town paid back your $${back}.`); }
    const own = Object.keys(s.shares);
    if (own.length) {
      learn("invest", "spreading it out", own.includes("fund") || own.length >= 3);
      if (own.some((id) => price(s, id) < price(s, id, 1))) learn("invest", "staying calm after a drop", true);
    }
    const bell = () => (roll(s) + roll(s) + roll(s) + roll(s) - 2) * 1.732, market = 0.012 + bell() * 0.04;
    for (const h of Object.values(s.prices)) { h.push(Math.max(300, Math.round(h.at(-1)! * (1 + market + bell() * 0.08)))); if (h.length > 12) h.shift(); }

    // The garden grows. Fresh food left over from market day does not keep.
    for (const [id, k] of Object.entries(s.stock)) if (!c.crops[id]!.keeps) { grown.push(`${k.n} ${c.crops[id]!.name.toLowerCase()} went bad before you sold them.`); delete s.stock[id]; }
    const hurt = new Set<string>();
    for (const b of s.beds) if (b && b.left > 0) { b.left--; if (!b.hurt && roll(s) < c.crops[b.crop]!.risk) { b.hurt = true; hurt.add(b.crop); } }
    for (const id of hurt) grown.push(c.crops[id]!.harm);
    const ready = s.beds.filter((b) => b && b.left === 0).length;
    if (ready) grown.push(ready === 1 ? "One garden bed is ready to pick." : `${ready} garden beds are ready to pick.`);
    s.marketDone = false; s.bait = RULES.bait; for (const f of Object.values(s.friends)) f.talked = f.given = false;

    // Tax time: compare what was taken from pay with what is really owed.
    if (s.tax.gross && ended % RULES.taxEvery === 0) {
      const owe = Math.max(0, Math.round((s.tax.gross + s.tax.other) * RULES.taxRate / 100)), refund = s.tax.withheld - owe;
      if (refund >= 0) { add(refund, "Tax refund", "tax"); news.push(`Tax time. $${s.tax.withheld} was taken from your pay and you owed $${owe}. Your refund is $${refund}.`); }
      else { news.push(`Tax time. $${s.tax.withheld} was taken from your pay and you owed $${owe}, because your other income is taxed too. You still owe $${-refund}.`); lose(-refund, "Tax still owed", "tax"); }
      s.tax = { gross: 0, withheld: 0, other: 0 };
    }
    const taxPaid = s.monthTax; s.monthTax = 0;
    s.month++; s.shiftsLeft = RULES.shifts; s.surprise = null;
    s.charges = s.charges.flatMap((x) => x.startsIn > 0 ? [{ ...x, startsIn: x.startsIn - 1 }] : x.months === 1 ? [] : [{ ...x, months: x.months < 0 ? -1 : x.months - 1 }]);
    const waiting = s.later; s.later = [];
    for (const l of waiting) {
      if (l.inMonths > 1) { s.later.push({ ...l, inMonths: l.inMonths - 1 }); continue; }
      const hit = roll(s) < l.chance;
      news.push(hit ? l.text : l.elseText);
      if (hit && l.amount > 0) { s.cash += l.amount; note(l.label ?? l.text, "surprise"); }
      if (hit && l.amount < 0) lose(-l.amount, l.label ?? l.text, "surprise");
    }
    // Keep the log small: months older than a year leave only their totals.
    const keep = s.month - LOG_MONTHS;
    for (const month of new Set(s.log.filter((l) => l.month < keep).map((l) => l.month))) { const m = monthMoney(s, month); s.past.push({ month, in: m.in, out: m.out }); }
    s.log = s.log.filter((l) => l.month >= keep);
    s.report = { month: ended, earned: s.earned, spent: s.spent, bills: due, short: left, safetyUsed, goalUsed, interest, fee, bondPay, taxPaid, worth: worth(s), trust: s.trust - wasTrusted, cardInterest: cardCost, news: [...news, ...grown].filter(Boolean), total: total(s) };
    s.earned = s.spent = 0; s.goalJarStart = s.jars.goal;
    events.push({ type: "monthEnded", month: ended });
  }
}

/**
 * The waiting card's choices, in the order to show them, so the right answer is not always on top.
 * Nothing but an answer can happen while a card waits, so the seed and this order stay put until then, even after a reload.
 * It has random numbers of its own. With the game's next ones, where a button sits would hint at how a risky choice ends.
 */
export function choicesNow(s: GameState, c: Content): Choice[] {
  const list = [...(s.event ? c.events[s.event]?.choices ?? [] : [])], own = { rng: s.rng ^ 0x2c1b3c6d };
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(roll(own) * (i + 1)); [list[i], list[j]] = [list[j]!, list[i]!]; }
  return list;
}

function pickEvent(s: GameState, c: Content): string | null {
  const all = Object.entries(c.events);
  const fixed = all.find(([id, e]) => e.onlyMonth === s.month && !s.seen.includes(id));
  if (fixed) return fixed[0];
  const recent = s.seen.slice(-6);
  const open = all.filter(([id, e]) => e.onlyMonth === undefined && s.month >= e.fromMonth && !recent.includes(id) && !(e.unlessHas && has(s, e.unlessHas)));
  if (!open.length) return null;
  // Prefer a situation that practices something the player has not learned yet.
  const useful = open.filter(([, e]) => e.skill && !skillStatus(s, e.skill).learned);
  const pool = useful.length && roll(s) < 0.6 ? useful : open;
  return pool[Math.floor(roll(s) * pool.length)]![0];
}

/** Reads any older save. Returns null if it cannot be used, so the app can start fresh. */
export function loadSave(raw: unknown, c: Content): GameState | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, any>;
  if (Number.isInteger(o.v) && o.v >= 2 && o.v <= 7) {
    const s = { ...newGame(1, "gaming", c), ...o, v: 7 } as GameState;
    // A damaged log is dropped, so it can never stop a save from opening.
    if (!Array.isArray(s.log)) s.log = [];
    if (!Array.isArray(s.past)) s.past = [];
    for (const id of Object.keys(c.companies)) s.prices[id] ??= [c.companies[id]!.start * 100];
    const known = Array.isArray(s.placed) && Array.isArray(s.owned) && [...s.owned, ...s.placed.map((p) => p.item)].every((i) => c.items[i]);
    return known && c.goals[s.goal] && Number.isInteger(s.cash) ? s : null;
  }
  if (o.v === 1) {
    const s = newGame(1, "gaming", c);
    s.month = o.month ?? 1; s.cash = o.cash ?? 200; s.shiftsLeft = o.left ?? 4;
    s.owned = (o.own ?? []).filter((i: string) => c.items[i]);
    s.placed = (o.placed ?? []).filter((p: any) => c.items[p.k]).map((p: any) => ({ item: p.k, x: p.x, z: p.z, r: p.r }));
    if (!goalMissing(s, c).length) s.goalsDone.push("gaming");
    return s;
  }
  return null;
}
