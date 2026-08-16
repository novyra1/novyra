import { NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb";
import crypto from "crypto";

/*
 * =========================================================
 * TYPES
 * =========================================================
 */

type OrderStatus =
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "REJECTED";

type Customer = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

type Order = {
  id: string;
  customer: Customer;
  amount: number;
  utr: string;
  upiId: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
};

/*
 * =========================================================
 * LIMITS
 * =========================================================
 */

const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_PHONE_LENGTH = 30;
const MAX_ADDRESS_LENGTH = 300;
const MAX_CITY_LENGTH = 100;
const MAX_STATE_LENGTH = 100;
const MAX_PINCODE_LENGTH = 20;
const MAX_UPI_ID_LENGTH = 100;
const MAX_UTR_LENGTH = 100;

const MAX_ORDER_AMOUNT = 10_000_000;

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
      "Cache-Control":
        "no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}

/*
 * =========================================================
 * STRING HELPER
 * =========================================================
 */

function cleanString(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

/*
 * =========================================================
 * VALIDATION
 * =========================================================
 */

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string): boolean {
  return /^[+()\d\s-]{7,30}$/.test(phone);
}

function isValidPincode(pincode: string): boolean {
  return /^[A-Za-z0-9\s-]{3,20}$/.test(
    pincode
  );
}

function isValidUpiId(upiId: string): boolean {
  return /^[a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+$/.test(
    upiId
  );
}

function isValidUtr(utr: string): boolean {
  return /^[A-Za-z0-9._-]{4,100}$/.test(
    utr
  );
}

/*
 * =========================================================
 * ORDER ID
 * =========================================================
 */

function generateOrderId(): string {
  const timestamp =
    Date.now()
      .toString(36)
      .toUpperCase();

  const randomPart =
    crypto
      .randomBytes(5)
      .toString("hex")
      .toUpperCase();

  return `NOV-${timestamp}-${randomPart}`;
}

/*
 * =========================================================
 * GET /api/orders
 *
 * ADMIN PANEL
 *
 * Loads all orders.
 * =========================================================
 */

export async function GET() {
  try {
    const client =
      await clientPromise;

    const db =
      client.db("novyra");

    const orders =
      await db
        .collection<Order>("orders")
        .find({})
        .sort({
          createdAt: -1,
        })
        .toArray();

    return jsonResponse(
      {
        success: true,
        orders,
      },
      200
    );
  } catch (error) {
    console.error(
      "GET /api/orders error:",
      error
    );

    return jsonResponse(
      {
        success: false,
        message:
          "Unable to load orders.",
      },
      500
    );
  }
}

/*
 * =========================================================
 * POST /api/orders
 *
 * CUSTOMER
 *
 * Creates a new order.
 *
 * Every new order starts as:
 *
 * PENDING_VERIFICATION
 * =========================================================
 */

export async function POST(
  request: Request
) {
  try {
    /*
     * -------------------------------------------------------
     * PARSE BODY
     * -------------------------------------------------------
     */

    let body: unknown;

    try {
      body =
        await request.json();
    } catch {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid request body.",
        },
        400
      );
    }

    if (
      !body ||
      typeof body !== "object"
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid request body.",
        },
        400
      );
    }

    const data =
      body as Record<
        string,
        unknown
      >;

    /*
     * -------------------------------------------------------
     * CUSTOMER
     * -------------------------------------------------------
     */

    const rawCustomer =
      data.customer;

    if (
      !rawCustomer ||
      typeof rawCustomer !== "object"
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Customer details are required.",
        },
        400
      );
    }

    const customerData =
      rawCustomer as Record<
        string,
        unknown
      >;

    const customer: Customer = {
      firstName:
        cleanString(
          customerData.firstName
        ),

      lastName:
        cleanString(
          customerData.lastName
        ),

      email:
        cleanString(
          customerData.email
        ).toLowerCase(),

      phone:
        cleanString(
          customerData.phone
        ),

      address:
        cleanString(
          customerData.address
        ),

      city:
        cleanString(
          customerData.city
        ),

      state:
        cleanString(
          customerData.state
        ),

      pincode:
        cleanString(
          customerData.pincode
        ),
    };

    /*
     * -------------------------------------------------------
     * REQUIRED CUSTOMER FIELDS
     * -------------------------------------------------------
     */

    if (
      !customer.firstName ||
      !customer.lastName ||
      !customer.email ||
      !customer.phone ||
      !customer.address ||
      !customer.city ||
      !customer.state ||
      !customer.pincode
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "All customer details are required.",
        },
        400
      );
    }

    /*
     * -------------------------------------------------------
     * LENGTH VALIDATION
     * -------------------------------------------------------
     */

    if (
      customer.firstName.length >
      MAX_NAME_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "First name is too long.",
        },
        400
      );
    }

    if (
      customer.lastName.length >
      MAX_NAME_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Last name is too long.",
        },
        400
      );
    }

    if (
      customer.email.length >
      MAX_EMAIL_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Email address is too long.",
        },
        400
      );
    }

    if (
      customer.phone.length >
      MAX_PHONE_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Phone number is too long.",
        },
        400
      );
    }

    if (
      customer.address.length >
      MAX_ADDRESS_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Address is too long.",
        },
        400
      );
    }

    if (
      customer.city.length >
      MAX_CITY_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "City name is too long.",
        },
        400
      );
    }

    if (
      customer.state.length >
      MAX_STATE_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "State name is too long.",
        },
        400
      );
    }

    if (
      customer.pincode.length >
      MAX_PINCODE_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Pincode is too long.",
        },
        400
      );
    }

    /*
     * -------------------------------------------------------
     * FORMAT VALIDATION
     * -------------------------------------------------------
     */

    if (
      !isValidEmail(
        customer.email
      )
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid email address.",
        },
        400
      );
    }

    if (
      !isValidPhone(
        customer.phone
      )
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid phone number.",
        },
        400
      );
    }

    if (
      !isValidPincode(
        customer.pincode
      )
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid pincode.",
        },
        400
      );
    }

    /*
     * -------------------------------------------------------
     * AMOUNT
     * -------------------------------------------------------
     */

    const amount =
      typeof data.amount ===
      "number"
        ? data.amount
        : Number(data.amount);

    if (
      !Number.isFinite(
        amount
      ) ||
      amount <= 0
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid order amount.",
        },
        400
      );
    }

    if (
      amount >
      MAX_ORDER_AMOUNT
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Order amount is too large.",
        },
        400
      );
    }

    /*
     * -------------------------------------------------------
     * UTR
     * -------------------------------------------------------
     */

    const utr =
      cleanString(
        data.utr
      );

    if (!utr) {
      return jsonResponse(
        {
          success: false,
          message:
            "UTR / Transaction ID is required.",
        },
        400
      );
    }

    if (
      utr.length >
      MAX_UTR_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "UTR / Transaction ID is too long.",
        },
        400
      );
    }

    if (
      !isValidUtr(utr)
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid UTR / Transaction ID.",
        },
        400
      );
    }

    /*
     * -------------------------------------------------------
     * UPI ID
     * -------------------------------------------------------
     */

    const upiId =
      cleanString(
        data.upiId
      );

    if (!upiId) {
      return jsonResponse(
        {
          success: false,
          message:
            "UPI ID is required.",
        },
        400
      );
    }

    if (
      upiId.length >
      MAX_UPI_ID_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "UPI ID is too long.",
        },
        400
      );
    }

    if (
      !isValidUpiId(
        upiId
      )
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid UPI ID.",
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

    const ordersCollection =
      db.collection<Order>(
        "orders"
      );

    /*
     * -------------------------------------------------------
     * DUPLICATE UTR
     * -------------------------------------------------------
     */

    const existingUtr =
      await ordersCollection.findOne(
        {
          utr,
        }
      );

    if (existingUtr) {
      return jsonResponse(
        {
          success: false,
          message:
            "This UTR / Transaction ID has already been submitted.",
        },
        409
      );
    }

    /*
     * -------------------------------------------------------
     * CREATE ORDER
     * -------------------------------------------------------
     */

    const orderId =
      generateOrderId();

    const now =
      new Date().toISOString();

    const newOrder: Order = {
      id: orderId,

      customer,

      amount,

      utr,

      upiId,

      /*
       * Customer cannot control this.
       */
      status:
        "PENDING_VERIFICATION",

      createdAt: now,
    };

    /*
     * -------------------------------------------------------
     * INSERT ORDER
     * -------------------------------------------------------
     */

    await ordersCollection.insertOne(
      newOrder
    );

    /*
     * -------------------------------------------------------
     * RESPONSE
     * -------------------------------------------------------
     */

    return jsonResponse(
      {
        success: true,

        message:
          "Payment submitted for verification.",

        order: newOrder,
      },
      201
    );
  } catch (error) {
    console.error(
      "POST /api/orders error:",
      error
    );

    return jsonResponse(
      {
        success: false,
        message:
          "Unable to create order.",
      },
      500
    );
  }
}

/*
 * =========================================================
 * PATCH /api/orders
 *
 * ADMIN PANEL
 *
 * Changes order status:
 *
 * PENDING_VERIFICATION
 *          ↓
 *      VERIFIED
 *
 * OR
 *
 * PENDING_VERIFICATION
 *          ↓
 *      REJECTED
 * =========================================================
 */

export async function PATCH(
  request: Request
) {
  try {
    /*
     * -------------------------------------------------------
     * PARSE BODY
     * -------------------------------------------------------
     */

    let body: unknown;

    try {
      body =
        await request.json();
    } catch {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid request body.",
        },
        400
      );
    }

    if (
      !body ||
      typeof body !== "object"
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid request body.",
        },
        400
      );
    }

    const data =
      body as Record<
        string,
        unknown
      >;

    /*
     * -------------------------------------------------------
     * ORDER ID
     * -------------------------------------------------------
     */

    const orderId =
      cleanString(
        data.orderId
      );

    if (!orderId) {
      return jsonResponse(
        {
          success: false,
          message:
            "Order ID is required.",
        },
        400
      );
    }

    /*
     * -------------------------------------------------------
     * STATUS
     * -------------------------------------------------------
     */

    const requestedStatus =
      cleanString(
        data.status
      );

    if (
      requestedStatus !==
        "VERIFIED" &&
      requestedStatus !==
        "REJECTED"
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "Invalid order status.",
        },
        400
      );
    }

    const status =
      requestedStatus as
        | "VERIFIED"
        | "REJECTED";

    /*
     * -------------------------------------------------------
     * DATABASE
     * -------------------------------------------------------
     */

    const client =
      await clientPromise;

    const db =
      client.db("novyra");

    const ordersCollection =
      db.collection<Order>(
        "orders"
      );

    /*
     * -------------------------------------------------------
     * UPDATE ONLY PENDING ORDERS
     * -------------------------------------------------------
     */

    const updatedAt =
      new Date().toISOString();

    const updateResult =
      await ordersCollection.updateOne(
        {
          id: orderId,

          status:
            "PENDING_VERIFICATION",
        },
        {
          $set: {
            status,
            updatedAt,
          },
        }
      );

    /*
     * -------------------------------------------------------
     * ORDER NOT FOUND
     * -------------------------------------------------------
     */

    if (
      updateResult.matchedCount ===
      0
    ) {
      const existingOrder =
        await ordersCollection.findOne(
          {
            id: orderId,
          }
        );

      if (!existingOrder) {
        return jsonResponse(
          {
            success: false,
            message:
              "Order not found.",
          },
          404
        );
      }

      return jsonResponse(
        {
          success: false,
          message:
            `Order is already ${existingOrder.status}.`,
        },
        409
      );
    }

    /*
     * -------------------------------------------------------
     * LOAD UPDATED ORDER
     * -------------------------------------------------------
     */

    const updatedOrder =
      await ordersCollection.findOne(
        {
          id: orderId,
        }
      );

    if (!updatedOrder) {
      return jsonResponse(
        {
          success: false,
          message:
            "Order was updated but could not be loaded.",
        },
        500
      );
    }

    /*
     * -------------------------------------------------------
     * RESPONSE
     * -------------------------------------------------------
     */

    return jsonResponse(
      {
        success: true,

        message:
          status ===
          "VERIFIED"
            ? "Payment verified successfully."
            : "Payment rejected successfully.",

        order: updatedOrder,
      },
      200
    );
  } catch (error) {
    console.error(
      "PATCH /api/orders error:",
      error
    );

    return jsonResponse(
      {
        success: false,
        message:
          "Unable to update order.",
      },
      500
    );
  }
}