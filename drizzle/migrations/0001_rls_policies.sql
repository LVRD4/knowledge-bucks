-- Keep updated_at in sync for mutable records
CREATE OR REPLACE FUNCTION public.set_current_timestamp_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_current_timestamp_updated_at();

DROP TRIGGER IF EXISTS set_children_updated_at ON public.children;
CREATE TRIGGER set_children_updated_at
BEFORE UPDATE ON public.children
FOR EACH ROW
EXECUTE FUNCTION public.set_current_timestamp_updated_at();

DROP TRIGGER IF EXISTS set_rewards_updated_at ON public.rewards;
CREATE TRIGGER set_rewards_updated_at
BEFORE UPDATE ON public.rewards
FOR EACH ROW
EXECUTE FUNCTION public.set_current_timestamp_updated_at();

-- Row level security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;

-- Profiles: each user only sees/edits own profile
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Children: only parent owner can manage children
DROP POLICY IF EXISTS "children_owner_select" ON public.children;
CREATE POLICY "children_owner_select"
ON public.children
FOR SELECT
TO authenticated
USING (parent_user_id = auth.uid());

DROP POLICY IF EXISTS "children_owner_insert" ON public.children;
CREATE POLICY "children_owner_insert"
ON public.children
FOR INSERT
TO authenticated
WITH CHECK (parent_user_id = auth.uid());

DROP POLICY IF EXISTS "children_owner_update" ON public.children;
CREATE POLICY "children_owner_update"
ON public.children
FOR UPDATE
TO authenticated
USING (parent_user_id = auth.uid())
WITH CHECK (parent_user_id = auth.uid());

DROP POLICY IF EXISTS "children_owner_delete" ON public.children;
CREATE POLICY "children_owner_delete"
ON public.children
FOR DELETE
TO authenticated
USING (parent_user_id = auth.uid());

-- Assessment catalog: readable by anyone authenticated
DROP POLICY IF EXISTS "assessment_questions_read_all" ON public.assessment_questions;
CREATE POLICY "assessment_questions_read_all"
ON public.assessment_questions
FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "assessment_options_read_all" ON public.assessment_options;
CREATE POLICY "assessment_options_read_all"
ON public.assessment_options
FOR SELECT
TO authenticated
USING (true);

-- Attempts and wallet records: parent ownership via child relationship
DROP POLICY IF EXISTS "assessment_attempts_owner_select" ON public.assessment_attempts;
CREATE POLICY "assessment_attempts_owner_select"
ON public.assessment_attempts
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.children c
    WHERE c.id = assessment_attempts.child_id
      AND c.parent_user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "assessment_attempts_owner_insert" ON public.assessment_attempts;
CREATE POLICY "assessment_attempts_owner_insert"
ON public.assessment_attempts
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.children c
    WHERE c.id = assessment_attempts.child_id
      AND c.parent_user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "wallet_transactions_owner_select" ON public.wallet_transactions;
CREATE POLICY "wallet_transactions_owner_select"
ON public.wallet_transactions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.children c
    WHERE c.id = wallet_transactions.child_id
      AND c.parent_user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "wallet_transactions_owner_insert" ON public.wallet_transactions;
CREATE POLICY "wallet_transactions_owner_insert"
ON public.wallet_transactions
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.children c
    WHERE c.id = wallet_transactions.child_id
      AND c.parent_user_id = auth.uid()
  )
);

-- Rewards: parent owns their own rewards
DROP POLICY IF EXISTS "rewards_owner_select" ON public.rewards;
CREATE POLICY "rewards_owner_select"
ON public.rewards
FOR SELECT
TO authenticated
USING (parent_user_id = auth.uid());

DROP POLICY IF EXISTS "rewards_owner_insert" ON public.rewards;
CREATE POLICY "rewards_owner_insert"
ON public.rewards
FOR INSERT
TO authenticated
WITH CHECK (parent_user_id = auth.uid());

DROP POLICY IF EXISTS "rewards_owner_update" ON public.rewards;
CREATE POLICY "rewards_owner_update"
ON public.rewards
FOR UPDATE
TO authenticated
USING (parent_user_id = auth.uid())
WITH CHECK (parent_user_id = auth.uid());

-- Reward requests: parent owns lifecycle
DROP POLICY IF EXISTS "reward_requests_owner_select" ON public.reward_requests;
CREATE POLICY "reward_requests_owner_select"
ON public.reward_requests
FOR SELECT
TO authenticated
USING (parent_user_id = auth.uid());

DROP POLICY IF EXISTS "reward_requests_owner_insert" ON public.reward_requests;
CREATE POLICY "reward_requests_owner_insert"
ON public.reward_requests
FOR INSERT
TO authenticated
WITH CHECK (parent_user_id = auth.uid());

DROP POLICY IF EXISTS "reward_requests_owner_update" ON public.reward_requests;
CREATE POLICY "reward_requests_owner_update"
ON public.reward_requests
FOR UPDATE
TO authenticated
USING (parent_user_id = auth.uid())
WITH CHECK (parent_user_id = auth.uid());
