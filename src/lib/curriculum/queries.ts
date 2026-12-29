import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  curriculumLessons,
  curriculumLevels,
  curriculumQuestions,
} from "@/lib/db/schema";
import type {
  CurriculumLessonSeed,
  CurriculumLessonWithQuestions,
  CurriculumLevelSeed,
  CurriculumQuestionSeed,
  CurriculumQuestionView,
} from "@/src/types/curriculum";

function toQuestionView(
  question: typeof curriculumQuestions.$inferSelect,
  includeCorrectAnswer: boolean
): CurriculumQuestionView | CurriculumQuestionSeed {
  const base = {
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    scenario: question.scenario,
    choices: (question.choices ?? []) as string[],
    explanation: question.explanation,
    conceptTag: question.conceptTag,
    difficulty: question.difficulty as "easy" | "medium",
    orderIndex: question.orderIndex,
  };

  if (!includeCorrectAnswer) {
    return base;
  }

  return {
    ...base,
    correctAnswer: question.correctAnswer as CurriculumQuestionSeed["correctAnswer"],
  };
}

function toQuestionSeed(
  question: typeof curriculumQuestions.$inferSelect
): CurriculumQuestionSeed {
  return toQuestionView(question, true) as CurriculumQuestionSeed;
}

function toLessonSeed(
  lesson: typeof curriculumLessons.$inferSelect
): Omit<CurriculumLessonSeed, "questions"> {
  return {
    id: lesson.id,
    slug: lesson.slug,
    levelNumber: lesson.levelNumber,
    lessonNumber: lesson.lessonNumber,
    sortOrder: lesson.sortOrder,
    title: lesson.title,
    topic: lesson.topic,
    type: lesson.type,
    shortDescription: lesson.shortDescription,
    scenarioIntro: lesson.scenarioIntro,
    learningObjectives: (lesson.learningObjectives ?? []) as string[],
    rewardKbucks: lesson.rewardKbucks,
    rewardKbucksBase: lesson.rewardKbucksBase,
    rewardKbucksBonusRules:
      (lesson.rewardKbucksBonusRules as CurriculumLessonSeed["rewardKbucksBonusRules"]) ?? [],
    estimatedMinutes: lesson.estimatedMinutes,
    difficulty: lesson.difficulty as "easy" | "medium",
  };
}

export async function getAllCurriculumLevels(): Promise<CurriculumLevelSeed[]> {
  const levels = await getDb().query.curriculumLevels.findMany({
    where: eq(curriculumLevels.isActive, true),
    orderBy: [asc(curriculumLevels.levelNumber)],
  });

  const lessons = await getDb().query.curriculumLessons.findMany({
    where: eq(curriculumLessons.isActive, true),
    orderBy: [asc(curriculumLessons.levelNumber), asc(curriculumLessons.sortOrder)],
  });

  const lessonsByLevel = new Map<string, typeof lessons>();
  for (const lesson of lessons) {
    const existing = lessonsByLevel.get(lesson.levelId) ?? [];
    existing.push(lesson);
    lessonsByLevel.set(lesson.levelId, existing);
  }

  return levels.map((level) => ({
    id: level.id,
    levelNumber: level.levelNumber,
    slug: level.slug,
    title: level.title,
    focusSummary: level.focusSummary,
    shortDescription: level.shortDescription,
    estimatedTotalMinutes: level.estimatedTotalMinutes,
    totalLessons: level.totalLessons,
    progressionMetadata: level.progressionMetadata as CurriculumLevelSeed["progressionMetadata"],
    lessons: (lessonsByLevel.get(level.id) ?? []).map((lesson) => ({
      ...toLessonSeed(lesson),
      questions: [],
    })),
  }));
}

export async function getLessonsForLevel(
  levelNumber: number
): Promise<Array<Omit<CurriculumLessonSeed, "questions">>> {
  const lessons = await getDb().query.curriculumLessons.findMany({
    where: and(
      eq(curriculumLessons.levelNumber, levelNumber),
      eq(curriculumLessons.isActive, true)
    ),
    orderBy: [asc(curriculumLessons.sortOrder)],
  });

  return lessons.map(toLessonSeed);
}

export async function getLessonWithQuestions(
  lessonSlug: string
): Promise<CurriculumLessonWithQuestions | null> {
  const lesson = await getDb().query.curriculumLessons.findFirst({
    where: and(
      eq(curriculumLessons.slug, lessonSlug),
      eq(curriculumLessons.isActive, true)
    ),
  });

  if (!lesson) {
    return null;
  }

  const questions = await getDb().query.curriculumQuestions.findMany({
    where: and(
      eq(curriculumQuestions.lessonId, lesson.id),
      eq(curriculumQuestions.isActive, true)
    ),
    orderBy: [asc(curriculumQuestions.orderIndex)],
  });

  return {
    ...toLessonSeed(lesson),
    questions: questions.map((question) => toQuestionView(question, false)),
  };
}

export async function getCapstoneQuizWithQuestions(
  levelNumber: number
): Promise<CurriculumLessonWithQuestions | null> {
  const capstone = await getDb().query.curriculumLessons.findFirst({
    where: and(
      eq(curriculumLessons.levelNumber, levelNumber),
      eq(curriculumLessons.type, "capstone_quiz"),
      eq(curriculumLessons.isActive, true)
    ),
  });

  if (!capstone) {
    return null;
  }

  const questions = await getDb().query.curriculumQuestions.findMany({
    where: and(
      eq(curriculumQuestions.lessonId, capstone.id),
      eq(curriculumQuestions.isActive, true)
    ),
    orderBy: [asc(curriculumQuestions.orderIndex)],
  });

  return {
    ...toLessonSeed(capstone),
    questions: questions.map((question) => toQuestionView(question, false)),
  };
}

export async function getLessonWithAnswerKey(
  lessonSlug: string
): Promise<CurriculumLessonSeed | null> {
  const lesson = await getDb().query.curriculumLessons.findFirst({
    where: and(
      eq(curriculumLessons.slug, lessonSlug),
      eq(curriculumLessons.isActive, true)
    ),
  });

  if (!lesson) {
    return null;
  }

  const questions = await getDb().query.curriculumQuestions.findMany({
    where: and(
      eq(curriculumQuestions.lessonId, lesson.id),
      eq(curriculumQuestions.isActive, true)
    ),
    orderBy: [asc(curriculumQuestions.orderIndex)],
  });

  return {
    ...toLessonSeed(lesson),
    questions: questions.map(toQuestionSeed),
  };
}

export async function getCapstoneQuizWithAnswerKey(
  levelNumber: number
): Promise<CurriculumLessonSeed | null> {
  const capstone = await getDb().query.curriculumLessons.findFirst({
    where: and(
      eq(curriculumLessons.levelNumber, levelNumber),
      eq(curriculumLessons.type, "capstone_quiz"),
      eq(curriculumLessons.isActive, true)
    ),
  });

  if (!capstone) {
    return null;
  }

  const questions = await getDb().query.curriculumQuestions.findMany({
    where: and(
      eq(curriculumQuestions.lessonId, capstone.id),
      eq(curriculumQuestions.isActive, true)
    ),
    orderBy: [asc(curriculumQuestions.orderIndex)],
  });

  return {
    ...toLessonSeed(capstone),
    questions: questions.map(toQuestionSeed),
  };
}
