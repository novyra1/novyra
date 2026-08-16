export interface Order {
  id: string;
  userId: string;
  total: number;
  status: "pending" | "completed" | "cancelled";
  createdAt: string;
}
