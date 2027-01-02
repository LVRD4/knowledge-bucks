import type { Content, JarId, Opening, SkillGroup, SkillId } from "../../sim/src/types.ts";

/** Everything a writer can change without touching the rules. Money is whole dollars, and prices here stay in tens. */
export const content: Content = {
  moneyKinds: {
    work: "Jobs", sales: "Things you sold", bank: "Bank", invest: "Investing", tax: "Tax",
    bills: "Bills", home: "Furniture", garden: "Garden and market", cart: "Cart", credit: "Loan and card payments", surprise: "Surprises and choices",
    move: "Moved", borrowed: "Borrowed",
  },
  bills: [
    { label: "Rent", amount: 500 }, { label: "Groceries", amount: 150 },
    { label: "Power and water", amount: 100 }, { label: "Bus pass", amount: 100 },
  ],
  items: {
    desk: { name: "Gaming desk", price: 380, w: 2, d: 1 },
    bean: { name: "Beanbag", price: 90, w: 1, d: 1 },
    rug: { name: "Rug", price: 90, w: 3, d: 2, flat: true },
    keys: { name: "Keyboard", price: 310, w: 2, d: 1 },
    speaker: { name: "Speaker", price: 170, w: 1, d: 1 },
    shelf: { name: "Bookshelf", price: 140, w: 2, d: 1 },
    sofa: { name: "Sofa", price: 220, w: 2, d: 1 },
    lamp: { name: "Lamp", price: 60, w: 1, d: 1 },
    tank: { name: "Fish tank", price: 190, w: 2, d: 1 },
    table: { name: "Round table", price: 110, w: 2, d: 2 },
    plant: { name: "Plant", price: 40, w: 1, d: 1 },
    bed: { name: "Bed", price: 260, w: 2, d: 3 },
    hats: { name: "Dez's hat stand", price: 100, w: 1, d: 1, sold: false },
    bench: { name: "Mrs. Park's bench", price: 120, w: 2, d: 1, sold: false },
    clock: { name: "Theo's clock", price: 140, w: 1, d: 1, sold: false },
    trophy: { name: "Golden fish statue", price: 200, w: 1, d: 1, sold: false },
    sign: { name: "Neon sign", price: 120, w: 1, d: 1, sold: false },
  },
  cart: { name: "Electric cart", about: "Carries bigger parcels and rolls faster. Every delivery pays $30 more.", price: 480, bonus: 30 },
  crops: {
    lettuce: { name: "Lettuce", seed: 10, months: 1, yield: 8, fair: 5, most: 3, risk: 0, keeps: false, harm: "" },
    tomato: { name: "Tomatoes", seed: 20, months: 1, yield: 9, fair: 7, most: 3, risk: 0.1, keeps: false, harm: "Hungry bugs got half of a tomato bed." },
    berry: { name: "Strawberries", seed: 30, months: 2, yield: 14, fair: 10, most: 3, risk: 0.12, keeps: false, harm: "Birds ate half of a strawberry bed." },
    pumpkin: { name: "Pumpkins", seed: 50, months: 2, yield: 6, fair: 26, most: 1, risk: 0.18, keeps: true, harm: "A cold night ruined half of a pumpkin bed." },
  },
  fish: {
    perch: { name: "Perch", value: 10, weight: 28 },
    sunny: { name: "Sunfish", value: 10, weight: 24 },
    carp: { name: "Carp", value: 20, weight: 18 },
    trout: { name: "Trout", value: 30, weight: 14 },
    cat: { name: "Catfish", value: 40, weight: 9 },
    koi: { name: "Golden koi", value: 100, weight: 3 },
    boot: { name: "Old boot", value: 0, weight: 5, junk: true },
  },
  fishPrize: "trophy",
  friends: {
    dez: { likes: "berry", gift: "hats" },
    park: { likes: "tomato", gift: "bench" },
    theo: { likes: "pumpkin", gift: "clock" },
  },
  banks: {
    harbor: { name: "Harbor Bank", rate: 1, fee: 0, freeAt: 0, about: "Pays 1% a month. No fee." },
    flash: { name: "Flash Bank", rate: 2, fee: 10, freeAt: 1000, about: "Pays 2% a month. Costs $10 a month until you have $1,000 saved." },
  },
  companies: {
    scoot: { name: "Scoot Boards", about: "Makes electric scooters", start: 32 },
    pixel: { name: "Pixel Pond", about: "Makes video games", start: 45 },
    fresh: { name: "Fresh Cart", about: "Sells groceries", start: 28 },
    sunny: { name: "Sunny Power", about: "Builds solar panels", start: 24 },
    paws: { name: "Happy Paws", about: "Makes pet food", start: 36 },
  },
  goals: {
    gaming: { name: "Gaming corner", items: ["desk", "bean", "rug"] },
    music: { name: "Music studio", items: ["keys", "speaker", "rug"] },
    nook: { name: "Reading nook", items: ["shelf", "sofa", "lamp", "rug", "plant"] },
    fish: { name: "Fish lounge", items: ["tank", "sofa", "table"] },
  },
  events: {
    snacks: {
      speaker: "Theo at the store", title: "Which snack pack?", skill: "value", fromMonth: 1, onlyMonth: 1,
      text: "You need snacks this month. The small pack has 10 snacks for $20. The family pack has 16 snacks for $40.",
      choices: [
        { id: "small", label: "Small pack, $20", result: "Each snack cost $2.00. In the family pack, each one costs $2.50. Bigger is not always cheaper.", good: true, effect: { cash: -20 } },
        { id: "family", label: "Family pack, $40", result: "Each snack cost $2.50. In the small pack, each one costs $2.00. Divide the price by the number of snacks to check.", good: false, effect: { cash: -40 } },
      ],
    },
    sale: {
      speaker: "Theo at the store", title: "Only 10 minutes left!", skill: "value", fromMonth: 2, onlyMonth: 2,
      text: "A neon sign is $120. The tag says it was $240, and a clock is counting down.",
      choices: [
        { id: "skip", label: "Walk away and think", result: "You check the next day. The same sale is still on, with the same clock. A countdown is there to rush you.", good: true },
        { id: "buy", label: "Buy it now, $120", result: "The sign looks great. The next day the same \"10 minutes left\" clock is still running.", effect: { cash: -120, item: "sign" } },
      ],
    },
    fridge: {
      speaker: "At home", title: "The fridge stopped working", skill: "surprise", fromMonth: 3, onlyMonth: 3,
      text: "Food is getting warm. A full repair costs $400. A quick patch costs $200, but it may not last.",
      choices: [
        { id: "repair", label: "Full repair, $400", result: "The fridge works again. The $400 joins this month's bills. A safety jar is made for days like this.", effect: { bill: { label: "Fridge repair", amount: 400 } } },
        { id: "patch", label: "Quick patch, $200", result: "It works for now. The $200 joins this month's bills. You will find out next month if it holds.", effect: { bill: { label: "Fridge patch", amount: 200 }, later: { inMonths: 1, chance: 0.5, amount: -300, text: "The fridge patch failed. The new repair cost $300.", elseText: "The fridge patch is still holding." } } },
      ],
    },
    bike: {
      speaker: "On the road", title: "You crashed the delivery cart", skill: "surprise", fromMonth: 4,
      text: "You hit a pothole and a wheel came off. A new axle and wheel cost $420. Used parts cost $180, but it may break again.",
      choices: [
        { id: "new", label: "New parts, $420", result: "It rolls like new. The $420 joins this month's bills.", effect: { bill: { label: "New cart parts", amount: 420, insurable: true } } },
        { id: "used", label: "Used parts, $180", result: "It wobbles, but it rolls. The $180 joins this month's bills.", effect: { bill: { label: "Used cart parts", amount: 180, insurable: true }, later: { inMonths: 1, chance: 0.5, amount: -280, text: "The used wheel broke. The new parts cost $280.", elseText: "The used wheel is still going." } } },
      ],
    },
    leak: {
      speaker: "At home", title: "A storm broke your window", skill: "surprise", fromMonth: 5,
      text: "The whole window needs replacing. The repair person can come today for $480, or next week for $400.",
      choices: [
        { id: "today", label: "Today, $480", result: "Dry again. You paid $80 more to have it done sooner.", effect: { bill: { label: "Window repair", amount: 480, insurable: true } } },
        { id: "week", label: "Next week, $400", result: "You put a bucket down and waited. That saved $80.", effect: { bill: { label: "Window repair", amount: 400, insurable: true } } },
      ],
    },
    trial: {
      speaker: "A pop-up ad", title: "One month free!", skill: "value", fromMonth: 2,
      text: "StreamBox is free this month. The small print says it costs $40 every month after that, until you cancel.",
      choices: [
        { id: "no", label: "No thanks", result: "You skipped it. Nothing to remember later.", good: true },
        { id: "yes", label: "Start the free month", result: "Enjoy the shows. You can cancel in your notebook before the charge starts.", effect: { charge: { id: "stream", label: "StreamBox", amount: 40, months: -1, startsIn: 1, canCancel: true } } },
      ],
    },
    later: {
      speaker: "Theo at the store", title: "Sofa today, pay later", skill: "value", fromMonth: 2, unlessHas: "sofa",
      text: "Take the $220 sofa home now and pay nothing today. You then pay $70 a month for four months.",
      choices: [
        { id: "wait", label: "Not now", result: "Four payments of $70 make $280. That is $60 more than the price tag.", good: true },
        { id: "take", label: "Take it home", result: "The sofa is yours. You will pay $280 for a $220 sofa, and each of the next four months has less room.", good: false, effect: { item: "sofa", charge: { id: "sofa", label: "Sofa payment", amount: 70, months: 4, startsIn: 1, canCancel: false } } },
      ],
    },
    scam: {
      speaker: "A message from a stranger", title: "Turn $50 into $500", skill: "value", fromMonth: 3,
      text: "\"Send $50 today and get $500 tomorrow. Guaranteed! Do not tell anyone.\"",
      choices: [
        { id: "tell", label: "Ignore it and tell someone", result: "Good call. Promises of sure money, a rush and a secret are three signs of a scam.", good: true },
        { id: "send", label: "Send $50", result: "The stranger never writes back. It happens to grown-ups too. Sure money, a rush and a secret are the signs to watch for.", good: false, effect: { cash: -50 } },
      ],
    },
    coat: {
      speaker: "Mrs. Park", title: "Cold weather is coming", skill: "needs", fromMonth: 2,
      text: "Your old coat does not close anymore. A warm coat is $90. The sneakers you love are also $90.",
      choices: [
        { id: "coat", label: "Buy the coat", result: "Warm on every delivery. The sneakers can wait for a month with money to spare.", good: true, effect: { cash: -90 } },
        { id: "shoes", label: "Buy the sneakers", result: "Great shoes, cold arms. You will still need a coat.", good: false, effect: { cash: -90, later: { inMonths: 1, chance: 1, amount: -110, text: "It got cold. The last coat in the store cost $110.", elseText: "" } } },
      ],
    },
    stub: {
      speaker: "Parcel depot", title: "Your first pay stub", skill: "tax", fromMonth: 4, onlyMonth: 4,
      text: "You are now on the payroll. A pay stub for one delivery can look like this: Gross pay $365. Tax $55. Net pay $310. How much of that can you spend?",
      choices: [
        { id: "net", label: "$310", result: "Right. Gross is what you earned. Net is what you take home after tax. Plan with the net number.", good: true },
        { id: "gross", label: "$365", result: "That is gross pay, before tax. You take home the net pay, $310. Plan with that number.", good: false },
      ],
    },
    vote: {
      speaker: "The mayor", title: "What should taxes build?", fromMonth: 5, onlyMonth: 5,
      text: "\"Everyone's taxes add up. The town has enough for one new thing this season. What would you pick?\"",
      choices: [
        { id: "library", label: "A library", result: "It opens next to the bank. Nobody on the island could have paid for it alone.", effect: { town: "library" } },
        { id: "park", label: "A playground", result: "It opens next to the bank. Nobody on the island could have paid for it alone.", effect: { town: "park" } },
        { id: "clinic", label: "A clinic", result: "It opens next to the bank. Nobody on the island could have paid for it alone.", effect: { town: "clinic" } },
      ],
    },
    lemonade: {
      speaker: "Dez", title: "\"I made $60!\"", skill: "business", fromMonth: 3,
      text: "Dez sold lemonade for $60. The lemons, sugar and cups cost him $35. How much did he really make?",
      choices: [
        { id: "profit", label: "$25", result: "Right. $60 is his revenue, the money that came in. Take away the $35 it cost and his profit is $25.", good: true },
        { id: "revenue", label: "$60", result: "$60 is revenue, the money that came in. It cost him $35 to make, so his profit is $25.", good: false },
      ],
    },
    rival: {
      speaker: "At the market", title: "A new stand opens next to yours", skill: "business", fromMonth: 4,
      text: "They sell tomatoes for less than your seeds and booth cost you. What do you try?",
      choices: [
        { id: "better", label: "Sell something they don't have", result: "Now people have a reason to stop at both stands. Two new customers will look for you.", good: true, effect: { customers: 2 } },
        { id: "nice", label: "Give out free tastes", result: "People remember a good taste. It cost you $10, and three more customers will come next time.", good: true, effect: { cash: -10, customers: 3 } },
        { id: "below", label: "Drop below what mine cost", result: "Busy, but every sale would lose money. A price has to cover your costs, or you pay people to take your food.", good: false },
      ],
    },
    helper: {
      speaker: "Dez", title: "\"Hire me for market day?\"", fromMonth: 3,
      text: "Dez will call out to people for $30. You think he can bring about five more customers.",
      choices: [
        { id: "yes", label: "Hire Dez, $30", result: "He is very loud. Whether it pays off depends on how much you have to sell and what you earn on each piece.", effect: { cash: -30, customers: 5 } },
        { id: "no", label: "Not this time", result: "\"Your loss!\" says Dez. With only a little to sell, a helper can cost more than he brings in." },
      ],
    },
    side: {
      speaker: "Mrs. Park", title: "$60 for painting a fence", skill: "tax", fromMonth: 6,
      text: "She pays you in cash. Dez says, \"Cash doesn't count for taxes.\" Is he right?",
      choices: [
        { id: "count", label: "Cash is income too", result: "Right. Money you earn counts as income however it is paid. You write it down for tax time.", good: true, effect: { cash: 60 } },
        { id: "skip", label: "Dez is right", result: "A common mix-up. Money you earn counts as income, even in cash. You write it down for tax time.", good: false, effect: { cash: 60 } },
      ],
    },
    taxuse: {
      speaker: "Dez", title: "\"Where does my tax money even go?\"", skill: "tax", fromMonth: 5,
      text: "Dez looks at his pay stub and frowns. Which of these does tax money help pay for?",
      choices: [
        { id: "roads", label: "Roads, schools and firefighters", result: "Right. Taxes pay for things people share. People often disagree about how much to pay and what to buy, and that is what voting is for.", good: true },
        { id: "store", label: "New sofas at Theo's store", result: "Theo's store is a business, so it pays for its own stock. Taxes pay for things people share, like roads and schools.", good: false },
      ],
    },
    tip: {
      speaker: "Dez", title: "\"This stock can't lose!\"", skill: "invest", fromMonth: 7,
      text: "\"Pixel Pond is going to the moon. Put in everything, even your safety jar!\"",
      choices: [
        { id: "calm", label: "Keep my plan", result: "Nobody knows what one company will do next, not even experts. Money you may need soon belongs in the safety jar.", good: true },
        { id: "ask", label: "Ask how he knows", result: "\"My cousin said so.\" Asking is a good habit. A tip is not a reason, and any stock can lose.", good: true },
        { id: "all", label: "Tell him he's right", result: "Any stock can lose, even a famous one. That is why people spread money across many companies.", good: false },
      ],
    },
    loans: {
      speaker: "Theo at the store", title: "Which loan costs less?", skill: "credit", fromMonth: 3,
      text: "Theo is borrowing $200 for a new shelf. One bank wants $55 a month for 4 months. The other wants $30 a month for 8 months.",
      choices: [
        { id: "short", label: "$55 for 4 months", result: "Right. 4 times $55 is $220. 8 times $30 is $240. The smaller payment costs more in the end.", good: true },
        { id: "long", label: "$30 for 8 months", result: "Each payment is smaller, but 8 times $30 is $240. The other loan is 4 times $55, which is $220. Multiply to see the real cost.", good: false },
      ],
    },
    minimum: {
      speaker: "Dez", title: "\"I only have to pay $30!\"", skill: "credit", fromMonth: 6,
      text: "Dez owes $300 on his card. The bill says the smallest payment is $30. He wants to pay that and buy another hat.",
      choices: [
        { id: "more", label: "Pay as much as you can", result: "Right. The bank charges interest on whatever is left. Paying the whole bill costs nothing extra.", good: true },
        { id: "least", label: "$30 sounds fine", result: "It is allowed, and it is slow. The bank charges interest on the $270 that is left, every month until it is gone.", good: false },
      ],
    },
    offer: {
      speaker: "A letter in the mail", title: "You are pre-approved!", skill: "credit", fromMonth: 6,
      text: "\"Get a free cap with our card! Pay $0 today.\" The small print says the card costs $40 a month, even if you never use it.",
      choices: [
        { id: "no", label: "Recycle the letter", result: "Smart. A free cap for $40 a month is an expensive cap. Lenders advertise because they earn money when you borrow.", good: true },
        { id: "yes", label: "Get the cap", result: "It is a nice cap. The $40 starts next month. You can cancel in your notebook before then.", good: false, effect: { charge: { id: "capcard", label: "Cap card fee", amount: 40, months: -1, startsIn: 1, canCancel: true } } },
      ],
    },
    lend: {
      speaker: "Dez", title: "Dez needs $80", fromMonth: 2,
      text: "\"I spent too much. Can I borrow $80? I'll pay you back next month. Probably.\"",
      choices: [
        { id: "lend", label: "Lend $80", result: "Dez is grateful. Lending means the money might come back late, or not at all.", effect: { cash: -80, later: { inMonths: 1, chance: 0.7, amount: 80, text: "Dez paid back the $80.", elseText: "Dez could not pay you back." } } },
        { id: "give", label: "Give $20 as a gift", result: "You gave what you could do without. Nobody owes anybody.", effect: { cash: -20 } },
        { id: "no", label: "Say no kindly", result: "\"Fair enough,\" says Dez. A real friend can hear no." },
      ],
    },
    gift: {
      speaker: "Grandma", title: "A birthday card with $100", fromMonth: 3,
      text: "\"For you, dear. Use it however you like.\"",
      choices: [
        { id: "goal", label: "Goal jar", result: "You are $100 closer to your goal.", effect: { jar: { id: "goal", amount: 100 } } },
        { id: "safety", label: "Safety jar", result: "Future you says thanks.", effect: { jar: { id: "safety", amount: 100 } } },
        { id: "spend", label: "Spending money", result: "Have fun with it. That is what fun money is for.", effect: { cash: 100 } },
      ],
    },
    shelter: {
      speaker: "Mrs. Park", title: "The animal shelter needs help", fromMonth: 2,
      text: "\"We're buying blankets for the dogs. Any help is welcome, money or time.\"",
      choices: [
        { id: "give", label: "Give $40", result: "Four dogs get new blankets.", effect: { cash: -40 } },
        { id: "time", label: "Help on Saturday", result: "You walked six dogs. Time counts as giving too." },
        { id: "no", label: "Not this month", result: "\"Another time,\" says Mrs. Park. Giving works best when your bills are safe." },
      ],
    },
  },
};

export const skills: Record<SkillId, { name: string; about: string; ask: string }> = {
  needs: { name: "Needs before wants", about: "Bill money is set aside before the month ends.", ask: "What do we pay for every month, even when we don't feel like it?" },
  saving: { name: "Saving for a goal", about: "Money goes into the goal jar and the bills still get paid.", ask: "What is something you waited for that was worth it?" },
  budget: { name: "Planning a month", about: "The month ends with every bill covered.", ask: "If we had $50 for a family day out, how would you split it?" },
  surprise: { name: "Ready for surprises", about: "A repair is covered, with money in the safety jar.", ask: "What broke at our home last year, and how did we pay for it?" },
  credit: { name: "Borrowing wisely", about: "Pays loans on time and card bills in full.", ask: "What have we borrowed money for? What did it cost us to borrow it?" },
  business: { name: "Running a business", about: "Makes a profit after seeds, booth and flyers.", ask: "Pick a shop near us. What does it have to pay for before it makes any profit?" },
  bank: { name: "Using a bank", about: "Picks an account that pays more than it costs.", ask: "What is the difference between our checking and savings accounts?" },
  tax: { name: "Understanding taxes", about: "Knows gross from net pay and what taxes pay for.", ask: "Which things we used today were paid for with taxes?" },
  risk: { name: "Handling risk", about: "Has insurance or enough savings when an accident happens.", ask: "What do we have insurance for, and why?" },
  invest: { name: "Investing", about: "Keeps safety money first, spreads it out, and stays calm.", ask: "If you owned a tiny piece of a company, which would you pick, and what could go wrong?" },
  value: { name: "Judging a deal", about: "Compares real costs and spots pressure or tricks.", ask: "Next time we shop, can you find a big pack that costs more per item?" },
};

/** What went wrong, by what the rules call the situation. Say what happened, not what the child is like. */
const misses: Record<string, string> = {
  "a normal month": "The usual bills were not all covered",
  "a month with extra bills": "An extra bill came, and the bills were not all covered",
  "a month with shopping": "Went shopping, and the bills jar was not full at the end of the month",
  "a month without shopping": "The bills jar was not full at the end of the month",
  "adding to the goal jar": "Saved for the goal, but the bills were not all covered",
  "choosing a bank": "Picked the bank that paid less after its fee",
  "switching banks": "Switched to the bank that paid less after its fee",
  "interest beats the fee": "The bank fee was as big as the interest, or bigger",
  "safety money first": "Invested with less than $200 in the safety jar",
  "spreading it out": "Put money in only one or two companies",
  "paying a loan on time": "Had a loan, and the month ended short",
  "paying the whole card bill": "Did not pay the whole card bill, so interest was added",
};

/** The page for grown-ups, in the notebook. A child can read it too, so it has to be kind and true. */
export const grownups = {
  title: "For grown-ups",
  row: "What is going well, and what to talk about",
  about: "This shows what happened in the game. It is not a grade. It stays on this device.",
  months: "Months finished",
  paid: "Months with every bill paid",
  paidOf: (n: number, of: number) => `${n} of ${of}`,
  goals: "Rooms finished",
  safety: "In the safety jar now",
  owed: "Owed after short months",
  empty: "Nothing to show yet. Come back after the first month.",
  groups: {
    talk: { title: "Worth talking about", about: "These went wrong at least two of the last three times." },
    practicing: { title: "Still practicing", about: "These have come up, but not often enough to be sure." },
    learned: { title: "Learned", about: "These went well at least three times, in different months and situations." },
    later: { title: "Not come up yet", about: "The game has not reached these, so they say nothing about your child." },
  } as Record<SkillGroup, { title: string; about: string }>,
  went: (good: number, seen: number) => `Went well ${good} of ${seen} ${seen === 1 ? "time" : "times"}`,
  miss: (month: number, what: string) => `Month ${month}: ${what}.`,
  ask: "Ask at home:",
  note: "\"Try this month again\" also takes back what happened in that month, so it will not show here.",
  close: "Close",
  /** Nothing if the situation has no words. The tests make sure every one that can go wrong does. */
  missed: (skill: SkillId, situation: string): string | undefined => {
    const card = content.events[situation], goal = content.goals[situation];
    if (card) {
      const name = card.title.replace(/"/g, "").replace(/[!.]$/, "");
      if (skill === "surprise") return `"${name}": nothing was saved for it, or the month ended short`;
      if (skill === "risk") return `"${name}": no insurance, and not enough in the safety jar`;
      return `"${name}": picked the weaker answer`;
    }
    if (skill === "saving" && goal) return `Finished the ${goal.name.toLowerCase()}, but with a short month or borrowed money`;
    if (situation.startsWith("selling ")) return `Made no profit ${situation}, after seeds, booth and flyers`;
    return misses[situation];
  },
};

interface PayNow { jars: Record<JarId, number>; due: number; cost: number }
const dollars = (n: number) => "$" + n.toLocaleString("en-US");
/** "How a month works". Mrs. Park walks you through a pretend month, in 15 words or fewer at a time. */
export const aMonth = (goal: string) => ({
  who: people.park.name,
  title: "How a month works",
  sofar: "Pretend money",
  work: "Let's try a pretend month. Tap each parcel to work a shift.",
  workButton: "Work a shift",
  shift: (n: number) => `Work shift ${n}`,
  worked: (pay: string) => `Shift done, ${pay}`,
  bills: (earned: string) => `You earned ${earned}. The bills come first, so pay them now.`,
  billsButton: "Pay the bills",
  left: (left: string) => `${left} is left. Save it for your ${goal}, or for surprises.`,
  yours: "Yours to plan",
  nextButton: "Next",
  end: "A real month ends only when you say so. Take all the time you like.",
  endButton: "Go to work",
  skip: "Skip",
});

/** The first pay. Mrs. Park says one thing at a time, in 15 words or fewer. `goal` is a name such as "gaming corner". */
export const firstPay = (goal: string) => ({
  who: people.park.name,
  title: "You got paid!",
  start: "Drag the money into your jars, or tap a jar to drop one in.",
  pile: "Spending money",
  back: "Take it back",
  done: "Done",
  jars: { bills: "Bills", goal: "Goal", safety: "Safety" },
  of: (amount: string) => `of ${amount}`,
  any: "Any amount",
  about: {
    bills: (s: PayNow) => s.jars.bills < s.due ? `This pays for rent, food and power. ${dollars(s.due)} is due when the month ends.` : "Every bill is covered. The rest is yours to plan.",
    goal: (s: PayNow) => s.jars.goal < s.cost ? `This saves up for your ${goal}. ${dollars(s.cost - s.jars.goal)} to go.`
      : s.jars.bills < s.due ? `That is enough for your ${goal}, but the bills still need ${dollars(s.due - s.jars.bills)}.` : `That is enough for your ${goal}!`,
    safety: () => "Things break when you least expect it. This jar is for days like that.",
  },
  after: "You can move money any time. Tap the money bar at the top.",
});

/** "Coming up" in the month report. Say what is true and leave it there: no countdowns, and nothing that is lost by waiting. */
export const coming = {
  title: "Coming up",
  goal: (item: string, left: string) => `Your goal jar needs ${left} more for the ${item}.`,
  canBuy: (item: string) => `Your goal jar has enough for the ${item}. Visit the store when you like.`,
  nextGoal: "You can pick your next goal in the notebook.",
  crop: (crop: string, month: number) => `Month ${month}: Your ${crop} will be ready to pick.`,
  bond: (back: string, month: number) => `End of month ${month}: The town pays back ${back} from your bonds.`,
  loan: (month: number) => `End of month ${month}: You make the last payment on your cart loan.`,
  taxTime: (month: number) => `End of month ${month}: It is tax time. You find out if you get money back or still owe some.`,
  /** The bank and the market open before the first report, so they need no words here. */
  opens: {
    loan: "The bank starts making loans, and the depot sells an electric cart.",
    taxes: "You go on the payroll, and get your first pay stub.",
    insurance: "The bank starts selling insurance.",
    invest: "The investment office opens.",
    card: "You can ask the bank for a credit card.",
    companies: "You can buy shares in single companies.",
  } as Partial<Record<Opening, string>>,
};

export const people = {
  dez: { name: "Dez", lines: ["I bought three hats today. Three! I have one head.", "Payday is my favorite day. The day after is my least favorite.", "Your place is looking good. Mine is mostly hats."] },
  park: { name: "Mrs. Park", lines: ["I fill my bills jar first. Then I can enjoy the rest.", "A little in the safety jar each month. It adds up.", "I waited five months for my garden bench. I sit on it every day."] },
  theo: { name: "Theo", lines: ["Between us, always check the price of one, not the price of the pack.", "That sale sign? It has been there since spring.", "You can sell furniture back to us, but only for half."] },
};

interface SurveyQuestion {
  id: string;
  ask: string;
  /** Buttons to pick from. Without them, the player types. */
  choices?: { id: string; label: string }[];
  /** For a question that checks an idea. The player is never told, and only the copied answers show it. */
  right?: string;
  /** The month it can first be asked, for ideas that open later. */
  from?: number;
}

/**
 * Questions for children who test the game with a grown-up beside them. What each one tells us is in docs/PLAYTEST.md.
 * Ask "again" first, before the other questions tire anyone out or hint at what we hope to hear.
 */
export const survey = {
  who: people.park.name,
  title: "Help us make the game better",
  hello: "We are testing the game, not you. Say what you really think.",
  about: "You can skip any question. Your answers stay on this device, for the grown-up who is helping you.",
  start: "Start",
  notNow: "Not now",
  count: (n: number, of: number) => `Question ${n} of ${of}`,
  typeHere: "Your answer",
  private: "Please don't type names, or where you live or go to school.",
  back: "Back",
  skip: "Skip",
  next: "Next",
  thanks: "Thank you!",
  after: "That really helps. Now show your answers to the grown-up who is helping you.",
  see: "See answers",
  done: "Back to the island",
  results: "Answers on this device",
  kept: "Nothing is sent anywhere. Copy the answers to keep them.",
  none: "No answer",
  player: (n: number, month: number) => `Player ${n}, in month ${month}`,
  right: "right",
  wrong: "not right",
  copy: "Copy",
  copied: "Copied. Paste the answers into your notes.",
  noCopy: "Copying did not work. Take a picture of the screen instead.",
  clear: "Delete",
  clearTitle: "Delete all the answers?",
  clearAbout: "This deletes every player's answers from this device. Copy them first if you need them.",
  keep: "Keep them",
  close: "Close",
  questions: [
    { id: "again", ask: "What do you want to do now?", choices: [
      { id: "stop", label: "Stop. I'm done with this game" }, { id: "later", label: "Stop now, and play again another day" },
      { id: "month", label: "Play another month" }, { id: "unsure", label: "I'm not sure" },
    ] },
    { id: "fun", ask: "Which part did you like most?", choices: [
      { id: "jobs", label: "Working at a job" }, { id: "room", label: "Saving for my room and decorating it" }, { id: "garden", label: "The garden and the market" },
      { id: "fish", label: "Fishing" }, { id: "walk", label: "Walking around and meeting neighbors" }, { id: "mini", label: "A mini game" }, { id: "none", label: "None of it was much fun" },
    ] },
    { id: "least", ask: "Which part did you like least?", choices: [
      { id: "walk", label: "Walking from place to place" }, { id: "jobs", label: "Working at a job" }, { id: "jars", label: "Putting money in jars" },
      { id: "read", label: "Reading" }, { id: "bills", label: "Paying bills" }, { id: "other", label: "Something else" }, { id: "none", label: "Nothing. I liked all of it" },
    ] },
    { id: "stuck", ask: "When were you not sure what to do?", choices: [
      { id: "start", label: "Right at the start" }, { id: "work", label: "While working" }, { id: "money", label: "With the jars or the bills" },
      { id: "find", label: "Finding where to go" }, { id: "other", label: "Another time" }, { id: "never", label: "Never. I always knew" },
    ] },
    { id: "words", ask: "How much was there to read?", choices: [
      { id: "much", label: "Too much" }, { id: "fine", label: "About right" }, { id: "little", label: "Too little. I wanted to know more" },
    ] },
    { id: "safety", ask: "A friend asks you, \"What is the safety jar for?\" What do you tell them?" },
    { id: "first", ask: "You just got paid, and your bills are not covered yet. What would you do first?", right: "bills", choices: [
      { id: "room", label: "Buy something for my room" }, { id: "bills", label: "Put money in the bills jar" },
      { id: "goal", label: "Put it all in the goal jar" }, { id: "unsure", label: "I'm not sure" },
    ] },
    { id: "borrow", from: 3, ask: "Two people borrow $100 from a bank. One pays it back fast, and one pays it back slowly. Who pays more in all?", right: "slow", choices: [
      { id: "fast", label: "The fast one" }, { id: "same", label: "They pay the same" }, { id: "slow", label: "The slow one" }, { id: "unsure", label: "I'm not sure" },
    ] },
    { id: "tax", from: 4, ask: "You earned $365 at work, but only $310 reached you. Where did the rest go?", right: "town", choices: [
      { id: "town", label: "To taxes, for things people share" }, { id: "bank", label: "To the bank, as a fee" }, { id: "boss", label: "Back to my boss" }, { id: "unsure", label: "I'm not sure" },
    ] },
    { id: "plan", ask: "If you play again, what do you want to do next in the game?" },
    { id: "change", ask: "If you could change or add one thing, what would it be?" },
  ] as SurveyQuestion[],
};

/** The mini games out in town, by id. Their own words are in arcade/. */
export const minis: Record<string, { about: string }> = {
  "debt-drag": { about: "Pull a debt that grows, and pay it off before it gets too heavy." },
  "unit-price-slice": { about: "Packs fly up. Slice the ones with the best price for one." },
};

export const looks = [
  { name: "Ari", skin: "#8d5a3a", hair: "#2a1d1a", top: "#ff5a4e", leg: "#2f4d8f", shoe: "#ffffff", bag: "#ffd24d" },
  { name: "Bea", skin: "#f0c39c", hair: "#c9602f", top: "#36a18b", leg: "#5a4632", shoe: "#ffffff", bag: "#ff8fa8", puff: 1 },
  { name: "Cam", skin: "#5f3b28", hair: "#1b1718", top: "#ffd24d", leg: "#33415c", shoe: "#ff5a4e", bag: "#58a6e8", puff: 1 },
  { name: "Dao", skin: "#e3b083", hair: "#1e1a24", top: "#58a6e8", leg: "#46536c", shoe: "#ffffff", bag: "#ff5a4e" },
  { name: "Eli", skin: "#f5d3b8", hair: "#e6b84a", top: "#7a5ad6", leg: "#2d3648", shoe: "#ffd24d", bag: "#36a18b" },
  { name: "Fay", skin: "#b67a50", hair: "#5b2f6b", top: "#ff8fb4", leg: "#36607a", shoe: "#ffffff", bag: "#ffd24d", puff: 1 },
];

/** Catches typing mistakes in the content above. Run by the tests, and it stops a bad build. */
export function checkContent(c: Content): string[] {
  const bad: string[] = [], tens = (n: number, at: string) => { if (!Number.isInteger(n) || n % 10) bad.push(`${at}: ${n} is not a whole number of tens`); };
  for (const [id, i] of Object.entries(c.items)) { tens(i.price, id); if (i.w < 1 || i.d < 1) bad.push(`${id}: bad size`); }
  tens(c.cart.price, "cart"); tens(c.cart.bonus, "cart bonus");
  for (const [id, f] of Object.entries(c.friends)) if (!c.crops[f.likes] || !c.items[f.gift]) bad.push(`friend ${id}: unknown crop or gift`);
  for (const [id, x] of Object.entries(c.crops)) if (x.seed >= x.yield * x.fair) bad.push(`crop ${id}: can never make a profit`);
  for (const [id, g] of Object.entries(c.goals)) for (const i of g.items) if (!c.items[i] || c.items[i]!.sold === false) bad.push(`goal ${id}: ${i} is not for sale`);
  for (const [id, e] of Object.entries(c.events)) {
    if (e.choices.length < 2) bad.push(`event ${id}: needs two choices`);
    if (new Set(e.choices.map((x) => x.id)).size !== e.choices.length) bad.push(`event ${id}: choice ids repeat`);
    for (const { id: ch, effect: f } of e.choices) {
      if (!f) continue;
      for (const n of [f.cash, f.jar?.amount, f.bill?.amount, f.charge?.amount, f.later?.amount]) if (n !== undefined) tens(n, `event ${id}/${ch}`);
      if (f.item && !c.items[f.item]) bad.push(`event ${id}/${ch}: unknown item ${f.item}`);
    }
  }
  return bad;
}
