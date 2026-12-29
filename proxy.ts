import { NextResponse, type NextRequest } from "next/server";
import { isBackendConfigured } from "@/lib/env";
import { updateSupabaseSession } from "@/lib/supabase/middleware";

const protectedApiPrefixes = [
  "/api/children",
  "/api/rewards",
  "/api/reward-requests",
  "/api/wallet",
  "/api/assessment/submit",
  "/api/parent",
];
const publicAuthRoutes = ["/sign-in", "/sign-up"];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isApi = pathname.startsWith("/api/");

  // Without Supabase settings only the game is available.
  if (!isBackendConfigured()) {
    return isApi
      ? NextResponse.json(
          { error: { message: "Accounts are not set up on this site." } },
          { status: 503 }
        )
      : NextResponse.redirect(new URL("/play", request.url));
  }

  const { response, user } = await updateSupabaseSession(request);

  const isParentRoute = pathname.startsWith("/parent");
  const isProtectedApi = protectedApiPrefixes.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (isProtectedApi && !user) {
    return NextResponse.json(
      { error: { message: "Authentication required." } },
      { status: 401 }
    );
  }

  if (isParentRoute && !user) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (publicAuthRoutes.includes(pathname) && user) {
    return NextResponse.redirect(new URL("/parent/dashboard", request.url));
  }

  return response;
}

// The game at "/play" is left out on purpose: playing never contacts Supabase.
export const config = {
  matcher: ["/parent/:path*", "/sign-in", "/sign-up", "/api/:path*"],
};
