import { NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb";
import bcrypt from "bcryptjs";

const CUSTOMER_COOKIE_NAME =
  "novyra_customer_session";

function cleanString(value: unknown): string {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function response(
  body: Record<string, unknown>,
  status: number
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control":
        "no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}

export async function POST(request: Request) {
  try {
    /*
     * =====================================================
     * READ REQUEST
     * =====================================================
     */

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return response(
        {
          success: false,
          message: "Invalid request body.",
        },
        400
      );
    }

    if (
      !body ||
      typeof body !== "object"
    ) {
      return response(
        {
          success: false,
          message: "Invalid request body.",
        },
        400
      );
    }

    const data =
      body as Record<string, unknown>;

    /*
     * =====================================================
     * EMAIL + PASSWORD
     * =====================================================
     */

    const email =
      cleanString(data.email).toLowerCase();

    const password =
      typeof data.password === "string"
        ? data.password
        : "";

    if (!email || !password) {
      return response(
        {
          success: false,
          message:
            "Email and password are required.",
        },
        400
      );
    }

    /*
     * =====================================================
     * DATABASE
     * =====================================================
     */

    const client =
      await clientPromise;

    const db =
      client.db("novyra");

    const usersCollection =
      db.collection("users");

    /*
     * =====================================================
     * FIND USER
     * =====================================================
     */

    const user =
      await usersCollection.findOne({
        email,
      });

    if (!user) {
      return response(
        {
          success: false,
          message:
            "Invalid email or password.",
        },
        401
      );
    }

    /*
     * =====================================================
     * PASSWORD CHECK
     * =====================================================
     */

    const passwordHash =
      typeof user.passwordHash === "string"
        ? user.passwordHash
        : "";

    if (!passwordHash) {
      return response(
        {
          success: false,
          message:
            "This account cannot be logged in.",
        },
        401
      );
    }

    const passwordMatches =
      await bcrypt.compare(
        password,
        passwordHash
      );

    if (!passwordMatches) {
      return response(
        {
          success: false,
          message:
            "Invalid email or password.",
        },
        401
      );
    }

    /*
     * =====================================================
     * CUSTOMER ID
     * =====================================================
     */

    const customerId =
      user._id.toString();

    /*
     * =====================================================
     * CREATE RESPONSE
     * =====================================================
     */

    const result =
      NextResponse.json(
        {
          success: true,

          message:
            "Login successful.",

          user: {
            id: customerId,

            firstName:
              typeof user.firstName ===
              "string"
                ? user.firstName
                : "",

            lastName:
              typeof user.lastName ===
              "string"
                ? user.lastName
                : "",

            email:
              typeof user.email ===
              "string"
                ? user.email
                : "",

            phone:
              typeof user.phone ===
              "string"
                ? user.phone
                : "",
          },
        },
        {
          status: 200,

          headers: {
            "Cache-Control":
              "no-store, no-cache, must-revalidate",
            Pragma: "no-cache",
            Expires: "0",
          },
        }
      );

    /*
     * =====================================================
     * SET CUSTOMER SESSION COOKIE
     * =====================================================
     *
     * IMPORTANT:
     * Cookie contains ONLY MongoDB user ID.
     *
     * customer-auth.ts reads this ID and
     * loads the actual customer from MongoDB.
     */

    result.cookies.set(
      CUSTOMER_COOKIE_NAME,
      customerId,
      {
        httpOnly: true,

        sameSite: "lax",

        secure:
          process.env.NODE_ENV ===
          "production",

        path: "/",

        maxAge:
          60 * 60 * 24 * 30,
      }
    );

    /*
     * =====================================================
     * RETURN
     * =====================================================
     */

    return result;
  } catch (error) {
    console.error(
      "Customer login error:",
      error
    );

    return response(
      {
        success: false,
        message:
          "Unable to login.",
      },
      500
    );
  }
}