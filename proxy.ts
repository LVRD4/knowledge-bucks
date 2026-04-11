import { NextResponse, type NextRequest } from "next/server";
import { updateSupabaseSession } from "@/lib/supabase/middleware";

const parentRoutePrefix = "/parent";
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
  const { response, user } = await updateSupabaseSession(request);
  const pathname = request.nextUrl.pathname;

  const isParentRoute = pathname.startsWith(parentRoutePrefix);
  const isProtectedApi = protectedApiPrefixes.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const isAuthRoute = publicAuthRoutes.includes(pathname);

  if ((isParentRoute || isProtectedApi) && !user) {
    if (isProtectedApi) {
      return NextResponse.json(
        { error: { message: "Authentication required." } },
        { status: 401 }
      );
    }

    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL("/parent/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
