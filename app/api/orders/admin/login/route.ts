import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
} from "@/app/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const password =
      typeof body?.password === "string"
        ? body.password.trim()
        : "";

    const adminPassword =
      process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      console.error(
        "ADMIN_PASSWORD is not configured."
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Admin authentication is not configured.",
        },
        { status: 500 }
      );
    }

    if (!password) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please enter the admin password.",
        },
        { status: 400 }
      );
    }

    if (password !== adminPassword) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Incorrect admin password.",
        },
        { status: 401 }
      );
    }

    const response = NextResponse.json(
      {
        success: true,
        message:
          "Admin login successful.",
      },
      { status: 200 }
    );

    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: "authenticated",

      httpOnly: true,

      secure:
        process.env.NODE_ENV ===
        "production",

      sameSite: "lax",

      path: "/",

      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error(
      "Admin login error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to login.",
      },
      { status: 500 }
    );
  }
}