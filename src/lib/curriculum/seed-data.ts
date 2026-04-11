import type {
  CurriculumBonusRule,
  CurriculumCorrectAnswer,
  CurriculumDifficulty,
  CurriculumLessonSeed,
  CurriculumLessonType,
  CurriculumLevelSeed,
  CurriculumQuestionSeed,
  CurriculumQuestionType,
  CurriculumSeedBundle,
} from "@/src/types/curriculum";

type QuestionInput = {
  type: CurriculumQuestionType;
  prompt: string;
  scenario: string | null;
  choices: string[];
  correctAnswer: CurriculumCorrectAnswer;
  explanation: string;
  conceptTag: string;
  difficulty: CurriculumDifficulty;
};

type LessonInput = {
  id: string;
  slug: string;
  levelNumber: number;
  lessonNumber: number | null;
  sortOrder: number;
  title: string;
  topic: string;
  type: CurriculumLessonType;
  shortDescription: string;
  scenarioIntro: string | null;
  learningObjectives: string[];
  rewardKbucks: number | null;
  rewardKbucksBase: number | null;
  rewardKbucksBonusRules: CurriculumBonusRule[];
  estimatedMinutes: number;
  difficulty: CurriculumDifficulty;
  questions: QuestionInput[];
};

type LevelInput = {
  id: string;
  levelNumber: number;
  slug: string;
  title: string;
  focusSummary: string;
  shortDescription: string;
  estimatedTotalMinutes: number;
  totalLessons: number;
  progressionMetadata: {
    unlocksAfterLevelNumber: number | null;
    roadmapLabel: string;
    milestoneRewardKbucks: number;
  };
  lessons: LessonInput[];
};

function withQuestionIds(
  lessonId: string,
  questions: QuestionInput[]
): CurriculumQuestionSeed[] {
  return questions.map((question, index) => ({
    id: `${lessonId}_q${index + 1}`,
    orderIndex: index + 1,
    ...question,
  }));
}

function buildLesson(input: LessonInput): CurriculumLessonSeed {
  return {
    ...input,
    questions: withQuestionIds(input.id, input.questions),
  };
}

function buildLevel(input: LevelInput): CurriculumLevelSeed {
  return {
    ...input,
    lessons: input.lessons.map(buildLesson),
  };
}

const STANDARD_CAPSTONE_BONUS_RULES: CurriculumBonusRule[] = [
  {
    minScorePercent: 80,
    bonusKbucks: 10,
    label: "80% or higher",
  },
  {
    minScorePercent: 100,
    bonusKbucks: 20,
    label: "Perfect score",
  },
];

export const curriculumSeedData: CurriculumSeedBundle = {
  levels: [
    buildLevel({
      id: "level_1_money_basics",
      levelNumber: 1,
      slug: "money-basics",
      title: "Money Basics",
      focusSummary:
        "Kids learn what money is, what it does, and how earning and spending work in everyday life.",
      shortDescription:
        "Start with the foundations of money through practical choices and simple scenarios.",
      estimatedTotalMinutes: 52,
      totalLessons: 5,
      progressionMetadata: {
        unlocksAfterLevelNumber: null,
        roadmapLabel: "Start Here",
        milestoneRewardKbucks: 40,
      },
      lessons: [
        {
          id: "level_1_lesson_1_what_is_money",
          slug: "level-1-lesson-1-what-is-money",
          levelNumber: 1,
          lessonNumber: 1,
          sortOrder: 1,
          title: "What Is Money?",
          topic: "money meaning",
          type: "normal_lesson",
          shortDescription:
            "Learn why money matters and how it helps people trade for things they need and want.",
          scenarioIntro:
            "Jay wants a comic book and a snack after school. He can pick one now or save for both later. Understanding what money can do helps him decide.",
          learningObjectives: [
            "Explain money as a tool people use to trade",
            "Recognize that money has value because people agree to use it",
            "Connect money choices to daily life",
          ],
          rewardKbucks: 12,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 9,
          difficulty: "easy",
          questions: [
            {
              type: "multiple_choice",
              prompt: "What is money mostly used for?",
              scenario: "You are at a school book fair and want to buy a notebook.",
              choices: [
                "To trade for goods and services",
                "To measure your height",
                "To win every game",
                "To choose your favorite color",
              ],
              correctAnswer: "To trade for goods and services",
              explanation:
                "Money is a tool for exchange. It helps people buy things and pay for services quickly and fairly.",
              conceptTag: "money-use",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Money has no value unless people agree to use it.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Money works because a community trusts it for buying and selling. That shared trust gives money practical value.",
              conceptTag: "money-trust",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which choice shows a smart use of money?",
              scenario:
                "Mia has $8. She needs a folder for school that costs $3 and wants candy for $8.",
              choices: [
                "Buy only candy",
                "Buy the folder first and save the rest",
                "Spend nothing forever",
                "Tear old paper instead of buying supplies",
              ],
              correctAnswer: "Buy the folder first and save the rest",
              explanation:
                "Using money for needs first is a smart habit. Mia can still choose later how to use the money she has left.",
              conceptTag: "needs-first",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "You have $10 and spend $4. How much money is left?",
              scenario: null,
              choices: [],
              correctAnswer: 6,
              explanation:
                "Subtract what you spend from what you started with: 10 minus 4 equals 6.",
              conceptTag: "money-math",
              difficulty: "easy",
            },
            {
              type: "multiple_choice",
              prompt: "Why is money easier than trading toys for lunch every day?",
              scenario: null,
              choices: [
                "Money is louder",
                "Money makes trade simpler and faster",
                "Money is always shiny",
                "Money lets you skip choices",
              ],
              correctAnswer: "Money makes trade simpler and faster",
              explanation:
                "Bartering can be hard because both people must want what the other has. Money makes exchanging easier for everyone.",
              conceptTag: "exchange-basics",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_1_lesson_2_ways_we_use_money",
          slug: "level-1-lesson-2-ways-we-use-money",
          levelNumber: 1,
          lessonNumber: 2,
          sortOrder: 2,
          title: "Ways We Use Money",
          topic: "earning spending saving sharing",
          type: "normal_lesson",
          shortDescription:
            "Explore four main ways kids can use money: spend, save, share, and plan.",
          scenarioIntro:
            "Ari gets birthday money and wants to use it all at once. His parent suggests splitting it into spend-now, save-for-later, and share-a-little.",
          learningObjectives: [
            "Identify different ways to use money",
            "Practice balancing short-term and long-term choices",
            "Understand that planning gives better outcomes",
          ],
          rewardKbucks: 14,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 10,
          difficulty: "easy",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Which list shows smart money uses?",
              scenario: null,
              choices: [
                "Spend, save, share, plan",
                "Hide, lose, forget, rush",
                "Borrow, panic, copy, guess",
                "Skip, break, ignore, blame",
              ],
              correctAnswer: "Spend, save, share, plan",
              explanation:
                "Good money habits include using some now, saving some, and planning ahead before spending.",
              conceptTag: "money-habits",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "What is the most balanced plan?",
              scenario:
                "You get $20. You want a $12 game skin and also want to save for headphones later.",
              choices: [
                "Spend all $20 now",
                "Save all $20 and never enjoy any",
                "Spend some and save some",
                "Give all $20 away even if you had a goal",
              ],
              correctAnswer: "Spend some and save some",
              explanation:
                "A balanced plan lets you enjoy now and still move toward a future goal.",
              conceptTag: "balance",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all actions that show planning before spending.",
              scenario: null,
              choices: [
                "Check the price first",
                "Compare two options",
                "Buy immediately because it looks cool",
                "Make sure it fits your budget",
              ],
              correctAnswer: [
                "Check the price first",
                "Compare two options",
                "Make sure it fits your budget",
              ],
              explanation:
                "Planning means you pause, compare, and check your budget. Impulse buying usually skips those steps.",
              conceptTag: "planning",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Saving part of your money can help you buy bigger things later.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Small savings add up. Saving now can make bigger goals possible later.",
              conceptTag: "saving-purpose",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "If you save $3 out of $10, how much can you spend now?",
              scenario: null,
              choices: [],
              correctAnswer: 7,
              explanation:
                "You started with 10 and set aside 3 for savings. That leaves 7 to spend now.",
              conceptTag: "split-money",
              difficulty: "easy",
            },
          ],
        },
        {
          id: "level_1_lesson_3_physical_money_vs_digital_money",
          slug: "level-1-lesson-3-physical-money-vs-digital-money",
          levelNumber: 1,
          lessonNumber: 3,
          sortOrder: 3,
          title: "Physical Money vs Digital Money",
          topic: "cash and digital payments",
          type: "normal_lesson",
          shortDescription:
            "Learn the difference between cash you can hold and digital money tracked on a screen.",
          scenarioIntro:
            "Noah buys a snack with cash one day and with a parent-approved app the next day. Both are money, but they look different.",
          learningObjectives: [
            "Distinguish physical money from digital money",
            "Understand that both forms still count as real money",
            "Practice checking balances after spending",
          ],
          rewardKbucks: 16,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 10,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "What is physical money?",
              scenario: null,
              choices: [
                "Coins and bills you can touch",
                "Only numbers in a game",
                "Points from a race",
                "A list of chores",
              ],
              correctAnswer: "Coins and bills you can touch",
              explanation:
                "Physical money means cash, like coins and bills, that you can hold in your hand.",
              conceptTag: "physical-money",
              difficulty: "easy",
            },
            {
              type: "multiple_choice",
              prompt: "What is digital money?",
              scenario:
                "You see your balance in an app after your parent sends allowance.",
              choices: [
                "Money tracked electronically",
                "Fake money that never counts",
                "Only money for adults",
                "Money that disappears instantly",
              ],
              correctAnswer: "Money tracked electronically",
              explanation:
                "Digital money is still real money. It is tracked through apps, cards, and online systems.",
              conceptTag: "digital-money",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "If you cannot see cash in your wallet, you should still check your digital balance before buying.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Digital spending is easy to forget. Checking your balance helps you stay in control.",
              conceptTag: "balance-check",
              difficulty: "medium",
            },
            {
              type: "scenario_choice",
              prompt: "Which action is safest with digital spending?",
              scenario:
                "You want to buy a $9 game add-on from an app with your parent's permission.",
              choices: [
                "Tap buy over and over quickly",
                "Check your balance and confirm the amount once",
                "Share your login with friends",
                "Ignore the receipt",
              ],
              correctAnswer: "Check your balance and confirm the amount once",
              explanation:
                "Safe digital habits include checking cost, confirming once, and knowing what you spent.",
              conceptTag: "safe-digital-use",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "Your app balance is $25. You spend $8 digitally. What is your new balance?",
              scenario: null,
              choices: [],
              correctAnswer: 17,
              explanation:
                "Digital or physical, the math is the same: 25 minus 8 equals 17.",
              conceptTag: "digital-math",
              difficulty: "easy",
            },
          ],
        },
        {
          id: "level_1_lesson_4_where_money_comes_from",
          slug: "level-1-lesson-4-where-money-comes-from",
          levelNumber: 1,
          lessonNumber: 4,
          sortOrder: 4,
          title: "Where Money Comes From",
          topic: "earning sources",
          type: "normal_lesson",
          shortDescription:
            "Discover common ways families and kids earn money through work and responsibility.",
          scenarioIntro:
            "Zoe asks for more money each week. Her parent explains that money usually comes from work, effort, and agreements.",
          learningObjectives: [
            "Name common ways people earn money",
            "Connect effort and responsibility to earnings",
            "Understand why money is limited",
          ],
          rewardKbucks: 18,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 11,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Where does most money come from?",
              scenario: null,
              choices: [
                "From work people do",
                "From guessing games",
                "From wishing very hard",
                "From buying random things",
              ],
              correctAnswer: "From work people do",
              explanation:
                "Most money is earned by doing work or providing a service that others value.",
              conceptTag: "earning-source",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which is an earning agreement?",
              scenario:
                "Your family says you can earn $4 by washing the car and drying it carefully.",
              choices: [
                "You skip the work and still ask for payment",
                "You do the full task as agreed",
                "You do half and demand double",
                "You break tools and walk away",
              ],
              correctAnswer: "You do the full task as agreed",
              explanation:
                "Earning agreements are based on completing the task responsibly.",
              conceptTag: "agreement",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Money is unlimited, so planning is not important.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "False",
              explanation:
                "Money is limited for everyone. Planning helps you use it wisely.",
              conceptTag: "limited-money",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all examples of earning money.",
              scenario: null,
              choices: [
                "Helping with agreed chores for payment",
                "Running a small lemonade stand with family support",
                "Taking your sibling's cash",
                "Doing a pet-walking job in your neighborhood",
              ],
              correctAnswer: [
                "Helping with agreed chores for payment",
                "Running a small lemonade stand with family support",
                "Doing a pet-walking job in your neighborhood",
              ],
              explanation:
                "Earning means giving effort and value. Taking money that is not yours is never earning.",
              conceptTag: "earning-examples",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "You earn $5 for yard work and $3 for organizing books. How much did you earn total?",
              scenario: null,
              choices: [],
              correctAnswer: 8,
              explanation:
                "Add your earnings together: 5 plus 3 equals 8.",
              conceptTag: "earning-math",
              difficulty: "easy",
            },
          ],
        },
        {
          id: "level_1_capstone_money_basics_checkpoint",
          slug: "level-1-capstone-money-basics-checkpoint",
          levelNumber: 1,
          lessonNumber: null,
          sortOrder: 5,
          title: "Money Basics Checkpoint",
          topic: "capstone review",
          type: "capstone_quiz",
          shortDescription:
            "Review key ideas from Money Basics with mixed real-life questions.",
          scenarioIntro: null,
          learningObjectives: [
            "Show understanding of core money concepts",
            "Apply money basics in simple situations",
            "Build confidence before unlocking Level 2",
          ],
          rewardKbucks: null,
          rewardKbucksBase: 30,
          rewardKbucksBonusRules: STANDARD_CAPSTONE_BONUS_RULES,
          estimatedMinutes: 12,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Money helps people do what?",
              scenario: null,
              choices: [
                "Trade for goods and services",
                "Skip making choices",
                "Get everything for free",
                "Avoid all planning",
              ],
              correctAnswer: "Trade for goods and services",
              explanation:
                "Money is mainly used to exchange value for things and services.",
              conceptTag: "money-use",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Digital money can still be real money.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Digital balances represent real value, just like cash does.",
              conceptTag: "digital-money",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "What should you do first?",
              scenario:
                "You have $9. You need a $6 notebook and want a $9 toy car.",
              choices: [
                "Buy the toy car first",
                "Buy the notebook first",
                "Buy nothing ever",
                "Ask a friend to pay",
              ],
              correctAnswer: "Buy the notebook first",
              explanation:
                "Needs come before wants when money is limited.",
              conceptTag: "needs-first",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "You have $15 and spend $7. How much remains?",
              scenario: null,
              choices: [],
              correctAnswer: 8,
              explanation:
                "15 minus 7 equals 8.",
              conceptTag: "money-math",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all smart money habits.",
              scenario: null,
              choices: [
                "Checking your balance before buying",
                "Planning what to do with your money",
                "Buying instantly every time",
                "Saving part of what you earn",
              ],
              correctAnswer: [
                "Checking your balance before buying",
                "Planning what to do with your money",
                "Saving part of what you earn",
              ],
              explanation:
                "Planning, checking, and saving are key habits for healthy money choices.",
              conceptTag: "money-habits",
              difficulty: "medium",
            },
            {
              type: "multiple_choice",
              prompt: "Which is an example of earning money?",
              scenario: null,
              choices: [
                "Completing agreed chores",
                "Taking money from a desk",
                "Ignoring your responsibilities",
                "Guessing random numbers",
              ],
              correctAnswer: "Completing agreed chores",
              explanation:
                "Earning money comes from work, effort, and agreements.",
              conceptTag: "earning-source",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which decision is most thoughtful?",
              scenario:
                "A game item costs $10. You have $10 and no money for tomorrow's school snack.",
              choices: [
                "Buy the game item now",
                "Save your money for tomorrow's need",
                "Borrow and never repay",
                "Spend now and worry later",
              ],
              correctAnswer: "Save your money for tomorrow's need",
              explanation:
                "Thinking ahead helps you avoid problems and cover important needs.",
              conceptTag: "planning-ahead",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Money choices today can affect what you can do later.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Every spending or saving choice changes your future options.",
              conceptTag: "future-impact",
              difficulty: "medium",
            },
          ],
        },
      ],
    }),
    buildLevel({
      id: "level_2_needs_vs_wants",
      levelNumber: 2,
      slug: "needs-vs-wants",
      title: "Needs vs Wants",
      focusSummary:
        "Kids practice prioritizing needs, spotting wants, and making calmer purchase decisions.",
      shortDescription:
        "Learn how to choose what matters most when you cannot buy everything.",
      estimatedTotalMinutes: 55,
      totalLessons: 5,
      progressionMetadata: {
        unlocksAfterLevelNumber: 1,
        roadmapLabel: "Prioritize Smart",
        milestoneRewardKbucks: 45,
      },
      lessons: [
        {
          id: "level_2_lesson_1_know_the_difference",
          slug: "level-2-lesson-1-know-the-difference",
          levelNumber: 2,
          lessonNumber: 1,
          sortOrder: 1,
          title: "Know the Difference",
          topic: "needs vs wants basics",
          type: "normal_lesson",
          shortDescription:
            "Practice telling needs and wants apart with everyday kid examples.",
          scenarioIntro:
            "Lena has money for one purchase before school. She wants stickers but also needs new pencils.",
          learningObjectives: [
            "Define needs and wants clearly",
            "Identify needs and wants in common situations",
            "Choose needs first when money is limited",
          ],
          rewardKbucks: 12,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 9,
          difficulty: "easy",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Which item is usually a need for school?",
              scenario: null,
              choices: ["Notebook", "Trading cards", "Glow bracelet", "Video game skin"],
              correctAnswer: "Notebook",
              explanation:
                "A notebook helps you complete schoolwork. The other choices are wants.",
              conceptTag: "identify-needs",
              difficulty: "easy",
            },
            {
              type: "multiple_choice",
              prompt: "What is a want?",
              scenario: null,
              choices: [
                "Something nice to have but not required",
                "Something necessary for health or basic school life",
                "A required bill",
                "A safety item",
              ],
              correctAnswer: "Something nice to have but not required",
              explanation:
                "Wants can be fun, but they are not as urgent as needs.",
              conceptTag: "define-wants",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "What is the best first purchase?",
              scenario:
                "You have $10. Lunch for tomorrow costs $6 and a toy keychain costs $8.",
              choices: [
                "Toy keychain",
                "Lunch for tomorrow",
                "Neither one",
                "Borrow money for both",
              ],
              correctAnswer: "Lunch for tomorrow",
              explanation:
                "Lunch is a need. Covering needs first keeps you prepared.",
              conceptTag: "needs-first",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "A want can still be a good purchase after your needs are covered.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Wants are fine when you have planned and handled your needs first.",
              conceptTag: "balanced-spending",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all items that are likely wants.",
              scenario: null,
              choices: ["Limited edition sneakers", "Water bottle", "Movie ticket", "Decorative phone charm"],
              correctAnswer: ["Limited edition sneakers", "Movie ticket", "Decorative phone charm"],
              explanation:
                "A water bottle supports a basic daily need. The others are mostly optional extras.",
              conceptTag: "sort-needs-wants",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_2_lesson_2_choosing_what_matters_most",
          slug: "level-2-lesson-2-choosing-what-matters-most",
          levelNumber: 2,
          lessonNumber: 2,
          sortOrder: 2,
          title: "Choosing What Matters Most",
          topic: "prioritizing purchases",
          type: "normal_lesson",
          shortDescription:
            "Build a simple system for ranking what to buy first.",
          scenarioIntro:
            "Ben makes a list before shopping: top priority, nice-to-have, and later-maybe. This helps him avoid regret.",
          learningObjectives: [
            "Rank items by importance",
            "Use a simple priority list",
            "Make decisions that match your goals",
          ],
          rewardKbucks: 14,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 10,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Which step helps you prioritize spending?",
              scenario: null,
              choices: [
                "Make a list and rank items",
                "Buy the first thing you see",
                "Follow only what friends buy",
                "Ignore prices",
              ],
              correctAnswer: "Make a list and rank items",
              explanation:
                "Ranking items by importance helps you spend on what matters most first.",
              conceptTag: "priority-list",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "What should go in the top priority spot?",
              scenario:
                "You are choosing between replacement gym shoes, extra stickers, and a candy bag.",
              choices: [
                "Replacement gym shoes",
                "Extra stickers",
                "Candy bag",
                "Whichever is colorful",
              ],
              correctAnswer: "Replacement gym shoes",
              explanation:
                "Items tied to school or daily function usually come before optional treats.",
              conceptTag: "top-priority",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "You have $18. A needed item costs $11. How much is left for wants?",
              scenario: null,
              choices: [],
              correctAnswer: 7,
              explanation:
                "After covering the need, 18 minus 11 leaves 7.",
              conceptTag: "priority-math",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Prioritizing means you can never buy wants.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "False",
              explanation:
                "Prioritizing means needs and important goals come first, not that wants are banned forever.",
              conceptTag: "prioritizing-definition",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which plan is strongest?",
              scenario:
                "You want to save for a $30 board game but also want snacks today.",
              choices: [
                "Spend all money on snacks",
                "Save all money and feel frustrated",
                "Set a snack limit and save the rest",
                "Forget the board game goal",
              ],
              correctAnswer: "Set a snack limit and save the rest",
              explanation:
                "A realistic plan helps you enjoy now while still moving toward your bigger goal.",
              conceptTag: "goal-aligned-choice",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_2_lesson_3_trade_offs_and_opportunity_cost",
          slug: "level-2-lesson-3-trade-offs-and-opportunity-cost",
          levelNumber: 2,
          lessonNumber: 3,
          sortOrder: 3,
          title: "Trade-Offs and Opportunity Cost",
          topic: "opportunity cost",
          type: "normal_lesson",
          shortDescription:
            "Understand what you give up when you choose one option over another.",
          scenarioIntro:
            "Kai can buy either a movie ticket today or save for a jersey this month. Choosing one means giving up the other for now.",
          learningObjectives: [
            "Define opportunity cost in simple terms",
            "Spot trade-offs in daily choices",
            "Make choices with fewer regrets",
          ],
          rewardKbucks: 16,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 11,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "What is opportunity cost?",
              scenario: null,
              choices: [
                "What you give up when you choose something else",
                "A discount code",
                "The same as free money",
                "Only a math class word",
              ],
              correctAnswer: "What you give up when you choose something else",
              explanation:
                "Every choice closes another option, at least for now. That lost option is the opportunity cost.",
              conceptTag: "opportunity-cost-definition",
              difficulty: "medium",
            },
            {
              type: "scenario_choice",
              prompt: "What is the opportunity cost in this situation?",
              scenario:
                "You spend your $12 on a fast-food combo instead of the art markers you were saving for.",
              choices: [
                "The art markers you cannot buy now",
                "The color of the markers",
                "The weather outside",
                "Nothing, because choices have no impact",
              ],
              correctAnswer: "The art markers you cannot buy now",
              explanation:
                "The markers are the missed option after you spent the money elsewhere.",
              conceptTag: "opportunity-cost-application",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "If you understand trade-offs, you can make better money decisions.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Thinking about what you give up helps you choose what matters most.",
              conceptTag: "trade-off-benefit",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all examples of a trade-off.",
              scenario: null,
              choices: [
                "Buying game credits instead of saving for headphones",
                "Choosing one snack because money is limited",
                "Getting both items when you can afford both",
                "Using allowance for a toy instead of school fundraiser donation",
              ],
              correctAnswer: [
                "Buying game credits instead of saving for headphones",
                "Choosing one snack because money is limited",
                "Using allowance for a toy instead of school fundraiser donation",
              ],
              explanation:
                "A trade-off happens when one choice replaces another.",
              conceptTag: "trade-off-examples",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "You have $20. Option A costs $13 and Option B costs $9. If you choose A, how much money remains?",
              scenario: null,
              choices: [],
              correctAnswer: 7,
              explanation:
                "20 minus 13 equals 7. That leftover amount may change what else you can choose.",
              conceptTag: "trade-off-math",
              difficulty: "easy",
            },
          ],
        },
        {
          id: "level_2_lesson_4_pause_before_you_buy",
          slug: "level-2-lesson-4-pause-before-you-buy",
          levelNumber: 2,
          lessonNumber: 4,
          sortOrder: 4,
          title: "Pause Before You Buy",
          topic: "impulse buying",
          type: "normal_lesson",
          shortDescription:
            "Learn a pause strategy to avoid impulse purchases and make calmer choices.",
          scenarioIntro:
            "An ad says \"today only\" and Maya feels pressured to buy now. She uses a pause checklist before deciding.",
          learningObjectives: [
            "Identify impulse-buy triggers",
            "Use a simple pause checklist",
            "Decide based on needs, goals, and budget",
          ],
          rewardKbucks: 18,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 11,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "What is impulse buying?",
              scenario: null,
              choices: [
                "Buying quickly without a plan",
                "Saving for a goal",
                "Comparing prices first",
                "Asking if you really need it",
              ],
              correctAnswer: "Buying quickly without a plan",
              explanation:
                "Impulse buying skips thinking time. That often leads to regret.",
              conceptTag: "impulse-definition",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which pause step is best first?",
              scenario:
                "You see a limited-time hoodie online and feel excited to buy instantly.",
              choices: [
                "Click buy right away",
                "Wait, check your budget, and review your goal",
                "Ask random strangers",
                "Buy two in case",
              ],
              correctAnswer: "Wait, check your budget, and review your goal",
              explanation:
                "A short pause helps your brain move from excitement to smart decision-making.",
              conceptTag: "pause-strategy",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Waiting one day before buying a want can help you decide better.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "A time gap reduces pressure and helps you see if you still want the item.",
              conceptTag: "cooling-off",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all good pause questions.",
              scenario: null,
              choices: [
                "Do I need this now?",
                "Does this fit my budget?",
                "Will I still want this tomorrow?",
                "Can I buy it just because my friend did?",
              ],
              correctAnswer: [
                "Do I need this now?",
                "Does this fit my budget?",
                "Will I still want this tomorrow?",
              ],
              explanation:
                "These questions help you make a thoughtful decision rather than a rushed one.",
              conceptTag: "pause-checklist",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "You have $22. A shirt costs $19, and you want to keep at least $8 saved. How much too expensive is the shirt right now?",
              scenario: null,
              choices: [],
              correctAnswer: 5,
              explanation:
                "If you keep $8 saved, you can spend only $14. The $19 shirt is $5 over that limit.",
              conceptTag: "impulse-math",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_2_capstone_needs_vs_wants_checkpoint",
          slug: "level-2-capstone-needs-vs-wants-checkpoint",
          levelNumber: 2,
          lessonNumber: null,
          sortOrder: 5,
          title: "Needs vs Wants Checkpoint",
          topic: "capstone review",
          type: "capstone_quiz",
          shortDescription:
            "Use priority and pause skills to answer mixed scenarios.",
          scenarioIntro: null,
          learningObjectives: [
            "Differentiate needs and wants consistently",
            "Apply trade-off thinking",
            "Use pause habits before purchasing",
          ],
          rewardKbucks: null,
          rewardKbucksBase: 30,
          rewardKbucksBonusRules: STANDARD_CAPSTONE_BONUS_RULES,
          estimatedMinutes: 13,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Which is usually a need?",
              scenario: null,
              choices: ["School calculator", "New game skin", "Candy pack", "Glow stickers"],
              correctAnswer: "School calculator",
              explanation:
                "A school calculator supports required schoolwork.",
              conceptTag: "needs-identification",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "What should come first?",
              scenario:
                "You have $15. Bus fare for tomorrow is $4. A toy costs $15.",
              choices: ["Toy", "Bus fare", "Neither", "Borrow from a friend and buy toy"],
              correctAnswer: "Bus fare",
              explanation:
                "Transportation for school is a need and should be covered first.",
              conceptTag: "prioritize-needs",
              difficulty: "easy",
            },
            {
              type: "multiple_choice",
              prompt: "Opportunity cost is...",
              scenario: null,
              choices: [
                "the option you give up",
                "the biggest item in the store",
                "always free",
                "the same as tax",
              ],
              correctAnswer: "the option you give up",
              explanation:
                "You give up one option when you pick another.",
              conceptTag: "opportunity-cost",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Impulse buying usually includes careful planning.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "False",
              explanation:
                "Impulse buying is fast and emotional, not planned.",
              conceptTag: "impulse-definition",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "You have $24. Need item: $10. Want item: $11. How much remains after buying both?",
              scenario: null,
              choices: [],
              correctAnswer: 3,
              explanation:
                "24 minus 10 minus 11 equals 3.",
              conceptTag: "combined-math",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all strong pause-before-buy steps.",
              scenario: null,
              choices: [
                "Check your budget",
                "Wait a little",
                "Think about your goal",
                "Buy instantly because of hype",
              ],
              correctAnswer: ["Check your budget", "Wait a little", "Think about your goal"],
              explanation:
                "These steps reduce rushed decisions and protect your goals.",
              conceptTag: "pause-steps",
              difficulty: "medium",
            },
            {
              type: "scenario_choice",
              prompt: "Which choice shows best prioritizing?",
              scenario:
                "You need poster board for class and also want a new keychain. You can afford only one today.",
              choices: [
                "Buy keychain",
                "Buy poster board",
                "Buy neither and complain",
                "Take poster board from someone else",
              ],
              correctAnswer: "Buy poster board",
              explanation:
                "Required class materials should come before extras.",
              conceptTag: "school-priority",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Wants are bad and should never be purchased.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "False",
              explanation:
                "Wants are okay when they fit your plan and budget.",
              conceptTag: "wants-balanced-view",
              difficulty: "medium",
            },
          ],
        },
      ],
    }),
    buildLevel({
      id: "level_3_saving",
      levelNumber: 3,
      slug: "saving",
      title: "Saving",
      focusSummary:
        "Kids build savings goals, delayed gratification skills, and simple saving routines.",
      shortDescription:
        "Learn how small choices and habits can grow into big wins over time.",
      estimatedTotalMinutes: 56,
      totalLessons: 5,
      progressionMetadata: {
        unlocksAfterLevelNumber: 2,
        roadmapLabel: "Grow Your Savings",
        milestoneRewardKbucks: 50,
      },
      lessons: [
        {
          id: "level_3_lesson_1_why_saving_helps",
          slug: "level-3-lesson-1-why-saving-helps",
          levelNumber: 3,
          lessonNumber: 1,
          sortOrder: 1,
          title: "Why Saving Helps",
          topic: "saving purpose",
          type: "normal_lesson",
          shortDescription:
            "Understand how saving gives choices, safety, and progress toward goals.",
          scenarioIntro:
            "When Eli's headphones break, he can replace them fast because he saved part of his weekly allowance.",
          learningObjectives: [
            "Explain why saving is useful",
            "Connect saving to flexibility and confidence",
            "Identify times when saved money helps",
          ],
          rewardKbucks: 12,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 9,
          difficulty: "easy",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Why is saving useful?",
              scenario: null,
              choices: [
                "It helps you be ready for future needs or goals",
                "It makes prices disappear",
                "It means you can never have fun",
                "It works only for adults",
              ],
              correctAnswer: "It helps you be ready for future needs or goals",
              explanation:
                "Savings give you options when something important comes up.",
              conceptTag: "saving-benefit",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "What does saving allow here?",
              scenario:
                "Your soccer ball pops before weekend practice.",
              choices: [
                "You can replace it if you have savings",
                "You must always cancel plans",
                "You should stop all goals",
                "You can only borrow",
              ],
              correctAnswer: "You can replace it if you have savings",
              explanation:
                "Savings act like a cushion for surprises.",
              conceptTag: "saving-cushion",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Saving a little each week can still make a big difference over time.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Small, steady saving grows into larger amounts.",
              conceptTag: "small-steps",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "If you save $4 each week for 5 weeks, how much do you save?",
              scenario: null,
              choices: [],
              correctAnswer: 20,
              explanation:
                "4 times 5 equals 20.",
              conceptTag: "saving-math",
              difficulty: "easy",
            },
            {
              type: "multiple_choice",
              prompt: "Which sentence best describes saving?",
              scenario: null,
              choices: [
                "Keeping part of your money for later use",
                "Spending everything quickly",
                "Ignoring your goals",
                "Buying only snacks",
              ],
              correctAnswer: "Keeping part of your money for later use",
              explanation:
                "Saving means choosing to keep some money for future needs or plans.",
              conceptTag: "saving-definition",
              difficulty: "easy",
            },
          ],
        },
        {
          id: "level_3_lesson_2_setting_a_savings_goal",
          slug: "level-3-lesson-2-setting-a-savings-goal",
          levelNumber: 3,
          lessonNumber: 2,
          sortOrder: 2,
          title: "Setting a Savings Goal",
          topic: "goal setting",
          type: "normal_lesson",
          shortDescription:
            "Turn a wish into a clear savings goal with amount and timeline.",
          scenarioIntro:
            "Rae wants a $48 skateboard helmet. She writes her target amount and weekly savings plan.",
          learningObjectives: [
            "Set specific savings goals",
            "Estimate time needed to reach a goal",
            "Track progress and adjust when needed",
          ],
          rewardKbucks: 14,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 10,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "A strong savings goal should include...",
              scenario: null,
              choices: [
                "what you are saving for and how much",
                "only a random idea",
                "no target amount",
                "a secret you never check",
              ],
              correctAnswer: "what you are saving for and how much",
              explanation:
                "Clear goals work best when they are specific and measurable.",
              conceptTag: "goal-quality",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "Your goal is $36. You save $6 each week. How many weeks do you need?",
              scenario: null,
              choices: [],
              correctAnswer: 6,
              explanation:
                "36 divided by 6 equals 6 weeks.",
              conceptTag: "goal-timeline-math",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which plan is clearest?",
              scenario: "You want a new backpack soon.",
              choices: [
                "I will save sometime",
                "I will save $5 weekly for a $40 backpack",
                "I hope money appears",
                "I will spend first and maybe save later",
              ],
              correctAnswer: "I will save $5 weekly for a $40 backpack",
              explanation:
                "This plan includes an amount, a timeline, and a target.",
              conceptTag: "clear-plan",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Checking your progress can keep you motivated.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Seeing progress makes goals feel real and reachable.",
              conceptTag: "progress-tracking",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all good goal habits.",
              scenario: null,
              choices: [
                "Write the goal where you can see it",
                "Track savings each week",
                "Change the goal every day for no reason",
                "Celebrate milestones",
              ],
              correctAnswer: [
                "Write the goal where you can see it",
                "Track savings each week",
                "Celebrate milestones",
              ],
              explanation:
                "Consistent habits keep your goal visible and easier to reach.",
              conceptTag: "goal-habits",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_3_lesson_3_waiting_for_something_better",
          slug: "level-3-lesson-3-waiting-for-something-better",
          levelNumber: 3,
          lessonNumber: 3,
          sortOrder: 3,
          title: "Waiting for Something Better",
          topic: "delayed gratification",
          type: "normal_lesson",
          shortDescription:
            "Practice delaying small rewards now to reach bigger rewards later.",
          scenarioIntro:
            "Tariq can buy a small toy today or wait two weeks for the bigger one he really wants.",
          learningObjectives: [
            "Understand delayed gratification",
            "Compare short-term and long-term rewards",
            "Use strategies to stick with waiting",
          ],
          rewardKbucks: 16,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 11,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Delayed gratification means...",
              scenario: null,
              choices: [
                "waiting now for a better result later",
                "always spending immediately",
                "never having goals",
                "buying what friends choose",
              ],
              correctAnswer: "waiting now for a better result later",
              explanation:
                "You delay a small reward to reach a bigger or more important one.",
              conceptTag: "delayed-gratification-definition",
              difficulty: "medium",
            },
            {
              type: "scenario_choice",
              prompt: "Which choice shows delayed gratification?",
              scenario:
                "You have $9. A small toy is $9, but the sports bottle you really want is $15.",
              choices: [
                "Buy the small toy now",
                "Save more to buy the sports bottle",
                "Spend on candy instead",
                "Give up on both",
              ],
              correctAnswer: "Save more to buy the sports bottle",
              explanation:
                "You are choosing patience to get what matters more to you.",
              conceptTag: "delayed-gratification-choice",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Waiting can be hard, but strategies can make it easier.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Reminders, goal pictures, and progress tracking help you stay focused.",
              conceptTag: "self-control-tools",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all strategies that help you wait.",
              scenario: null,
              choices: [
                "Keep your goal picture visible",
                "Track each savings step",
                "Spend whenever you feel bored",
                "Ask a parent to help you stick to a plan",
              ],
              correctAnswer: [
                "Keep your goal picture visible",
                "Track each savings step",
                "Ask a parent to help you stick to a plan",
              ],
              explanation:
                "These strategies reduce impulse decisions and keep your goal in mind.",
              conceptTag: "waiting-strategies",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "You save $3 each week. How much in 4 weeks for your bigger goal?",
              scenario: null,
              choices: [],
              correctAnswer: 12,
              explanation:
                "3 times 4 equals 12.",
              conceptTag: "delayed-reward-math",
              difficulty: "easy",
            },
          ],
        },
        {
          id: "level_3_lesson_4_building_a_saving_habit",
          slug: "level-3-lesson-4-building-a-saving-habit",
          levelNumber: 3,
          lessonNumber: 4,
          sortOrder: 4,
          title: "Building a Saving Habit",
          topic: "saving routines",
          type: "normal_lesson",
          shortDescription:
            "Create repeatable routines that make saving automatic and easier to keep.",
          scenarioIntro:
            "Every Friday, Nia puts 30% of her allowance into savings before deciding what to spend.",
          learningObjectives: [
            "Design a simple saving routine",
            "Use percentages or fixed amounts consistently",
            "Review and adjust habits over time",
          ],
          rewardKbucks: 20,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 11,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Which routine is best for building a habit?",
              scenario: null,
              choices: [
                "Save a set amount every week",
                "Save only when you remember",
                "Spend all first and save maybe later",
                "Skip tracking",
              ],
              correctAnswer: "Save a set amount every week",
              explanation:
                "Consistency is the core of a strong saving habit.",
              conceptTag: "habit-consistency",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "You get $10 weekly and save $3 each week. How much after 6 weeks?",
              scenario: null,
              choices: [],
              correctAnswer: 18,
              explanation:
                "3 times 6 equals 18.",
              conceptTag: "habit-math",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which choice protects your habit?",
              scenario:
                "You planned to save $4 today, but you see a new snack trend at school.",
              choices: [
                "Save first, then decide with what is left",
                "Skip saving every time a trend appears",
                "Spend all and restart next month",
                "Ignore your goal tracker",
              ],
              correctAnswer: "Save first, then decide with what is left",
              explanation:
                "Paying your savings first helps your habit survive distractions.",
              conceptTag: "save-first",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Reviewing your routine can help you improve it.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Checking what works lets you adjust your plan and stay motivated.",
              conceptTag: "habit-review",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all parts of a solid savings routine.",
              scenario: null,
              choices: [
                "Choose a regular saving day",
                "Set a target amount",
                "Track progress",
                "Change rules every hour",
              ],
              correctAnswer: ["Choose a regular saving day", "Set a target amount", "Track progress"],
              explanation:
                "A clear routine needs consistency, targets, and tracking.",
              conceptTag: "routine-elements",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_3_capstone_saving_checkpoint",
          slug: "level-3-capstone-saving-checkpoint",
          levelNumber: 3,
          lessonNumber: null,
          sortOrder: 5,
          title: "Saving Checkpoint",
          topic: "capstone review",
          type: "capstone_quiz",
          shortDescription:
            "Apply saving skills across goals, habits, and delayed gratification.",
          scenarioIntro: null,
          learningObjectives: [
            "Demonstrate practical saving decisions",
            "Use math to estimate progress",
            "Connect habits to long-term success",
          ],
          rewardKbucks: null,
          rewardKbucksBase: 30,
          rewardKbucksBonusRules: STANDARD_CAPSTONE_BONUS_RULES,
          estimatedMinutes: 13,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Saving is most helpful because it...",
              scenario: null,
              choices: [
                "gives you options later",
                "removes all choices",
                "guarantees instant rewards",
                "only works for adults",
              ],
              correctAnswer: "gives you options later",
              explanation:
                "Savings provide flexibility and support for future goals.",
              conceptTag: "saving-value",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "You save $5 a week for 7 weeks. How much total?",
              scenario: null,
              choices: [],
              correctAnswer: 35,
              explanation:
                "5 times 7 equals 35.",
              conceptTag: "saving-total",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "What is the better long-term move?",
              scenario:
                "You can buy a small toy now for $10 or keep saving for a $25 bike light you really want.",
              choices: [
                "Buy small toy now every time",
                "Keep saving for the bike light",
                "Spend on random snacks",
                "Quit saving forever",
              ],
              correctAnswer: "Keep saving for the bike light",
              explanation:
                "This shows delayed gratification and goal focus.",
              conceptTag: "delayed-gratification",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "A savings goal should include a target amount.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Targets make goals measurable and easier to track.",
              conceptTag: "goal-setup",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all ways to strengthen a saving habit.",
              scenario: null,
              choices: [
                "Save on a regular day",
                "Track each deposit",
                "Spend first and save only if anything remains",
                "Review progress weekly",
              ],
              correctAnswer: ["Save on a regular day", "Track each deposit", "Review progress weekly"],
              explanation:
                "Good habits are consistent and visible.",
              conceptTag: "habit-strength",
              difficulty: "medium",
            },
            {
              type: "scenario_choice",
              prompt: "Which is the strongest goal statement?",
              scenario: null,
              choices: [
                "I want stuff",
                "I will save $4 each week for a $32 basketball",
                "Maybe I save sometime",
                "I will only spend",
              ],
              correctAnswer: "I will save $4 each week for a $32 basketball",
              explanation:
                "This goal is clear, specific, and trackable.",
              conceptTag: "goal-clarity",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "You saved $18 and then added $7. What is your new total?",
              scenario: null,
              choices: [],
              correctAnswer: 25,
              explanation:
                "18 plus 7 equals 25.",
              conceptTag: "progress-math",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Even small savings deposits can help reach a big goal over time.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Consistency matters more than huge deposits.",
              conceptTag: "small-consistent-saves",
              difficulty: "easy",
            },
          ],
        },
      ],
    }),
    buildLevel({
      id: "level_4_earning",
      levelNumber: 4,
      slug: "earning",
      title: "Earning",
      focusSummary:
        "Kids learn how effort, time, and responsibility connect to earning money.",
      shortDescription:
        "Explore practical ways to earn and how to make thoughtful choices with earned money.",
      estimatedTotalMinutes: 56,
      totalLessons: 5,
      progressionMetadata: {
        unlocksAfterLevelNumber: 3,
        roadmapLabel: "Earn With Purpose",
        milestoneRewardKbucks: 55,
      },
      lessons: [
        {
          id: "level_4_lesson_1_how_people_earn_money",
          slug: "level-4-lesson-1-how-people-earn-money",
          levelNumber: 4,
          lessonNumber: 1,
          sortOrder: 1,
          title: "How People Earn Money",
          topic: "earning basics",
          type: "normal_lesson",
          shortDescription:
            "See how jobs, services, and useful work create earnings.",
          scenarioIntro:
            "From teachers and chefs to dog walkers and babysitters, people earn by doing work others value.",
          learningObjectives: [
            "Identify common earning paths",
            "Connect value provided to payment received",
            "Understand why effort and reliability matter",
          ],
          rewardKbucks: 12,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 9,
          difficulty: "easy",
          questions: [
            {
              type: "multiple_choice",
              prompt: "People usually earn money by...",
              scenario: null,
              choices: [
                "doing work or services",
                "hoping for random gifts",
                "ignoring responsibilities",
                "buying things they do not need",
              ],
              correctAnswer: "doing work or services",
              explanation:
                "Earning comes from giving effort and value through work.",
              conceptTag: "earning-work",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which example shows earning?",
              scenario: null,
              choices: [
                "Helping neighbors water plants for agreed payment",
                "Taking a sibling's allowance",
                "Spending all your money instantly",
                "Waiting for money with no plan",
              ],
              correctAnswer: "Helping neighbors water plants for agreed payment",
              explanation:
                "Earning involves a clear task and agreed value.",
              conceptTag: "earning-example",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Reliable work can lead to more earning opportunities.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "When people can trust your work, they are more likely to hire you again.",
              conceptTag: "reliability",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all ways teens might earn money responsibly.",
              scenario: null,
              choices: [
                "Pet sitting with permission",
                "Tutoring a younger student",
                "Selling something that is not theirs",
                "Helping at a family yard sale",
              ],
              correctAnswer: [
                "Pet sitting with permission",
                "Tutoring a younger student",
                "Helping at a family yard sale",
              ],
              explanation:
                "Responsible earning respects ownership, safety, and agreements.",
              conceptTag: "earning-responsibility",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "You earn $6 for one task and $9 for another. Total earnings?",
              scenario: null,
              choices: [],
              correctAnswer: 15,
              explanation:
                "6 plus 9 equals 15.",
              conceptTag: "earning-total",
              difficulty: "easy",
            },
          ],
        },
        {
          id: "level_4_lesson_2_work_time_and_value",
          slug: "level-4-lesson-2-work-time-and-value",
          levelNumber: 4,
          lessonNumber: 2,
          sortOrder: 2,
          title: "Work, Time, and Value",
          topic: "time effort value",
          type: "normal_lesson",
          shortDescription:
            "Learn why the time and effort needed for a task affect what it is worth.",
          scenarioIntro:
            "Two tasks pay different amounts because one takes longer and needs more skill.",
          learningObjectives: [
            "Connect time and effort to value",
            "Compare jobs by scope and difficulty",
            "Build fair expectations about pay",
          ],
          rewardKbucks: 14,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 10,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Why might one job pay more than another?",
              scenario: null,
              choices: [
                "It takes more time or skill",
                "The person asked louder",
                "The weather changed",
                "Because someone wanted to",
              ],
              correctAnswer: "It takes more time or skill",
              explanation:
                "More difficult or longer tasks often have higher value.",
              conceptTag: "job-value",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which payment seems more fair?",
              scenario:
                "Task A: 10 minutes watering plants. Task B: 90 minutes yard cleanup.",
              choices: [
                "Same payment for both no matter what",
                "Higher payment for Task B",
                "Lower payment for Task B",
                "No payment for either",
              ],
              correctAnswer: "Higher payment for Task B",
              explanation:
                "Task B takes much longer effort, so a higher payment is reasonable.",
              conceptTag: "fair-value",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Time spent and quality of work both matter.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Reliable, careful work creates more value than rushing through tasks.",
              conceptTag: "quality",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "You earn $4 per task and complete 3 tasks. How much earned?",
              scenario: null,
              choices: [],
              correctAnswer: 12,
              explanation:
                "4 times 3 equals 12.",
              conceptTag: "rate-math",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all factors that can affect what a job is worth.",
              scenario: null,
              choices: [
                "How long it takes",
                "How difficult it is",
                "How carefully it is done",
                "How shiny your shoes are",
              ],
              correctAnswer: ["How long it takes", "How difficult it is", "How carefully it is done"],
              explanation:
                "Value is linked to time, effort, and quality, not random details.",
              conceptTag: "value-factors",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_4_lesson_3_earning_at_home",
          slug: "level-4-lesson-3-earning-at-home",
          levelNumber: 4,
          lessonNumber: 3,
          sortOrder: 3,
          title: "Earning at Home",
          topic: "home earning agreements",
          type: "normal_lesson",
          shortDescription:
            "Use clear agreements for extra responsibilities and payment at home.",
          scenarioIntro:
            "Dante and his parent agree on extra weekend tasks and a clear reward plan.",
          learningObjectives: [
            "Create clear earn-at-home agreements",
            "Separate normal responsibilities from extra paid tasks",
            "Build trust through follow-through",
          ],
          rewardKbucks: 16,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 11,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "A strong home earning agreement should include...",
              scenario: null,
              choices: [
                "task details and payment amount",
                "only a guess",
                "no deadline",
                "a surprise with no plan",
              ],
              correctAnswer: "task details and payment amount",
              explanation:
                "Clear expectations prevent confusion and build fairness.",
              conceptTag: "agreement-details",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which action builds trust most?",
              scenario:
                "You agreed to organize the garage shelves by Sunday for payment.",
              choices: [
                "Complete it on time and check in",
                "Do half and say done",
                "Forget and ask for money anyway",
                "Complain and quit",
              ],
              correctAnswer: "Complete it on time and check in",
              explanation:
                "Following through makes future earning opportunities more likely.",
              conceptTag: "follow-through",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Regular family responsibilities and extra paid tasks are always the same thing.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "False",
              explanation:
                "Many families separate expected chores from extra paid work.",
              conceptTag: "responsibility-vs-extra",
              difficulty: "medium",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all good agreement habits.",
              scenario: null,
              choices: [
                "Agree on task quality",
                "Agree on deadline",
                "Agree on payment",
                "Leave everything unclear",
              ],
              correctAnswer: ["Agree on task quality", "Agree on deadline", "Agree on payment"],
              explanation:
                "Clear agreements reduce arguments and keep things fair.",
              conceptTag: "agreement-habits",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "You earn $5 for washing windows and $4 for folding laundry. Total?",
              scenario: null,
              choices: [],
              correctAnswer: 9,
              explanation:
                "5 plus 4 equals 9.",
              conceptTag: "home-earning-math",
              difficulty: "easy",
            },
          ],
        },
        {
          id: "level_4_lesson_4_earning_and_choosing",
          slug: "level-4-lesson-4-earning-and-choosing",
          levelNumber: 4,
          lessonNumber: 4,
          sortOrder: 4,
          title: "Earning and Choosing",
          topic: "using earned money",
          type: "normal_lesson",
          shortDescription:
            "Decide how to split earnings among spending, saving, and goals.",
          scenarioIntro:
            "After earning from weekend jobs, Priya chooses how much to save, spend, and keep for a future goal.",
          learningObjectives: [
            "Make a plan for earned money",
            "Balance enjoyment and future goals",
            "Avoid spending all earnings instantly",
          ],
          rewardKbucks: 20,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 11,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "What is a smart first step after earning money?",
              scenario: null,
              choices: [
                "Make a simple plan for save and spend",
                "Spend all immediately",
                "Hide it and never track it",
                "Lend it out without thinking",
              ],
              correctAnswer: "Make a simple plan for save and spend",
              explanation:
                "A quick plan keeps earnings useful and intentional.",
              conceptTag: "post-earning-plan",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which split is strongest for this goal?",
              scenario:
                "You earned $20 and want to save for a $40 pair of cleats.",
              choices: [
                "Save $10 and spend $10",
                "Spend all $20 now",
                "Save $1 only",
                "Throw away your plan",
              ],
              correctAnswer: "Save $10 and spend $10",
              explanation:
                "This split balances now and later while moving clearly toward the goal.",
              conceptTag: "earning-split",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "You earned $18 and decide to save $7. How much can you spend?",
              scenario: null,
              choices: [],
              correctAnswer: 11,
              explanation:
                "18 minus 7 equals 11.",
              conceptTag: "split-math",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Earning money means you should spend all of it right away.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "False",
              explanation:
                "Saving part of earnings helps you build stronger options.",
              conceptTag: "earn-save-balance",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all good choices for earned money.",
              scenario: null,
              choices: [
                "Save for a bigger goal",
                "Spend some on a planned want",
                "Track what you used",
                "Pretend math does not matter",
              ],
              correctAnswer: ["Save for a bigger goal", "Spend some on a planned want", "Track what you used"],
              explanation:
                "Planning, tracking, and balancing make earnings work better for you.",
              conceptTag: "earned-money-choices",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_4_capstone_earning_checkpoint",
          slug: "level-4-capstone-earning-checkpoint",
          levelNumber: 4,
          lessonNumber: null,
          sortOrder: 5,
          title: "Earning Checkpoint",
          topic: "capstone review",
          type: "capstone_quiz",
          shortDescription:
            "Test your understanding of earning, value, and wise use of earned money.",
          scenarioIntro: null,
          learningObjectives: [
            "Show understanding of fair earning",
            "Apply value and effort concepts",
            "Use balanced post-earning choices",
          ],
          rewardKbucks: null,
          rewardKbucksBase: 30,
          rewardKbucksBonusRules: STANDARD_CAPSTONE_BONUS_RULES,
          estimatedMinutes: 13,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Earning usually happens when you...",
              scenario: null,
              choices: [
                "provide work or service value",
                "wait with no effort",
                "copy someone else's answers",
                "wish loudly",
              ],
              correctAnswer: "provide work or service value",
              explanation:
                "Earnings are tied to contribution and effort.",
              conceptTag: "earning-core",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which payment is more fair?",
              scenario:
                "Job A takes 15 minutes. Job B takes 2 hours and needs more effort.",
              choices: [
                "Same exact pay always",
                "Higher pay for Job B",
                "Lower pay for Job B",
                "No pay for either",
              ],
              correctAnswer: "Higher pay for Job B",
              explanation:
                "Fair pay often matches time and difficulty.",
              conceptTag: "fair-pay",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Clear agreements help avoid confusion about earning tasks.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Details about task, deadline, and pay support fairness.",
              conceptTag: "agreement-clarity",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "You earned $8 on Saturday and $12 on Sunday. Total earnings?",
              scenario: null,
              choices: [],
              correctAnswer: 20,
              explanation:
                "8 plus 12 equals 20.",
              conceptTag: "earnings-addition",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all actions that show responsibility when earning.",
              scenario: null,
              choices: [
                "Finish agreed task",
                "Communicate if delayed",
                "Ignore quality",
                "Track what you earned",
              ],
              correctAnswer: ["Finish agreed task", "Communicate if delayed", "Track what you earned"],
              explanation:
                "Responsibility includes follow-through, communication, and tracking.",
              conceptTag: "earning-responsibility",
              difficulty: "medium",
            },
            {
              type: "scenario_choice",
              prompt: "What is the best next step after earning $15?",
              scenario:
                "You want to buy a $25 art set next month.",
              choices: [
                "Spend all $15 now",
                "Save a strong portion and plan the rest",
                "Forget the art set",
                "Hide money and never check it",
              ],
              correctAnswer: "Save a strong portion and plan the rest",
              explanation:
                "A plan keeps your goal realistic and on track.",
              conceptTag: "goal-after-earning",
              difficulty: "medium",
            },
            {
              type: "multiple_choice",
              prompt: "Which statement is most accurate?",
              scenario: null,
              choices: [
                "Reliable work can create repeat opportunities",
                "Quality does not matter",
                "Time never matters",
                "All jobs should pay the same",
              ],
              correctAnswer: "Reliable work can create repeat opportunities",
              explanation:
                "People trust and rehire workers who do consistent, quality work.",
              conceptTag: "reliability-value",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Earning and managing money are both important skills.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "How you use earnings matters as much as how you earn them.",
              conceptTag: "earn-manage-link",
              difficulty: "easy",
            },
          ],
        },
      ],
    }),
    buildLevel({
      id: "level_5_spending_and_budgeting",
      levelNumber: 5,
      slug: "spending-and-budgeting",
      title: "Spending & Budgeting",
      focusSummary:
        "Kids learn to compare prices, set limits, and plan purchases with simple budgets.",
      shortDescription:
        "Finish the roadmap by turning smart spending into repeatable budgeting habits.",
      estimatedTotalMinutes: 58,
      totalLessons: 5,
      progressionMetadata: {
        unlocksAfterLevelNumber: 4,
        roadmapLabel: "Plan Every Purchase",
        milestoneRewardKbucks: 60,
      },
      lessons: [
        {
          id: "level_5_lesson_1_spend_smart",
          slug: "level-5-lesson-1-spend-smart",
          levelNumber: 5,
          lessonNumber: 1,
          sortOrder: 1,
          title: "Spend Smart",
          topic: "intentional spending",
          type: "normal_lesson",
          shortDescription:
            "Use a spend-smart checklist before you buy.",
          scenarioIntro:
            "Owen checks price, need, and budget before buying online game add-ons.",
          learningObjectives: [
            "Use a simple smart-spending checklist",
            "Avoid common money mistakes",
            "Match spending to goals and limits",
          ],
          rewardKbucks: 13,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 10,
          difficulty: "easy",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Smart spending means...",
              scenario: null,
              choices: [
                "buying with a plan and checking your budget",
                "buying anything on impulse",
                "always choosing the most expensive item",
                "never checking price",
              ],
              correctAnswer: "buying with a plan and checking your budget",
              explanation:
                "Smart spending is thoughtful and connected to your budget.",
              conceptTag: "smart-spending-definition",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "What is the better move?",
              scenario:
                "You have $18 and want headphones for $16, but still need $5 for school lunch this week.",
              choices: [
                "Buy headphones now",
                "Wait and keep lunch money safe",
                "Spend all and borrow later",
                "Buy random snacks instead",
              ],
              correctAnswer: "Wait and keep lunch money safe",
              explanation:
                "Smart spending protects important needs first.",
              conceptTag: "protect-needs",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Checking whether a purchase fits your budget is part of spending smart.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Budget checks prevent overspending and stress.",
              conceptTag: "budget-check",
              difficulty: "easy",
            },
            {
              type: "short_numeric",
              prompt: "You have $30 and spend $12. How much remains?",
              scenario: null,
              choices: [],
              correctAnswer: 18,
              explanation:
                "30 minus 12 equals 18.",
              conceptTag: "spending-math",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all smart spending questions.",
              scenario: null,
              choices: [
                "Do I need this now?",
                "Can I afford this without breaking my plan?",
                "Did I compare options?",
                "Should I buy it just because a friend did?",
              ],
              correctAnswer: [
                "Do I need this now?",
                "Can I afford this without breaking my plan?",
                "Did I compare options?",
              ],
              explanation:
                "Good decisions come from your own needs, budget, and comparison, not social pressure.",
              conceptTag: "smart-checklist",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_5_lesson_2_compare_before_you_buy",
          slug: "level-5-lesson-2-compare-before-you-buy",
          levelNumber: 5,
          lessonNumber: 2,
          sortOrder: 2,
          title: "Compare Before You Buy",
          topic: "price comparison",
          type: "normal_lesson",
          shortDescription:
            "Practice comparing prices, quality, and value before deciding.",
          scenarioIntro:
            "Two stores sell similar water bottles at different prices and quality levels.",
          learningObjectives: [
            "Compare items by price and quality",
            "Avoid overpaying",
            "Choose better value for money",
          ],
          rewardKbucks: 15,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 10,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Why compare before buying?",
              scenario: null,
              choices: [
                "To find better value",
                "To make shopping slower for no reason",
                "To always buy the cheapest item only",
                "To avoid thinking",
              ],
              correctAnswer: "To find better value",
              explanation:
                "Comparing helps you choose an option that fits both your budget and needs.",
              conceptTag: "comparison-purpose",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which option is better value here?",
              scenario:
                "Bottle A costs $10 and lasts one month. Bottle B costs $14 and lasts a school year.",
              choices: [
                "Bottle A always",
                "Bottle B because it lasts much longer",
                "Either, no difference",
                "Buy both immediately",
              ],
              correctAnswer: "Bottle B because it lasts much longer",
              explanation:
                "A slightly higher price can be smarter if quality and durability are much better.",
              conceptTag: "value-over-price",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "Store 1 price: $18. Store 2 price: $15. How much do you save by choosing Store 2?",
              scenario: null,
              choices: [],
              correctAnswer: 3,
              explanation:
                "18 minus 15 equals 3.",
              conceptTag: "price-difference",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "The cheapest item is always the best choice.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "False",
              explanation:
                "Best value includes quality and how long the item lasts, not only price.",
              conceptTag: "best-value",
              difficulty: "medium",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all things to compare before buying.",
              scenario: null,
              choices: [
                "Price",
                "Quality or durability",
                "Return policy",
                "Only the color",
              ],
              correctAnswer: ["Price", "Quality or durability", "Return policy"],
              explanation:
                "A full comparison includes cost, quality, and purchase conditions.",
              conceptTag: "comparison-checklist",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_5_lesson_3_make_a_simple_budget",
          slug: "level-5-lesson-3-make-a-simple-budget",
          levelNumber: 5,
          lessonNumber: 3,
          sortOrder: 3,
          title: "Make a Simple Budget",
          topic: "budget planning",
          type: "normal_lesson",
          shortDescription:
            "Create a basic budget with categories for needs, wants, and savings.",
          scenarioIntro:
            "Ava uses a three-part budget: save, needs, and wants. This keeps her spending organized.",
          learningObjectives: [
            "Define what a budget is",
            "Create a simple category plan",
            "Track spending against planned amounts",
          ],
          rewardKbucks: 17,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 12,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "A budget is...",
              scenario: null,
              choices: [
                "a plan for how to use your money",
                "a random shopping list",
                "only for adults with jobs",
                "a type of wallet",
              ],
              correctAnswer: "a plan for how to use your money",
              explanation:
                "Budgets help you assign money on purpose.",
              conceptTag: "budget-definition",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which budget split is balanced?",
              scenario:
                "You have $20 for the week and want to include savings.",
              choices: [
                "Save $0, spend $20 on wants",
                "Save some, set money for needs, and keep a want amount",
                "Spend all on one item",
                "Do not track anything",
              ],
              correctAnswer: "Save some, set money for needs, and keep a want amount",
              explanation:
                "Balanced budgets include more than just wants.",
              conceptTag: "budget-balance",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "Your budget is $25. You plan to save $8 and spend $9 on needs. How much is left for wants?",
              scenario: null,
              choices: [],
              correctAnswer: 8,
              explanation:
                "25 minus 8 minus 9 equals 8.",
              conceptTag: "budget-math",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "Tracking what you spent helps you improve your next budget.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Tracking shows what worked and what needs adjustment.",
              conceptTag: "budget-tracking",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all common budget categories for kids.",
              scenario: null,
              choices: ["Savings", "Needs", "Wants", "Mystery spending"],
              correctAnswer: ["Savings", "Needs", "Wants"],
              explanation:
                "Clear categories make budgeting simple and useful.",
              conceptTag: "budget-categories",
              difficulty: "easy",
            },
          ],
        },
        {
          id: "level_5_lesson_4_stay_within_your_limit",
          slug: "level-5-lesson-4-stay-within-your-limit",
          levelNumber: 5,
          lessonNumber: 4,
          sortOrder: 4,
          title: "Stay Within Your Limit",
          topic: "budget discipline",
          type: "normal_lesson",
          shortDescription:
            "Practice stopping at your limit and adjusting plans when costs are too high.",
          scenarioIntro:
            "A game accessory costs more than Jordan's planned amount, so he revises his plan instead of overspending.",
          learningObjectives: [
            "Respect spending limits",
            "Adjust plans when needed",
            "Protect savings while spending",
          ],
          rewardKbucks: 22,
          rewardKbucksBase: null,
          rewardKbucksBonusRules: [],
          estimatedMinutes: 12,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "If an item is over your budget limit, what is smartest?",
              scenario: null,
              choices: [
                "Pause and choose a cheaper option or wait",
                "Buy anyway",
                "Ignore your budget forever",
                "Spend your savings without a plan",
              ],
              correctAnswer: "Pause and choose a cheaper option or wait",
              explanation:
                "Staying within limits keeps your plan and goals safe.",
              conceptTag: "limit-choice",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which response shows strong budget discipline?",
              scenario:
                "You planned $12 for shoes, but your favorite pair costs $18.",
              choices: [
                "Buy for $18 and ignore plan",
                "Find a pair near $12 or save more first",
                "Spend your lunch budget",
                "Ask to borrow and forget repayment",
              ],
              correctAnswer: "Find a pair near $12 or save more first",
              explanation:
                "You can adjust timing or options without breaking your limit.",
              conceptTag: "discipline",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "Your spending limit is $14. You already spent $9. How much can you still spend?",
              scenario: null,
              choices: [],
              correctAnswer: 5,
              explanation:
                "14 minus 9 equals 5.",
              conceptTag: "limit-math",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Changing your plan is okay when new prices are different than expected.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Budgets are tools. Smart updates keep you on track.",
              conceptTag: "plan-adjustment",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all ways to stay within a limit.",
              scenario: null,
              choices: [
                "Set a max amount before shopping",
                "Track spending during shopping",
                "Compare alternatives",
                "Ignore prices once excited",
              ],
              correctAnswer: [
                "Set a max amount before shopping",
                "Track spending during shopping",
                "Compare alternatives",
              ],
              explanation:
                "Planning plus tracking helps your budget survive real shopping moments.",
              conceptTag: "limit-strategies",
              difficulty: "medium",
            },
          ],
        },
        {
          id: "level_5_capstone_spending_and_budgeting_checkpoint",
          slug: "level-5-capstone-spending-and-budgeting-checkpoint",
          levelNumber: 5,
          lessonNumber: null,
          sortOrder: 5,
          title: "Spending & Budgeting Checkpoint",
          topic: "capstone review",
          type: "capstone_quiz",
          shortDescription:
            "Bring together smart spending, comparison, and budgeting in one final checkpoint.",
          scenarioIntro: null,
          learningObjectives: [
            "Use complete spending and budgeting flow",
            "Compare options for better value",
            "Protect limits and savings goals",
          ],
          rewardKbucks: null,
          rewardKbucksBase: 30,
          rewardKbucksBonusRules: STANDARD_CAPSTONE_BONUS_RULES,
          estimatedMinutes: 14,
          difficulty: "medium",
          questions: [
            {
              type: "multiple_choice",
              prompt: "Smart spending starts with...",
              scenario: null,
              choices: [
                "a plan and budget check",
                "instant checkout",
                "copying friends",
                "ignoring needs",
              ],
              correctAnswer: "a plan and budget check",
              explanation:
                "Plan first, then buy.",
              conceptTag: "smart-spending-start",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "Which option is better value?",
              scenario:
                "Planner A is $6 and tears quickly. Planner B is $8 and lasts all semester.",
              choices: [
                "Planner A always",
                "Planner B because durability matters",
                "Either, value is irrelevant",
                "Buy both no matter what",
              ],
              correctAnswer: "Planner B because durability matters",
              explanation:
                "Value includes how long and how well something works.",
              conceptTag: "value-comparison",
              difficulty: "medium",
            },
            {
              type: "short_numeric",
              prompt: "Your weekly budget is $28. You save $10 and spend $9 on needs. How much remains for wants?",
              scenario: null,
              choices: [],
              correctAnswer: 9,
              explanation:
                "28 minus 10 minus 9 equals 9.",
              conceptTag: "budget-calc",
              difficulty: "medium",
            },
            {
              type: "true_false",
              prompt: "If something is over your spending limit, buying it anyway is still smart budgeting.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "False",
              explanation:
                "Strong budgeting means respecting your limits.",
              conceptTag: "limit-respect",
              difficulty: "easy",
            },
            {
              type: "select_all_that_apply",
              prompt: "Select all actions that support a good budget.",
              scenario: null,
              choices: [
                "Track spending",
                "Set categories",
                "Review prices",
                "Ignore receipts",
              ],
              correctAnswer: ["Track spending", "Set categories", "Review prices"],
              explanation:
                "Budgets work best when you track and review decisions.",
              conceptTag: "budget-actions",
              difficulty: "easy",
            },
            {
              type: "scenario_choice",
              prompt: "What should you do here?",
              scenario:
                "You have $11 left in your wants budget. An item costs $13.",
              choices: [
                "Buy now and break your limit",
                "Wait or find a cheaper option",
                "Use your savings without thinking",
                "Stop budgeting forever",
              ],
              correctAnswer: "Wait or find a cheaper option",
              explanation:
                "Adjusting protects your budget and future choices.",
              conceptTag: "adjust-choice",
              difficulty: "medium",
            },
            {
              type: "multiple_choice",
              prompt: "What is the main purpose of a budget?",
              scenario: null,
              choices: [
                "To tell your money where to go",
                "To remove all fun purchases",
                "To make shopping confusing",
                "To force you to buy only one thing",
              ],
              correctAnswer: "To tell your money where to go",
              explanation:
                "A budget gives your money a job before you spend it.",
              conceptTag: "budget-purpose",
              difficulty: "easy",
            },
            {
              type: "true_false",
              prompt: "Comparing options can help you stay within budget and still get what you need.",
              scenario: null,
              choices: ["True", "False"],
              correctAnswer: "True",
              explanation:
                "Comparison helps you find better matches for your budget.",
              conceptTag: "comparison-benefit",
              difficulty: "easy",
            },
          ],
        },
      ],
    }),
  ],
};

export const curriculumLevelsSeed = curriculumSeedData.levels;

export const curriculumLessonsSeed = curriculumLevelsSeed.flatMap((level) => level.lessons);

export const curriculumQuestionsSeed = curriculumLessonsSeed.flatMap(
  (lesson) => lesson.questions
);
