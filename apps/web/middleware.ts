import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

//Pages that do not require authentication.
const isPublicRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);

const isOrgFreeRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/org-selection(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  const isPublic = isPublicRoute(req);
  const isOrgFree = isOrgFreeRoute(req);

  // Only protect non-public routes
  let userId: string | null = null;
  let orgId: string | null = null;

  if (!isPublic) {
    const authResult = await auth.protect();
    userId = authResult.userId ?? null;
    orgId = authResult.orgId ?? null;
  } else {
    // For public routes, get auth state without protecting
    const authState = await auth();
    userId = authState.userId ?? null;
    orgId = authState.orgId ?? null;
  }

  // If user is authenticated but has no org, check if they're on an org-free route
  // If not on an org-free route, redirect to org-selection
  if (userId && !orgId && !isOrgFree) {
    const searchParams = new URLSearchParams({ redirectUrl: req.url });
    const orgSelection = new URL(
      `/org-selection?${searchParams.toString()}`,
      req.url
    );
    return NextResponse.redirect(orgSelection);
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
