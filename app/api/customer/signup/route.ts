import { NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb";
import bcrypt from "bcryptjs";

type SignupBody = {
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  phone?: unknown;
  password?: unknown;
};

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
      "Cache-Control": "no-store",
    },
  });
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  try {
    let body: SignupBody;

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

    const firstName = cleanString(body.firstName);
    const lastName = cleanString(body.lastName);
    const email = cleanString(body.email).toLowerCase();
    const phone = cleanString(body.phone);
    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    if (
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !password
    ) {
      return response(
        {
          success: false,
          message: "All fields are required.",
        },
        400
      );
    }

    if (!isValidEmail(email)) {
      return response(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        400
      );
    }

    if (password.length < 8) {
      return response(
        {
          success: false,
          message:
            "Password must be at least 8 characters long.",
        },
        400
      );
    }

    if (firstName.length > 100) {
      return response(
        {
          success: false,
          message: "First name is too long.",
        },
        400
      );
    }

    if (lastName.length > 100) {
      return response(
        {
          success: false,
          message: "Last name is too long.",
        },
        400
      );
    }

    if (email.length > 254) {
      return response(
        {
          success: false,
          message: "Email address is too long.",
        },
        400
      );
    }

    if (phone.length > 30) {
      return response(
        {
          success: false,
          message: "Phone number is too long.",
        },
        400
      );
    }

    const client = await clientPromise;
    const db = client.db("novyra");

    const usersCollection =
      db.collection("users");

    const existingUser =
      await usersCollection.findOne({
        email,
      });

    if (existingUser) {
      return response(
        {
          success: false,
          message:
            "An account with this email already exists.",
        },
        409
      );
    }

    const passwordHash =
      await bcrypt.hash(password, 12);

    const now =
      new Date().toISOString();

    const newUser = {
      firstName,
      lastName,
      email,
      phone,
      passwordHash,
      address: "",
      city: "",
      state: "",
      pincode: "",
      createdAt: now,
      updatedAt: now,
    };

    const result =
      await usersCollection.insertOne(
        newUser
      );

    return response(
      {
        success: true,
        message:
          "Account created successfully.",
        user: {
          id: result.insertedId.toString(),
          firstName,
          lastName,
          email,
          phone,
        },
      },
      201
    );
  } catch (error) {
    console.error(
      "Customer signup error:",
      error
    );

    return response(
      {
        success: false,
        message:
          "Unable to create account.",
      },
      500
    );
  }
}