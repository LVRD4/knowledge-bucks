INSERT INTO public.assessment_questions (id, topic_key, prompt, difficulty, sort_order, is_active)
VALUES
  ('11111111-1111-1111-1111-111111111001', 'foundations', 'You have $20. A toy costs $15 and a book costs $12. What should you consider?', 'easy', 1, true),
  ('11111111-1111-1111-1111-111111111002', 'foundations', 'What does saving money mean?', 'easy', 2, true),
  ('11111111-1111-1111-1111-111111111003', 'foundations', 'Which is a need rather than a want?', 'easy', 3, true),
  ('11111111-1111-1111-1111-111111111004', 'foundations', 'You earn $10 for chores. What is a smart choice?', 'easy', 4, true),
  ('11111111-1111-1111-1111-111111111005', 'foundations', 'What is a budget?', 'medium', 5, true),
  ('11111111-1111-1111-1111-111111111006', 'saving', 'If you save $5 per week, how much will you have in 8 weeks?', 'easy', 6, true),
  ('11111111-1111-1111-1111-111111111007', 'earning', 'Which task usually earns money?', 'easy', 7, true),
  ('11111111-1111-1111-1111-111111111008', 'budgeting', 'What should you do before buying something expensive?', 'medium', 8, true),
  ('11111111-1111-1111-1111-111111111009', 'budgeting', 'If your allowance is $25 and you spend $18, how much is left?', 'easy', 9, true),
  ('11111111-1111-1111-1111-111111111010', 'goals', 'A savings goal helps you:', 'medium', 10, true)
ON CONFLICT (topic_key, sort_order) DO NOTHING;

INSERT INTO public.assessment_options (question_id, option_text, sort_order, is_correct)
VALUES
  ('11111111-1111-1111-1111-111111111001', 'Buy the toy because it is cheaper', 1, false),
  ('11111111-1111-1111-1111-111111111001', 'Buy the book because books are better', 2, false),
  ('11111111-1111-1111-1111-111111111001', 'Check if you have enough for both', 3, true),
  ('11111111-1111-1111-1111-111111111001', 'Ask for more money', 4, false),

  ('11111111-1111-1111-1111-111111111002', 'Spending money on sale items', 1, false),
  ('11111111-1111-1111-1111-111111111002', 'Keeping money to use later', 2, true),
  ('11111111-1111-1111-1111-111111111002', 'Giving money to friends', 3, false),
  ('11111111-1111-1111-1111-111111111002', 'Hiding money under your bed', 4, false),

  ('11111111-1111-1111-1111-111111111003', 'Video game', 1, false),
  ('11111111-1111-1111-1111-111111111003', 'Candy', 2, false),
  ('11111111-1111-1111-1111-111111111003', 'Healthy food', 3, true),
  ('11111111-1111-1111-1111-111111111003', 'Toys', 4, false),

  ('11111111-1111-1111-1111-111111111004', 'Spend it all immediately', 1, false),
  ('11111111-1111-1111-1111-111111111004', 'Save some and spend some', 2, true),
  ('11111111-1111-1111-1111-111111111004', 'Lose it', 3, false),
  ('11111111-1111-1111-1111-111111111004', 'Give it away immediately', 4, false),

  ('11111111-1111-1111-1111-111111111005', 'A plan for how to use your money', 1, true),
  ('11111111-1111-1111-1111-111111111005', 'A type of wallet', 2, false),
  ('11111111-1111-1111-1111-111111111005', 'Money from parents', 3, false),
  ('11111111-1111-1111-1111-111111111005', 'A savings account only', 4, false),

  ('11111111-1111-1111-1111-111111111006', '$20', 1, false),
  ('11111111-1111-1111-1111-111111111006', '$30', 2, false),
  ('11111111-1111-1111-1111-111111111006', '$40', 3, true),
  ('11111111-1111-1111-1111-111111111006', '$80', 4, false),

  ('11111111-1111-1111-1111-111111111007', 'Completing chores for agreed payment', 1, true),
  ('11111111-1111-1111-1111-111111111007', 'Ignoring responsibilities', 2, false),
  ('11111111-1111-1111-1111-111111111007', 'Spending all your balance', 3, false),
  ('11111111-1111-1111-1111-111111111007', 'Borrowing without repaying', 4, false),

  ('11111111-1111-1111-1111-111111111008', 'Check your budget and compare options', 1, true),
  ('11111111-1111-1111-1111-111111111008', 'Buy first and think later', 2, false),
  ('11111111-1111-1111-1111-111111111008', 'Ask friends to decide', 3, false),
  ('11111111-1111-1111-1111-111111111008', 'Avoid planning', 4, false),

  ('11111111-1111-1111-1111-111111111009', '$5', 1, false),
  ('11111111-1111-1111-1111-111111111009', '$7', 2, true),
  ('11111111-1111-1111-1111-111111111009', '$12', 3, false),
  ('11111111-1111-1111-1111-111111111009', '$18', 4, false),

  ('11111111-1111-1111-1111-111111111010', 'Track progress and stay focused', 1, true),
  ('11111111-1111-1111-1111-111111111010', 'Spend with no plan', 2, false),
  ('11111111-1111-1111-1111-111111111010', 'Forget priorities', 3, false),
  ('11111111-1111-1111-1111-111111111010', 'Avoid saving', 4, false)
ON CONFLICT (question_id, sort_order) DO NOTHING;
