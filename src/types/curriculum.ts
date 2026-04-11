export type CurriculumLessonType = "normal_lesson" | "capstone_quiz";

export type CurriculumQuestionType =
  | "multiple_choice"
  | "true_false"
  | "select_all_that_apply"
  | "short_numeric"
  | "scenario_choice";

export type CurriculumDifficulty = "easy" | "medium";

export type CurriculumCorrectAnswer = string | string[] | number | boolean;

export type CurriculumQuestionSeed = {
  id: string;
  type: CurriculumQuestionType;
  prompt: string;
  scenario: string | null;
  choices: string[];
  correctAnswer: CurriculumCorrectAnswer;
  explanation: string;
  conceptTag: string;
  difficulty: CurriculumDifficulty;
  orderIndex: number;
};

export type CurriculumBonusRule = {
  minScorePercent: number;
  bonusKbucks: number;
  label: string;
};

export type CurriculumLessonSeed = {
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
  questions: CurriculumQuestionSeed[];
};

export type CurriculumLevelSeed = {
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
  lessons: CurriculumLessonSeed[];
};

export type CurriculumSeedBundle = {
  levels: CurriculumLevelSeed[];
};

export type CurriculumQuestionView = Omit<CurriculumQuestionSeed, "correctAnswer">;

export type CurriculumLessonWithQuestions = Omit<CurriculumLessonSeed, "questions"> & {
  questions: CurriculumQuestionView[];
};
