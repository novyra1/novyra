import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import clientPromise from "@/app/lib/mongodb";

export const CUSTOMER_COOKIE_NAME =
  "novyra_customer_session";

export type CustomerSession = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export async function getCustomerSession(): Promise<CustomerSession | null> {
  try {
    const cookieStore = await cookies();

    const customerId =
      cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;

    if (!customerId) {
      return null;
    }

    if (!ObjectId.isValid(customerId)) {
      console.error("Invalid customer ID in cookie");
      return null;
    }

    const client = await clientPromise;
    const db = client.db("novyra");

    const user = await db
      .collection("users")
      .findOne({
        _id: new ObjectId(customerId),
      });

    if (!user) {
      console.error(
        "Customer not found:",
        customerId
      );

      return null;
    }

    return {
      id: user._id.toString(),

      firstName:
        typeof user.firstName === "string"
          ? user.firstName
          : "",

      lastName:
        typeof user.lastName === "string"
          ? user.lastName
          : "",

      email:
        typeof user.email === "string"
          ? user.email
          : "",

      phone:
        typeof user.phone === "string"
          ? user.phone
          : "",

      address:
        typeof user.address === "string"
          ? user.address
          : "",

      city:
        typeof user.city === "string"
          ? user.city
          : "",

      state:
        typeof user.state === "string"
          ? user.state
          : "",

      pincode:
        typeof user.pincode === "string"
          ? user.pincode
          : "",
    };
  } catch (error) {
    console.error(
      "getCustomerSession error:",
      error
    );

    return null;
  }
}

export async function isCustomerAuthenticated(): Promise<boolean> {
  const session =
    await getCustomerSession();

  return Boolean(session);
}