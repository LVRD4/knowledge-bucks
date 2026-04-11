import { ok, fail } from "@/lib/api/http";
import { getAuthUserContext } from "@/lib/auth/session";

export async function GET() {
  const context = await getAuthUserContext();

  if (!context) {
    return fail(401, "Authentication required.");
  }

  return ok(context);
}
