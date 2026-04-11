# Knowledge Bucks API Contract

## Auth
- `POST /api/auth/sign-up-parent`
  - body: `{ fullName, email, password }`
  - creates a Supabase auth user and parent profile.
- `POST /api/auth/sign-in`
  - body: `{ email, password }`
  - starts parent session cookies.
- `POST /api/auth/sign-out`
  - invalidates current session.
- `GET /api/auth/me`
  - returns authenticated profile context.

## Parent & Child Management
- `GET /api/children`
  - list all child profiles for authenticated parent.
- `POST /api/children`
  - body: `{ displayName, age?, learningLevel? }`
  - parent-only child profile creation.
- `GET /api/parent/overview`
  - aggregate data for parent dashboard.

## Assessments
- `GET /api/questions?topicKey=<optional>`
  - returns active questions with options.
- `POST /api/assessment/submit`
  - body:
    - `{ childId, answers: [{ questionId, optionId }] }`
  - scores submission and awards K-Bucks.

## Curriculum
- `GET /api/curriculum/levels`
  - returns all curriculum levels with ordered lessons (without question payloads).
- `GET /api/curriculum/levels/:levelNumber/lessons`
  - returns ordered lessons for one level.
- `GET /api/curriculum/lessons/:lessonSlug`
  - returns one lesson with question content (frontend-safe, no correct answers).
- `GET /api/curriculum/capstone/:levelNumber`
  - returns the capstone quiz for one level with question content.

## Wallet
- `GET /api/wallet/:childId`
  - parent-scoped wallet summary + transactions.

## Rewards
- `GET /api/rewards?active=true|false`
  - list parent rewards.
- `POST /api/rewards`
  - body: `{ name, description, cost, isActive? }`
  - create reward.
- `PATCH /api/rewards/:rewardId`
  - body: `{ name?, description?, cost?, isActive? }`
  - update reward.
- `DELETE /api/rewards/:rewardId`
  - soft-delete (sets `isActive=false`).

## Reward Requests
- `GET /api/reward-requests`
  - list reward requests for parent.
- `POST /api/reward-requests`
  - body: `{ childId, rewardId, notes? }`
  - create pending request.
- `PATCH /api/reward-requests/:requestId`
  - body: `{ status: "approved" | "denied", notes? }`
  - parent approval flow.
