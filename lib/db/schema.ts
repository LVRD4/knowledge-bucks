import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgSchema,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const auth = pgSchema("auth");

export const authUsers = auth.table("users", {
  id: uuid("id").primaryKey(),
  email: text("email"),
});

export const profileRoleEnum = pgEnum("profile_role", ["parent", "child"]);
export const walletTransactionTypeEnum = pgEnum("wallet_transaction_type", [
  "earn",
  "spend",
  "adjustment",
]);
export const rewardRequestStatusEnum = pgEnum("reward_request_status", [
  "pending",
  "approved",
  "denied",
]);
export const curriculumLessonTypeEnum = pgEnum("curriculum_lesson_type", [
  "normal_lesson",
  "capstone_quiz",
]);
export const curriculumQuestionTypeEnum = pgEnum("curriculum_question_type", [
  "multiple_choice",
  "true_false",
  "select_all_that_apply",
  "short_numeric",
  "scenario_choice",
]);

export const profiles = pgTable("profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  role: profileRoleEnum("role").notNull().default("parent"),
  fullName: text("full_name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const children = pgTable(
  "children",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    parentUserId: uuid("parent_user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    age: integer("age"),
    learningLevel: text("learning_level").notNull().default("beginner"),
    avatarUrl: text("avatar_url"),
    kbucksBalance: integer("kbucks_balance").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    parentIdx: index("children_parent_idx").on(table.parentUserId),
    ageCheck: check("children_age_check", sql`${table.age} IS NULL OR ${table.age} > 0`),
  })
);

export const assessmentQuestions = pgTable(
  "assessment_questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    topicKey: text("topic_key").notNull(),
    prompt: text("prompt").notNull(),
    difficulty: text("difficulty").notNull().default("medium"),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    topicSortUnique: uniqueIndex("questions_topic_sort_unique").on(
      table.topicKey,
      table.sortOrder
    ),
  })
);

export const assessmentOptions = pgTable(
  "assessment_options",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => assessmentQuestions.id, { onDelete: "cascade" }),
    optionText: text("option_text").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    isCorrect: boolean("is_correct").notNull().default(false),
  },
  (table) => ({
    questionSortUnique: uniqueIndex("question_options_sort_unique").on(
      table.questionId,
      table.sortOrder
    ),
    questionIdx: index("question_options_question_idx").on(table.questionId),
  })
);

export const assessmentAttempts = pgTable(
  "assessment_attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    childId: uuid("child_id")
      .notNull()
      .references(() => children.id, { onDelete: "cascade" }),
    score: integer("score").notNull(),
    totalQuestions: integer("total_questions").notNull(),
    pointsAwarded: integer("points_awarded").notNull().default(0),
    answerMap: jsonb("answer_map").notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    childIdx: index("assessment_attempts_child_idx").on(table.childId),
  })
);

export const rewards = pgTable(
  "rewards",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    parentUserId: uuid("parent_user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull(),
    cost: integer("cost").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    parentIdx: index("rewards_parent_idx").on(table.parentUserId),
    costCheck: check("rewards_cost_check", sql`${table.cost} > 0`),
  })
);

export const rewardRequests = pgTable(
  "reward_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    rewardId: uuid("reward_id")
      .notNull()
      .references(() => rewards.id, { onDelete: "cascade" }),
    childId: uuid("child_id")
      .notNull()
      .references(() => children.id, { onDelete: "cascade" }),
    parentUserId: uuid("parent_user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    status: rewardRequestStatusEnum("status").notNull().default("pending"),
    notes: text("notes"),
    requestedAt: timestamp("requested_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
  },
  (table) => ({
    parentIdx: index("reward_requests_parent_idx").on(table.parentUserId),
    childIdx: index("reward_requests_child_idx").on(table.childId),
    statusIdx: index("reward_requests_status_idx").on(table.status),
  })
);

export const walletTransactions = pgTable(
  "wallet_transactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    childId: uuid("child_id")
      .notNull()
      .references(() => children.id, { onDelete: "cascade" }),
    transactionType: walletTransactionTypeEnum("transaction_type").notNull(),
    amount: integer("amount").notNull(),
    source: text("source").notNull(),
    metadata: jsonb("metadata").notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    childIdx: index("wallet_transactions_child_idx").on(table.childId),
  })
);

export const curriculumLevels = pgTable(
  "curriculum_levels",
  {
    id: text("id").primaryKey(),
    levelNumber: integer("level_number").notNull(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    focusSummary: text("focus_summary").notNull(),
    shortDescription: text("short_description").notNull(),
    progressionMetadata: jsonb("progression_metadata")
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    estimatedTotalMinutes: integer("estimated_total_minutes").notNull().default(0),
    totalLessons: integer("total_lessons").notNull().default(5),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    levelNumberUnique: uniqueIndex("curriculum_levels_level_number_unique").on(
      table.levelNumber
    ),
    slugUnique: uniqueIndex("curriculum_levels_slug_unique").on(table.slug),
  })
);

export const curriculumLessons = pgTable(
  "curriculum_lessons",
  {
    id: text("id").primaryKey(),
    levelId: text("level_id")
      .notNull()
      .references(() => curriculumLevels.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    levelNumber: integer("level_number").notNull(),
    lessonNumber: integer("lesson_number"),
    sortOrder: integer("sort_order").notNull(),
    title: text("title").notNull(),
    topic: text("topic").notNull(),
    type: curriculumLessonTypeEnum("type").notNull(),
    shortDescription: text("short_description").notNull(),
    scenarioIntro: text("scenario_intro"),
    learningObjectives: jsonb("learning_objectives")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    rewardKbucks: integer("reward_kbucks"),
    rewardKbucksBase: integer("reward_kbucks_base"),
    rewardKbucksBonusRules: jsonb("reward_kbucks_bonus_rules")
      .$type<Array<Record<string, unknown>>>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    estimatedMinutes: integer("estimated_minutes").notNull(),
    difficulty: text("difficulty").notNull(),
    questionCount: integer("question_count").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    slugUnique: uniqueIndex("curriculum_lessons_slug_unique").on(table.slug),
    levelSortUnique: uniqueIndex("curriculum_lessons_level_sort_unique").on(
      table.levelId,
      table.sortOrder
    ),
    levelIdx: index("curriculum_lessons_level_idx").on(table.levelId),
    typeIdx: index("curriculum_lessons_type_idx").on(table.type),
    lessonNumberCheck: check(
      "curriculum_lessons_lesson_number_check",
      sql`${table.lessonNumber} IS NULL OR ${table.lessonNumber} > 0`
    ),
  })
);

export const curriculumQuestions = pgTable(
  "curriculum_questions",
  {
    id: text("id").primaryKey(),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => curriculumLessons.id, { onDelete: "cascade" }),
    orderIndex: integer("order_index").notNull(),
    type: curriculumQuestionTypeEnum("type").notNull(),
    prompt: text("prompt").notNull(),
    scenario: text("scenario"),
    choices: jsonb("choices").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    correctAnswer: jsonb("correct_answer").notNull(),
    explanation: text("explanation").notNull(),
    conceptTag: text("concept_tag").notNull(),
    difficulty: text("difficulty").notNull(),
    metadata: jsonb("metadata")
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    lessonOrderUnique: uniqueIndex("curriculum_questions_lesson_order_unique").on(
      table.lessonId,
      table.orderIndex
    ),
    lessonIdx: index("curriculum_questions_lesson_idx").on(table.lessonId),
    typeIdx: index("curriculum_questions_type_idx").on(table.type),
  })
);

export type Profile = typeof profiles.$inferSelect;
export type Child = typeof children.$inferSelect;
export type NewChild = typeof children.$inferInsert;
export type Reward = typeof rewards.$inferSelect;
export type NewReward = typeof rewards.$inferInsert;
export type CurriculumLevel = typeof curriculumLevels.$inferSelect;
export type CurriculumLesson = typeof curriculumLessons.$inferSelect;
export type CurriculumQuestion = typeof curriculumQuestions.$inferSelect;
