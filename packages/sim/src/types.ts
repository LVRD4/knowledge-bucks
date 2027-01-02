export type SkillId = "needs" | "saving" | "value" | "budget" | "surprise" | "bank" | "tax" | "invest" | "risk" | "business" | "credit";
export type JarId = "bills" | "goal" | "safety";

/** A place money can be: spending money, or one of the jars. */
export type Pot = "cash" | JarId;
/** What a change was for. The names players read are in the content. */
export type MoneyKind = "work" | "sales" | "bank" | "invest" | "tax" | "bills" | "home" | "garden" | "cart" | "credit" | "surprise" | "move" | "borrowed";
/** One line of the money log. `moves` is what each pot gained or lost, and `cash` is the spending money left after it. */
export interface LogLine {
  month: number; why: string; kind: MoneyKind; moves: Partial<Record<Pot, number>>; cash: number;
  /** Borrowed money. It is owed, not earned, so nothing moved. */
  owe?: number;
}
/** What is kept about a month once its lines are dropped. */
export interface PastMonth { month: number; in: number; out: number }

export interface Item { name: string; price: number; w: number; d: number; flat?: boolean; sold?: boolean }
export interface Goal { name: string; items: string[] }

export interface Charge { id: string; label: string; amount: number; months: number; startsIn: number; canCancel: boolean }
/** `label` is the short name for bills and the money log. The rules fill it in. */
export interface Later { label?: string; inMonths: number; chance: number; amount: number; text: string; elseText: string }

export interface Effect {
  /** Money in or out right now. If there is not enough spending money, the rest joins this month's bills. */
  cash?: number;
  /** Money put straight into a jar, such as a gift the player chose to save. */
  jar?: { id: JarId; amount: number };
  /** A one-time cost added to this month's bills. */
  /** Set `insurable` for accidents that insurance covers. */
  bill?: { label: string; amount: number; insurable?: boolean };
  charge?: Charge;
  item?: string;
  /** A town building paid for by taxes. */
  town?: string;
  /** Extra customers at the next market day. */
  customers?: number;
  later?: Later;
}
export interface Choice { id: string; label: string; result: string; effect?: Effect; good?: boolean }
export interface EventCard {
  speaker: string; title: string; text: string; skill?: SkillId;
  fromMonth: number; onlyMonth?: number; unlessHas?: string; choices: Choice[];
}
/** rate is percent per game month. The fee is waived when savings reach freeAt. */
export interface Bank { name: string; rate: number; fee: number; freeAt: number; about: string }
export interface Company { name: string; about: string; start: number }
/** One bed gives `yield` pieces after `months`. `fair` is the usual price. `risk` is the chance each month of losing half. */
export interface Crop { name: string; seed: number; months: number; yield: number; fair: number; most: number; risk: number; keeps: boolean; harm: string }
/** weight is how often it bites, next to the others. Junk does not count for the fish book. */
export interface Fish { name: string; value: number; weight: number; junk?: boolean }
export type JobId = "delivery" | "sort" | "checkout";
export interface Friend { likes: string; gift: string }
export interface Bed { crop: string; left: number; hurt: boolean }
/** One customer: what they wanted, the most they would pay, and what happened. */
export interface Visit { crop: string; max: number; n: number; why: "bought" | "price" | "gone" }
export interface Market { visits: Visit[]; revenue: number; seeds: number; booth: number; flyers: number; profit: number; regulars: number }
/** Something to borrow for that earns: each delivery pays `bonus` more. */
export interface Cart { name: string; about: string; price: number; bonus: number }
/** `left` payments of `pay` are still to come, out of `months`. */
export interface Loan { borrowed: number; months: number; left: number; pay: number }
/** `due` is what is left of the last card bill, `billed` is what that bill was. Newer shopping is only in `balance`. */
export interface Card { balance: number; due: number; billed: number }
export interface Content {
  /** What each kind of money change is called in the log. */
  moneyKinds: Record<MoneyKind, string>;
  cart: Cart;
  crops: Record<string, Crop>;
  fish: Record<string, Fish>;
  /** The present for filling the fish book. */
  fishPrize: string;
  friends: Record<string, Friend>;
  banks: Record<string, Bank>;
  companies: Record<string, Company>;
  items: Record<string, Item>;
  goals: Record<string, Goal>;
  events: Record<string, EventCard>;
  bills: { label: string; amount: number }[];
}

export interface Placed { item: string; x: number; z: number; r: number }
export interface Evidence { skill: SkillId; situation: string; good: boolean; month: number }
/** How a skill is going, for a grown-up. `later` has not come up yet, and `talk` went wrong most of the last few times. */
export type SkillGroup = "talk" | "practicing" | "learned" | "later";
/** `missed` is what went wrong in the last few times, newest first. */
export interface SkillReport { skill: SkillId; group: SkillGroup; good: number; seen: number; missed: { situation: string; month: number }[] }
export interface BillLine { label: string; amount: number; kind?: MoneyKind }
export interface Report {
  month: number; earned: number; spent: number; bills: number; short: number;
  safetyUsed: number; goalUsed: number; interest: number; fee: number; bondPay: number; taxPaid: number; worth: number; trust: number; cardInterest: number; news: string[]; total: number;
}

/** Something certain about the months ahead. `month` is when it happens. Bonds, loans and tax happen as that month ends. */
export type Coming =
  | { kind: "goal"; item: string; left: number }
  | { kind: "nextGoal" }
  | { kind: "opens"; what: Opening[]; month: number }
  | { kind: "crop"; crop: string; month: number }
  | { kind: "bond"; back: number; month: number }
  | { kind: "loan"; month: number }
  | { kind: "taxTime"; month: number };
/** Parts of money life that open in a set month. */
export type Opening = "bank" | "stand" | "loan" | "card" | "taxes" | "insurance" | "invest" | "companies";

export interface GameState {
  v: 7;
  rng: number;
  month: number;
  cash: number;
  jars: Record<JarId, number>;
  shiftsLeft: number;
  owed: number;
  extras: BillLine[];
  charges: Charge[];
  later: Later[];
  event: string | null;
  seen: string[];
  goal: string;
  goalsDone: string[];
  goalClean: boolean;
  owned: string[];
  placed: Placed[];
  earned: number;
  spent: number;
  goalJarStart: number;
  surprise: string | null;
  evidence: Evidence[];
  report: Report | null;
  bank: string | null;
  /** 0 to 100. How sure a lender is of being paid back. */
  trust: number;
  cart: boolean;
  loan: Loan | null;
  card: Card | null;
  insured: boolean;
  /** Pay before tax, tax taken from pay, and other income, since the last tax return. */
  tax: { gross: number; withheld: number; other: number };
  monthTax: number;
  /** Share prices in cents, oldest first. The last one is today's price. */
  prices: Record<string, number[]>;
  shares: Record<string, { n: number; paid: number }>;
  bonds: number[];
  town: string[];
  beds: (Bed | null)[];
  /** Harvested crops, with what their seeds cost. */
  stock: Record<string, { n: number; cost: number }>;
  market: Market | null;
  marketDone: boolean;
  boost: number;
  /** Customers who come back because prices were fair last time. */
  regulars: number;
  bait: number;
  /** Fish waiting to be sold. */
  bucket: Record<string, number>;
  /** Every kind of fish ever caught, with how many. */
  fishBook: Record<string, number>;
  fishPrize: boolean;
  /** Every change to the player's money, oldest first. The last 12 months are kept in full. */
  log: LogLine[];
  past: PastMonth[];
  friends: Record<string, { points: number; talked: boolean; given: boolean; thanked: boolean }>;
}

export type Command =
  | { type: "finishShift"; job?: JobId; score?: number }
  | { type: "fish"; hooked: boolean }
  | { type: "sellFish" }
  | { type: "setJar"; jar: JarId; amount: number }
  | { type: "fillBills" }
  | { type: "buyItem"; item: string; card?: boolean }
  /** Leave `months` out to pay cash. */
  | { type: "buyCart"; months?: number }
  | { type: "payLoan" }
  | { type: "openCard" }
  | { type: "payCard"; amount: number }
  | { type: "sellItem"; item: string }
  | { type: "placeItem"; item: string; x: number; z: number; r: number }
  | { type: "pickUpItem"; index: number }
  | { type: "setGoal"; goal: string }
  | { type: "answerEvent"; choice: string }
  | { type: "cancelCharge"; id: string }
  | { type: "openAccount"; bank: string }
  | { type: "setInsurance"; on: boolean }
  | { type: "buyShares"; id: string; n: number }
  | { type: "sellShares"; id: string; n: number }
  | { type: "buyBond" }
  | { type: "buyBed" }
  | { type: "plant"; bed: number; crop: string }
  | { type: "harvest"; bed: number }
  | { type: "openStand"; prices: Record<string, number>; flyers: boolean }
  | { type: "talk"; who: string }
  | { type: "giveCrop"; who: string; crop: string }
  | { type: "endMonth" };

export type GameEvent =
  | { type: "money"; amount: number; why: string; kind: MoneyKind; moves: LogLine["moves"] }
  /** Money went from one pot to another. Nothing was earned or spent. */
  | { type: "moved"; why: string; moves: LogLine["moves"] }
  /** Bought with borrowed money, so no cash moved. */
  | { type: "borrowed"; amount: number; why: string }
  | { type: "payStub"; gross: number; tax: number; net: number }
  | { type: "caught"; fish: string; first: boolean }
  | { type: "fishPrize"; item: string }
  | { type: "friendGift"; who: string; item: string }
  | { type: "goalReached"; goal: string }
  | { type: "eventArrived"; id: string }
  | { type: "eventAnswered"; id: string; result: string }
  | { type: "monthEnded"; month: number };

export type Result = { ok: true; state: GameState; events: GameEvent[] } | { ok: false; state: GameState; error: string };
