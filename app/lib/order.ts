export type OrderStatus =
  | "pending"
  | "verified"
  | "rejected";

export type OrderItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  size: string;
  quantity: number;
};

export type Order = {
  id: string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: OrderItem[];
  amount: number;
  upiId: string;
  utr: string | null;
  paymentStatus: OrderStatus;
  createdAt: string;
};

const ORDERS_KEY = "novyra-orders";

export function getOrders(): Order[] {
  if (typeof window === "undefined") return [];

  try {
    const saved = localStorage.getItem(ORDERS_KEY);

    if (!saved) return [];

    return JSON.parse(saved);
  } catch {
    return [];
  }
}

export function saveOrder(order: Order) {
  if (typeof window === "undefined") return;

  const orders = getOrders();

  localStorage.setItem(
    ORDERS_KEY,
    JSON.stringify([order, ...orders])
  );
}

export function updateOrder(
  orderId: string,
  updates: Partial<Order>
) {
  if (typeof window === "undefined") return;

  const orders = getOrders();

  const updatedOrders = orders.map((order) =>
    order.id === orderId
      ? {
          ...order,
          ...updates,
        }
      : order
  );

  localStorage.setItem(
    ORDERS_KEY,
    JSON.stringify(updatedOrders)
  );
}

export function generateOrderId() {
  const random = Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase();

  return `NOV-${Date.now().toString().slice(-6)}-${random}`;
}