import { NextResponse } from "next/server";

import {
  isAdminAuthenticated,
} from "@/app/lib/admin-auth";

/*
 * =========================================================
 * GET /api/orders/status
 * =========================================================
 */

export async function GET() {
  try {
    const authenticated =
      await isAdminAuthenticated();

    return NextResponse.json(
      {
        success: true,
        authenticated,
      },
      {
        status: authenticated
          ? 200
          : 401,

        headers: {
          "Cache-Control":
            "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "Admin status error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        authenticated: false,
        message:
          "Unable to check admin status.",
      },
      {
        status: 500,
      }
    );
  }
}