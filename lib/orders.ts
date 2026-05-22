import { randomUUID } from "crypto";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";

export type OrderStatus = "PENDING_PAYMENT" | "PAID" | "PREPARING" | "DISPATCHED" | "FAILED";

export type OrderDocument = {
  id: string;
  customerPhone: string;
  ingredientIds: string[];
  totalCost: number;
  mpesaReceiptNumber: string | null;
  status: OrderStatus;
  createdAt: string;
};

const dataDir = path.join(process.cwd(), ".data");
const ordersPath = path.join(dataDir, "orders.json");

function readOrders() {
  try {
    const payload = readFileSync(ordersPath, "utf8");
    return new Map<string, OrderDocument>(
      (JSON.parse(payload) as OrderDocument[]).map((order) => [order.id, order])
    );
  } catch {
    return new Map<string, OrderDocument>();
  }
}

function writeOrders(orders: Map<string, OrderDocument>) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(ordersPath, JSON.stringify(Array.from(orders.values()), null, 2));
}

export function createOrder(input: {
  customerPhone: string;
  ingredientIds: string[];
  totalCost: number;
}) {
  const orders = readOrders();
  const order: OrderDocument = {
    id: randomUUID().slice(0, 8).toUpperCase(),
    customerPhone: input.customerPhone,
    ingredientIds: input.ingredientIds,
    totalCost: input.totalCost,
    mpesaReceiptNumber: null,
    status: "PENDING_PAYMENT",
    createdAt: new Date().toISOString()
  };

  orders.set(order.id, order);
  writeOrders(orders);

  return order;
}

export function getOrder(id: string) {
  const orders = readOrders();

  return orders.get(id);
}

export function updateOrderPayment(input: {
  id: string;
  status: OrderStatus;
  mpesaReceiptNumber?: string | null;
}) {
  const orders = readOrders();
  const order = orders.get(input.id);

  if (!order) {
    return null;
  }

  const updated: OrderDocument = {
    ...order,
    status: input.status,
    mpesaReceiptNumber: input.mpesaReceiptNumber ?? order.mpesaReceiptNumber
  };

  orders.set(updated.id, updated);
  writeOrders(orders);

  return updated;
}
