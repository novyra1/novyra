"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  CheckCircle,
  Copy,
  CreditCard,
  Lock,
  XCircle,
} from "lucide-react";
import { useCart } from "../components/cart/CartContext";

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

type OrderStatus =
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "REJECTED";

type OrderResponse = {
  id: string;
  amount: number;
  utr: string;
  upiId: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
};

type OrderStatusApiResponse = {
  success?: boolean;
  order?: OrderResponse;
  message?: string;
};

type CreateOrderResponse = {
  success?: boolean;
  message?: string;
  order?: OrderResponse;
};

type SavedPaymentSession = {
  orderId?: string;
  utr?: string;
  amount?: number;
  upiId?: string;
  status?: OrderStatus;
  submittedAt?: string;
  cartSnapshot?: string;
};

const EMPTY_CUSTOMER: Customer = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

export default function PaymentPage() {
  const { cart, cartTotal, clearCart } = useCart();

  const [customer, setCustomer] =
    useState<Customer>(EMPTY_CUSTOMER);

  const [utr, setUtr] = useState("");
  const [copied, setCopied] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState("");

  const [orderStatus, setOrderStatus] =
    useState<OrderStatus>("PENDING_VERIFICATION");

  const [submittedAmount, setSubmittedAmount] =
    useState(0);

  const [submitting, setSubmitting] =
    useState(false);

  const [checkingStatus, setCheckingStatus] =
    useState(false);

  const statusRequestRunning = useRef(false);

  const upiId = "9234769092@ybl";
  const merchantName = "NOVYRA";

  /*
   * =========================================================
   * CURRENT CART SNAPSHOT
   * =========================================================
   *
   * This is used so an old payment session can never
   * accidentally get attached to a different cart.
   */

  const currentCartSnapshot = useMemo(() => {
    return JSON.stringify(
      cart
        .map((item) => ({
          id: item.id,
          size: item.size,
          quantity: item.quantity,
          price: item.price,
        }))
        .sort((a, b) => {
          const aKey = `${a.id}-${a.size}`;
          const bKey = `${b.id}-${b.size}`;

          return aKey.localeCompare(bKey);
        })
    );
  }, [cart]);

  /*
   * =========================================================
   * UPI PAYMENT LINK
   * =========================================================
   */

  const upiPaymentLink = useMemo(() => {
    const amount = Number(cartTotal).toFixed(2);

    return (
      `upi://pay?pa=${encodeURIComponent(upiId)}` +
      `&pn=${encodeURIComponent(merchantName)}` +
      `&am=${encodeURIComponent(amount)}` +
      `&cu=INR`
    );
  }, [cartTotal]);

  /*
   * =========================================================
   * QR CODE
   * =========================================================
   */

  const qrCodeUrl = useMemo(() => {
    return (
      "https://api.qrserver.com/v1/create-qr-code/" +
      `?size=400x400&data=${encodeURIComponent(
        upiPaymentLink
      )}`
    );
  }, [upiPaymentLink]);

  /*
   * =========================================================
   * LOAD CUSTOMER
   * =========================================================
   */

  useEffect(() => {
    try {
      const savedCustomer =
        localStorage.getItem("novyra-customer");

      if (!savedCustomer) {
        return;
      }

      const parsedCustomer =
        JSON.parse(savedCustomer);

      if (
        parsedCustomer &&
        typeof parsedCustomer === "object"
      ) {
        setCustomer({
          ...EMPTY_CUSTOMER,
          ...parsedCustomer,
        });
      }
    } catch (error) {
      console.error(
        "Failed to load customer details:",
        error
      );
    }
  }, []);

  /*
   * =========================================================
   * RESTORE PAYMENT SESSION
   * =========================================================
   *
   * IMPORTANT:
   *
   * We DO NOT blindly restore whatever is in localStorage.
   *
   * Old VERIFIED payments are ignored.
   * Old sessions from a different cart are ignored.
   *
   * Only a payment created by the current cart can be
   * restored.
   */

  useEffect(() => {
    if (cart.length === 0) {
      return;
    }

    try {
      const savedPayment =
        localStorage.getItem("novyra-payment");

      if (!savedPayment) {
        return;
      }

      const payment =
        JSON.parse(savedPayment) as SavedPaymentSession;

      if (!payment?.orderId) {
        return;
      }

      /*
       * =====================================================
       * NEVER RESTORE AN OLD VERIFIED PAYMENT
       * =====================================================
       */

      if (payment.status === "VERIFIED") {
        localStorage.removeItem(
          "novyra-payment"
        );

        return;
      }

      /*
       * =====================================================
       * OLD SESSION WITHOUT CART SNAPSHOT
       * =====================================================
       *
       * This prevents old sessions created by the previous
       * version of the code from being restored.
       */

      if (!payment.cartSnapshot) {
        return;
      }

      /*
       * =====================================================
       * CART MUST MATCH
       * =====================================================
       */

      if (
        payment.cartSnapshot !==
        currentCartSnapshot
      ) {
        return;
      }

      /*
       * =====================================================
       * RESTORE VALID SESSION
       * =====================================================
       */

      const savedOrderId =
        String(payment.orderId);

      setOrderId(savedOrderId);
      setSubmitted(true);

      /*
       * Never trust localStorage status.
       * MongoDB will be checked immediately.
       */

      setOrderStatus(
        "PENDING_VERIFICATION"
      );

      if (
        typeof payment.amount === "number" &&
        Number.isFinite(payment.amount)
      ) {
        setSubmittedAmount(payment.amount);
      }

      if (payment.utr) {
        setUtr(String(payment.utr));
      }
    } catch (error) {
      console.error(
        "Failed to restore payment session:",
        error
      );
    }
  }, [
    cart.length,
    currentCartSnapshot,
  ]);

  /*
   * =========================================================
   * COPY UPI
   * =========================================================
   */

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(
        upiId
      );

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error(
        "Failed to copy UPI ID:",
        error
      );
    }
  };

  /*
   * =========================================================
   * CHECK ACTUAL ORDER STATUS
   * =========================================================
   *
   * MongoDB is the ONLY source of truth.
   */

  const checkOrderStatus = useCallback(
    async (id: string) => {
      if (!id) {
        return;
      }

      if (statusRequestRunning.current) {
        return;
      }

      statusRequestRunning.current = true;
      setCheckingStatus(true);

      try {
        const response = await fetch(
          `/api/orders/status?orderId=${encodeURIComponent(
            id
          )}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const text = await response.text();

        if (!text.trim()) {
          console.error(
            "Empty response from order status API."
          );
          return;
        }

        let data: OrderStatusApiResponse;

        try {
          data = JSON.parse(text);
        } catch {
          console.error(
            "Invalid order status response:",
            text
          );
          return;
        }

        if (!response.ok) {
          console.error(
            "Order status API error:",
            data.message
          );
          return;
        }

        if (!data.success) {
          console.error(
            "Order status request failed:",
            data.message
          );
          return;
        }

        const currentOrder =
          data.order;

        if (!currentOrder) {
          console.warn(
            "Order was not returned:",
            id
          );
          return;
        }

        /*
         * =====================================================
         * SERVER STATUS
         * =====================================================
         */

        const newStatus =
          currentOrder.status;

        if (
          newStatus !==
            "PENDING_VERIFICATION" &&
          newStatus !== "VERIFIED" &&
          newStatus !== "REJECTED"
        ) {
          console.error(
            "Invalid order status:",
            newStatus
          );
          return;
        }

        setOrderStatus(newStatus);

        /*
         * =====================================================
         * SERVER AMOUNT
         * =====================================================
         */

        if (
          typeof currentOrder.amount ===
            "number" &&
          Number.isFinite(
            currentOrder.amount
          )
        ) {
          setSubmittedAmount(
            currentOrder.amount
          );
        }

        /*
         * =====================================================
         * SERVER UTR
         * =====================================================
         */

        if (currentOrder.utr) {
          setUtr(currentOrder.utr);
        }

        /*
         * =====================================================
         * VERIFIED
         * =====================================================
         *
         * Once verified:
         *
         * 1. Clear cart
         * 2. Remove payment session
         *
         * This prevents the old VERIFIED order from
         * appearing again later.
         */

        if (newStatus === "VERIFIED") {
          try {
            localStorage.removeItem(
              "novyra-payment"
            );
          } catch (error) {
            console.error(
              "Failed to clear payment session:",
              error
            );
          }

          clearCart();

          return;
        }

        /*
         * =====================================================
         * REJECTED
         * =====================================================
         *
         * Keep the session so the customer can still see
         * the rejected order status.
         */

        /*
         * =====================================================
         * PENDING
         * =====================================================
         *
         * Save server status as a session cache only.
         * It is NEVER treated as authoritative.
         */

        try {
          const savedPayment =
            localStorage.getItem(
              "novyra-payment"
            );

          let existingPayment: Record<
            string,
            unknown
          > = {};

          if (savedPayment) {
            try {
              const parsed =
                JSON.parse(savedPayment);

              if (
                parsed &&
                typeof parsed === "object"
              ) {
                existingPayment = parsed;
              }
            } catch {
              existingPayment = {};
            }
          }

          localStorage.setItem(
            "novyra-payment",
            JSON.stringify({
              ...existingPayment,
              orderId: currentOrder.id,
              amount: currentOrder.amount,
              utr: currentOrder.utr,
              upiId: currentOrder.upiId,
              status: newStatus,
              cartSnapshot:
                currentCartSnapshot,
              lastCheckedAt:
                new Date().toISOString(),
            })
          );
        } catch (error) {
          console.error(
            "Failed to save payment status:",
            error
          );
        }
      } catch (error) {
        console.error(
          "Failed to check order status:",
          error
        );
      } finally {
        statusRequestRunning.current = false;
        setCheckingStatus(false);
      }
    },
    [
      clearCart,
      currentCartSnapshot,
    ]
  );

  /*
   * =========================================================
   * AUTOMATIC STATUS CHECK
   * =========================================================
   *
   * Checks immediately and every 5 seconds.
   */

  useEffect(() => {
    if (!submitted || !orderId) {
      return;
    }

    checkOrderStatus(orderId);

    const interval =
      window.setInterval(() => {
        checkOrderStatus(orderId);
      }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, [
    submitted,
    orderId,
    checkOrderStatus,
  ]);

  /*
   * =========================================================
   * SUBMIT PAYMENT
   * =========================================================
   */

  const handlePaymentSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (submitting) {
      return;
    }

    const cleanUtr = utr.trim();

    if (!cleanUtr) {
      alert(
        "Please enter your UTR / Transaction ID."
      );
      return;
    }

    /*
     * Basic validation only.
     *
     * This does NOT verify payment.
     */

    if (cleanUtr.length < 6) {
      alert(
        "Please enter a valid UTR / Transaction ID."
      );
      return;
    }

    const paymentAmount =
      Number(cartTotal);

    if (
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0
    ) {
      alert("Invalid order amount.");
      return;
    }

    if (cart.length === 0) {
      alert(
        "Your cart is empty. Please add a product before payment."
      );
      return;
    }

    setSubmitting(true);

    try {
      /*
       * =====================================================
       * SAVE CUSTOMER
       * =====================================================
       */

      try {
        localStorage.setItem(
          "novyra-customer",
          JSON.stringify(customer)
        );
      } catch (error) {
        console.error(
          "Failed to save customer details:",
          error
        );
      }

      /*
       * =====================================================
       * CREATE SERVER ORDER
       * =====================================================
       */

      const response = await fetch(
        "/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          cache: "no-store",
          body: JSON.stringify({
            customer,
            amount: paymentAmount,
            utr: cleanUtr,
            upiId,
          }),
        }
      );

      const text =
        await response.text();

      let data: CreateOrderResponse =
        {};

      if (text.trim()) {
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error(
            "Server returned an invalid response."
          );
        }
      }

      if (!response.ok) {
        alert(
          data.message ||
            "Unable to submit your payment details."
        );
        return;
      }

      if (!data.success) {
        alert(
          data.message ||
            "Unable to create your order."
        );
        return;
      }

      if (!data.order?.id) {
        alert(
          "Order was not created correctly. Please try again."
        );
        return;
      }

      const newOrderId =
        data.order.id;

      /*
       * =====================================================
       * SAVE NEW PAYMENT SESSION
       * =====================================================
       *
       * IMPORTANT:
       *
       * We intentionally DO NOT save VERIFIED here.
       *
       * New orders are always pending.
       */

      try {
        localStorage.setItem(
          "novyra-payment",
          JSON.stringify({
            orderId: newOrderId,
            utr: cleanUtr,
            amount: paymentAmount,
            upiId,
            status:
              "PENDING_VERIFICATION",
            cartSnapshot:
              currentCartSnapshot,
            submittedAt:
              new Date().toISOString(),
          })
        );
      } catch (error) {
        console.error(
          "Failed to save payment session:",
          error
        );
      }

      /*
       * =====================================================
       * UPDATE UI
       * =====================================================
       */

      setOrderId(newOrderId);

      setSubmittedAmount(
        paymentAmount
      );

      setUtr(cleanUtr);

      setOrderStatus(
        "PENDING_VERIFICATION"
      );

      setSubmitted(true);

      /*
       * =====================================================
       * IMMEDIATELY CHECK SERVER
       * =====================================================
       */

      await checkOrderStatus(
        newOrderId
      );
    } catch (error) {
      console.error(
        "Payment submission error:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while submitting your payment details."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /*
   * =========================================================
   * EMPTY CART SCREEN
   * =========================================================
   */

  if (
    cart.length === 0 &&
    !submitted
  ) {
    return (
      <main className="min-h-screen bg-black text-white pt-32 pb-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <CreditCard
            size={55}
            className="mx-auto text-gray-500"
          />

          <h1 className="text-4xl font-bold mt-8">
            No Order Found
          </h1>

          <p className="text-gray-500 mt-4">
            Your cart is empty. Please add a
            product before making a payment.
          </p>

          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-8 bg-white text-black px-8 py-4 font-semibold hover:bg-gray-200 transition"
          >
            <ArrowLeft size={18} />
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  /*
   * =========================================================
   * SUBMITTED / ORDER STATUS SCREEN
   * =========================================================
   */

  if (submitted) {
    return (
      <main className="min-h-screen bg-black text-white pt-32 pb-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          {orderStatus ===
            "PENDING_VERIFICATION" && (
            <>
              <CheckCircle
                size={80}
                className="mx-auto text-yellow-400"
                strokeWidth={1.5}
              />

              <p className="uppercase tracking-[0.4em] text-gray-500 text-sm mt-8">
                NOVYRA
              </p>

              <h1 className="text-5xl font-bold mt-4">
                Payment Under Review
              </h1>

              <p className="text-gray-400 mt-6 leading-7">
                Thank you,{" "}
                {customer.firstName ||
                  "customer"}
                . Your payment details have
                been submitted successfully.
              </p>
            </>
          )}

          {orderStatus ===
            "VERIFIED" && (
            <>
              <CheckCircle
                size={80}
                className="mx-auto text-green-400"
                strokeWidth={1.5}
              />

              <p className="uppercase tracking-[0.4em] text-gray-500 text-sm mt-8">
                NOVYRA
              </p>

              <h1 className="text-5xl font-bold mt-4">
                Payment Verified
              </h1>

              <p className="text-gray-400 mt-6 leading-7">
                Your payment has been
                verified successfully. Your
                order is now confirmed.
              </p>
            </>
          )}

          {orderStatus ===
            "REJECTED" && (
            <>
              <XCircle
                size={80}
                className="mx-auto text-red-400"
                strokeWidth={1.5}
              />

              <p className="uppercase tracking-[0.4em] text-gray-500 text-sm mt-8">
                NOVYRA
              </p>

              <h1 className="text-5xl font-bold mt-4">
                Payment Rejected
              </h1>

              <p className="text-gray-400 mt-6 leading-7">
                We could not verify this
                payment. Please contact NOVYRA
                support if you believe this was
                a mistake.
              </p>
            </>
          )}

          <div className="border border-zinc-800 rounded-3xl p-8 mt-10 text-left">
            {orderId && (
              <>
                <p className="text-gray-500 text-sm">
                  Order ID
                </p>

                <p className="font-semibold mt-2 break-all">
                  {orderId}
                </p>

                <div className="border-t border-zinc-800 my-6" />
              </>
            )}

            <div className="flex justify-between gap-6">
              <span className="text-gray-500">
                Order Amount
              </span>

              <span className="font-semibold">
                ₹
                {submittedAmount.toLocaleString(
                  "en-IN"
                )}
              </span>
            </div>

            <div className="border-t border-zinc-800 my-6" />

            <p className="text-gray-500 text-sm">
              UTR / Transaction ID
            </p>

            <p className="font-semibold mt-2 break-all">
              {utr || "—"}
            </p>

            <p className="text-gray-500 text-sm mt-6">
              Payment UPI
            </p>

            <p className="font-semibold mt-2 break-all">
              {upiId}
            </p>

            <p className="text-gray-500 text-sm mt-6">
              Status
            </p>

            {orderStatus ===
              "PENDING_VERIFICATION" && (
              <p className="text-yellow-400 font-semibold mt-2">
                PENDING VERIFICATION
              </p>
            )}

            {orderStatus ===
              "VERIFIED" && (
              <p className="text-green-400 font-semibold mt-2">
                PAYMENT VERIFIED
              </p>
            )}

            {orderStatus ===
              "REJECTED" && (
              <p className="text-red-400 font-semibold mt-2">
                PAYMENT REJECTED
              </p>
            )}
          </div>

          {orderStatus ===
            "PENDING_VERIFICATION" && (
            <div className="border border-yellow-900/50 bg-yellow-950/20 rounded-2xl p-5 mt-8">
              <p className="text-yellow-300 font-semibold">
                Payment verification required
              </p>

              <p className="text-gray-400 text-sm mt-2 leading-6">
                Your UTR has been submitted.
                NOVYRA will verify the payment
                before confirming your order.
              </p>

              {checkingStatus && (
                <p className="text-gray-600 text-xs mt-4">
                  Checking payment status...
                </p>
              )}
            </div>
          )}

          {orderStatus ===
            "VERIFIED" && (
            <div className="border border-green-900/50 bg-green-950/20 rounded-2xl p-5 mt-8">
              <p className="text-green-300 font-semibold">
                ✓ Payment verified successfully
              </p>

              <p className="text-gray-400 text-sm mt-2 leading-6">
                Your payment has been
                verified and your NOVYRA order
                is confirmed.
              </p>
            </div>
          )}

          {orderStatus ===
            "REJECTED" && (
            <div className="border border-red-900/50 bg-red-950/20 rounded-2xl p-5 mt-8">
              <p className="text-red-300 font-semibold">
                Payment could not be verified
              </p>

              <p className="text-gray-400 text-sm mt-2 leading-6">
                The submitted payment could not
                be verified. Please contact NOVYRA
                support if you believe this was
                a mistake.
              </p>
            </div>
          )}

          <Link
            href="/"
            className="inline-block mt-8 bg-white text-black px-10 py-4 font-semibold hover:bg-gray-200 transition"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  /*
   * =========================================================
   * MAIN PAYMENT SCREEN
   * =========================================================
   */

  return (
    <main className="min-h-screen bg-black text-white pt-32 pb-20">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-12">
          <Link
            href="/checkout"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition mb-8"
          >
            <ArrowLeft size={18} />
            Back To Checkout
          </Link>

          <p className="uppercase tracking-[0.4em] text-gray-500 text-sm">
            NOVYRA PAYMENT
          </p>

          <h1 className="text-5xl md:text-6xl font-bold mt-4">
            Complete Payment
          </h1>

          <p className="text-gray-400 mt-5 max-w-2xl">
            Scan the QR code below using your
            UPI app. The exact order amount is
            already included in the payment
            request.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_400px] gap-12">
          <div className="border border-zinc-800 rounded-3xl p-8">
            <div className="text-center">
              <p className="text-gray-400 uppercase tracking-[0.25em] text-sm">
                Exact Amount To Pay
              </p>

              <h2 className="text-5xl font-bold mt-3">
                ₹
                {cartTotal.toLocaleString(
                  "en-IN"
                )}
              </h2>
            </div>

            <div className="mt-10 flex justify-center">
              <div className="bg-white p-5 rounded-3xl">
                <img
                  src={qrCodeUrl}
                  alt={`NOVYRA UPI payment QR for ₹${cartTotal}`}
                  width={300}
                  height={300}
                  className="w-[280px] h-[280px] object-contain"
                />
              </div>
            </div>

            <div className="text-center mt-6">
              <p className="text-white font-semibold">
                Scan & Pay ₹
                {cartTotal.toLocaleString(
                  "en-IN"
                )}
              </p>

              <p className="text-gray-500 text-sm mt-2">
                The exact amount is
                automatically filled in
                supported UPI apps.
              </p>
            </div>

            <div className="mt-8">
              <p className="text-center text-gray-500 text-sm">
                Or pay using UPI ID
              </p>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4 text-center font-semibold break-all">
                  {upiId}
                </div>

                <button
                  type="button"
                  onClick={copyUpi}
                  className="w-14 h-14 shrink-0 bg-white text-black rounded-xl flex items-center justify-center hover:bg-gray-200 transition"
                  aria-label="Copy UPI ID"
                >
                  <Copy size={19} />
                </button>
              </div>

              {copied && (
                <p className="text-center text-gray-400 text-sm mt-3">
                  UPI ID copied ✓
                </p>
              )}
            </div>

            <div className="border-t border-zinc-800 mt-10 pt-8">
              <h3 className="font-semibold text-lg">
                How to pay
              </h3>

              <div className="mt-5 space-y-4 text-gray-400">
                <p>
                  <span className="text-white font-semibold">
                    1.
                  </span>{" "}
                  Scan the QR code with your
                  UPI app.
                </p>

                <p>
                  <span className="text-white font-semibold">
                    2.
                  </span>{" "}
                  Confirm that the amount is ₹
                  {cartTotal.toLocaleString(
                    "en-IN"
                  )}
                  .
                </p>

                <p>
                  <span className="text-white font-semibold">
                    3.
                  </span>{" "}
                  Complete the payment in your
                  UPI app.
                </p>

                <p>
                  <span className="text-white font-semibold">
                    4.
                  </span>{" "}
                  Enter the UTR / Transaction ID
                  below.
                </p>
              </div>
            </div>

            <form
              onSubmit={handlePaymentSubmit}
              className="mt-10"
            >
              <label
                htmlFor="utr"
                className="block font-semibold mb-3"
              >
                UTR / Transaction ID
              </label>

              <input
                id="utr"
                type="text"
                value={utr}
                onChange={(e) =>
                  setUtr(e.target.value)
                }
                placeholder="Enter your UTR / Transaction ID"
                required
                disabled={submitting}
                autoComplete="off"
                className="w-full bg-zinc-900 border border-zinc-800 px-5 py-4 rounded-xl outline-none focus:border-white disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full bg-white text-black py-5 font-semibold uppercase tracking-[0.2em] hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting
                  ? "Submitting..."
                  : "I Have Paid"}
              </button>
            </form>

            <div className="flex items-center justify-center gap-2 text-gray-500 text-sm mt-6 text-center">
              <Lock size={15} />

              <span>
                Payment will be verified before
                order confirmation
              </span>
            </div>
          </div>

          <div className="lg:sticky lg:top-32 h-fit border border-zinc-800 rounded-3xl p-8">
            <h2 className="text-2xl font-semibold">
              Order Summary
            </h2>

            <div className="mt-8 space-y-6">
              {cart.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="flex gap-4"
                >
                  <div className="relative w-20 h-24 bg-zinc-900 rounded-xl overflow-hidden shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {item.name}
                    </h3>

                    <p className="text-gray-500 text-sm mt-1">
                      Size: {item.size}
                    </p>

                    <p className="text-gray-500 text-sm">
                      Qty: {item.quantity}
                    </p>

                    <p className="mt-2">
                      ₹
                      {(
                        item.price *
                        item.quantity
                      ).toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-zinc-800 mt-8 pt-6 space-y-4">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span>

                <span>
                  ₹
                  {cartTotal.toLocaleString(
                    "en-IN"
                  )}
                </span>
              </div>

              <div className="flex justify-between text-gray-400">
                <span>Shipping</span>

                <span>FREE</span>
              </div>
            </div>

            <div className="border-t border-zinc-800 mt-6 pt-6 flex justify-between text-xl font-semibold">
              <span>Total</span>

              <span>
                ₹
                {cartTotal.toLocaleString(
                  "en-IN"
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}