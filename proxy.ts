import {
  NextRequest,
  NextResponse,
} from "next/server";

const ADMIN_COOKIE_NAME =
  "novyra_admin_session";

const ADMIN_LOGIN_PAGE =
  "/admin/orders/login";

const ADMIN_API_PREFIX =
  "/api/orders/admin";

export function proxy(
  request: NextRequest
) {
  const pathname =
    request.nextUrl.pathname;

  const method =
    request.method;

  // =================================================
  // ADMIN PAGE
  // =================================================

  const isAdminPage =
    pathname.startsWith("/admin");

  // =================================================
  // ADMIN API
  // =================================================

  const isAdminApi =
    pathname.startsWith(
      ADMIN_API_PREFIX
    );

  // =================================================
  // ADMIN ORDER PATCH
  // =================================================

  const isOrderPatch =
    pathname === "/api/orders" &&
    method === "PATCH";

  // =================================================
  // NORMAL WEBSITE REQUEST
  // =================================================

  if (
    !isAdminPage &&
    !isAdminApi &&
    !isOrderPatch
  ) {
    return NextResponse.next();
  }

  // =================================================
  // READ ADMIN COOKIE
  // =================================================

  const session =
    request.cookies.get(
      ADMIN_COOKIE_NAME
    )?.value;

  const authenticated =
    session === "authenticated";

  // =================================================
  // ADMIN API
  // =================================================

  if (isAdminApi) {

    // -------------------------------------------------
    // LOGIN MUST BE PUBLIC
    // -------------------------------------------------

    if (
      pathname ===
      "/api/orders/admin/login"
    ) {
      return NextResponse.next();
    }

    // -------------------------------------------------
    // STATUS IS PUBLIC
    //
    // It is used by the login page to determine
    // whether a session already exists.
    // -------------------------------------------------

    if (
      pathname ===
      "/api/orders/admin/status"
    ) {
      return NextResponse.next();
    }

    // -------------------------------------------------
    // LOGOUT
    //
    // Allow logout endpoint to run so it can
    // clear the cookie.
    // -------------------------------------------------

    if (
      pathname ===
      "/api/orders/admin/logout"
    ) {
      return NextResponse.next();
    }

    // -------------------------------------------------
    // ALL OTHER ADMIN APIs REQUIRE AUTH
    // -------------------------------------------------

    if (!authenticated) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Admin authentication required.",
        },
        {
          status: 401,
        }
      );
    }

    return NextResponse.next();
  }

  // =================================================
  // ADMIN ORDER PATCH
  // =================================================

  if (isOrderPatch) {

    if (!authenticated) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Admin authentication required.",
        },
        {
          status: 401,
        }
      );
    }

    return NextResponse.next();
  }

  // =================================================
  // ADMIN PAGES
  // =================================================

  if (isAdminPage) {

    // Login page must remain public.
    if (
      pathname ===
      ADMIN_LOGIN_PAGE
    ) {
      return NextResponse.next();
    }

    // All other /admin pages require auth.
    if (!authenticated) {
      const loginUrl =
        new URL(
          ADMIN_LOGIN_PAGE,
          request.url
        );

      return NextResponse.redirect(
        loginUrl
      );
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

// =================================================
// MATCHER
// =================================================

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/orders/admin/:path*",
    "/api/orders",
  ],
};