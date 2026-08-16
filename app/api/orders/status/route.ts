import { NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb";

/*
 * =========================================================
 * ORDER STATUS TYPES
 * =========================================================
 */

type OrderStatus =
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "REJECTED";

/*
 * =========================================================
 * RESPONSE HELPER
 * =========================================================
 */

function jsonResponse(
  body: Record<string, unknown>,
  status: number
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}

/*
 * =========================================================
 * GET /api/orders/status?orderId=NOV-XXXX
 *
 * CUSTOMER ORDER STATUS
 *
 * IMPORTANT:
 * This endpoint does NOT require admin authentication.
 *
 * It only returns safe order/payment status information.
 * Customer personal information is NOT returned.
 * =========================================================
 */

export async function GET(request: Request) {
  try {
    /*
     * -------------------------------------------------------
     * GET ORDER ID
     * -------------------------------------------------------
     */

    const url = new URL(request.url);

    const orderId =
      url.searchParams
        .get("orderId")
        ?.trim() || "";

    /*
     * -------------------------------------------------------
     * VALIDATE ORDER ID
     * -------------------------------------------------------
     */

    if (!orderId) {
      return jsonResponse(
        {
          success: false,
          status: "ERROR",
          message:
            "Order ID is required.",
        },
        400
      );
    }

    /*
     * Basic order ID length protection.
     */

    if (orderId.length > 100) {
      return jsonResponse(
        {
          success: false,
          status: "ERROR",
          message:
            "Invalid order ID.",
        },
        400
      );
    }

    /*
     * -------------------------------------------------------
     * DATABASE
     * -------------------------------------------------------
     */

    const client =
      await clientPromise;

    const db =
      client.db("novyra");

    /*
     * -------------------------------------------------------
     * FIND ORDER
     * -------------------------------------------------------
     *
     * We only search by our generated order ID.
     */

    const order =
      await db
        .collection("orders")
        .findOne(
          {
            id: orderId,
          },
          {
            projection: {
              _id: 0,
              id: 1,
              status: 1,
              amount: 1,
              createdAt: 1,
              updatedAt: 1,
            },
          }
        );

    /*
     * -------------------------------------------------------
     * ORDER NOT FOUND
     * -------------------------------------------------------
     */

    if (!order) {
      return jsonResponse(
        {
          success: false,
          status: "NOT_FOUND",
          message:
            "Order not found.",
        },
        404
      );
    }

    /*
     * -------------------------------------------------------
     * VALIDATE STORED STATUS
     * -------------------------------------------------------
     */

    const storedStatus =
      order.status as OrderStatus;

    if (
      storedStatus !==
        "PENDING_VERIFICATION" &&
      storedStatus !== "VERIFIED" &&
      storedStatus !== "REJECTED"
    ) {
      return jsonResponse(
        {
          success: false,
          status: "ERROR",
          message:
            "Invalid order status.",
        },
        500
      );
    }

    /*
     * -------------------------------------------------------
     * CUSTOMER RESPONSE
     * -------------------------------------------------------
     *
     * IMPORTANT:
     *
     * We intentionally DO NOT return:
     *
     * - customer name
     * - email
     * - phone
     * - address
     * - UTR
     * - UPI ID
     *
     * Only safe order information is returned.
     * -------------------------------------------------------
     */

    return jsonResponse(
      {
        success: true,

        status: storedStatus,

        order: {
          id: order.id,
          status: storedStatus,
          amount: order.amount,
          createdAt: order.createdAt,
          updatedAt:
            order.updatedAt || null,
        },
      },
      200
    );
  } catch (error) {
    console.error(
      "GET /api/orders/status error:",
      error
    );

    return jsonResponse(
      {
        success: false,
        status: "ERROR",
        message:
          "Unable to check order status.",
      },
      500
    );
  }
}