import { NextResponse } from "next/server";
import {
  getCustomerSession,
} from "@/app/lib/customer-auth";

export async function GET() {
  try {
    const user =
      await getCustomerSession();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          message: "Not authenticated.",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    return NextResponse.json(
      {
        success: true,
        authenticated: true,

        user: {
          id: user.id,

          firstName:
            user.firstName,

          lastName:
            user.lastName,

          email:
            user.email,

          phone:
            user.phone,

          address:
            user.address,

          city:
            user.city,

          state:
            user.state,

          pincode:
            user.pincode,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "Customer profile error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        authenticated: false,
        message:
          "Unable to load profile.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}