CREATE TYPE "public"."curriculum_lesson_type" AS ENUM('normal_lesson', 'capstone_quiz');--> statement-breakpoint
CREATE TYPE "public"."curriculum_question_type" AS ENUM('multiple_choice', 'true_false', 'select_all_that_apply', 'short_numeric', 'scenario_choice');--> statement-breakpoint
CREATE TABLE "curriculum_lessons" (
	"id" text PRIMARY KEY NOT NULL,
	"level_id" text NOT NULL,
	"slug" text NOT NULL,
	"level_number" integer NOT NULL,
	"lesson_number" integer,
	"sort_order" integer NOT NULL,
	"title" text NOT NULL,
	"topic" text NOT NULL,
	"type" "curriculum_lesson_type" NOT NULL,
	"short_description" text NOT NULL,
	"scenario_intro" text,
	"learning_objectives" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"reward_kbucks" integer,
	"reward_kbucks_base" integer,
	"reward_kbucks_bonus_rules" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"estimated_minutes" integer NOT NULL,
	"difficulty" text NOT NULL,
	"question_count" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "curriculum_lessons_lesson_number_check" CHECK ("curriculum_lessons"."lesson_number" IS NULL OR "curriculum_lessons"."lesson_number" > 0)
);
--> statement-breakpoint
CREATE TABLE "curriculum_levels" (
	"id" text PRIMARY KEY NOT NULL,
	"level_number" integer NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"focus_summary" text NOT NULL,
	"short_description" text NOT NULL,
	"progression_metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"estimated_total_minutes" integer DEFAULT 0 NOT NULL,
	"total_lessons" integer DEFAULT 5 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "curriculum_questions" (
	"id" text PRIMARY KEY NOT NULL,
	"lesson_id" text NOT NULL,
	"order_index" integer NOT NULL,
	"type" "curriculum_question_type" NOT NULL,
	"prompt" text NOT NULL,
	"scenario" text,
	"choices" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"correct_answer" jsonb NOT NULL,
	"explanation" text NOT NULL,
	"concept_tag" text NOT NULL,
	"difficulty" text NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "curriculum_lessons" ADD CONSTRAINT "curriculum_lessons_level_id_curriculum_levels_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."curriculum_levels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum_questions" ADD CONSTRAINT "curriculum_questions_lesson_id_curriculum_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."curriculum_lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "curriculum_lessons_slug_unique" ON "curriculum_lessons" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "curriculum_lessons_level_sort_unique" ON "curriculum_lessons" USING btree ("level_id","sort_order");--> statement-breakpoint
CREATE INDEX "curriculum_lessons_level_idx" ON "curriculum_lessons" USING btree ("level_id");--> statement-breakpoint
CREATE INDEX "curriculum_lessons_type_idx" ON "curriculum_lessons" USING btree ("type");--> statement-breakpoint
CREATE UNIQUE INDEX "curriculum_levels_level_number_unique" ON "curriculum_levels" USING btree ("level_number");--> statement-breakpoint
CREATE UNIQUE INDEX "curriculum_levels_slug_unique" ON "curriculum_levels" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "curriculum_questions_lesson_order_unique" ON "curriculum_questions" USING btree ("lesson_id","order_index");--> statement-breakpoint
CREATE INDEX "curriculum_questions_lesson_idx" ON "curriculum_questions" USING btree ("lesson_id");--> statement-breakpoint
CREATE INDEX "curriculum_questions_type_idx" ON "curriculum_questions" USING btree ("type");