import Link from "next/link";
import { getOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

type OrderPageProps = {
  params: {
    id: string;
  };
};

export default function OrderPage({ params }: OrderPageProps) {
  const order = getOrder(params.id);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center px-5 py-10">
      <div className="rounded-lg border border-black/10 bg-white/90 p-8 shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-basil">
          Kitchen tracker
        </p>
        <h1 className="mt-3 text-3xl font-black text-charcoal sm:text-5xl">
          {order ? "Your craving is in motion" : "Order not found"}
        </h1>
        {order ? (
          <div className="mt-8 grid gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-lg bg-cream p-4">
              <p className="font-semibold text-black/50">Order ID</p>
              <p className="mt-1 text-lg font-bold">{order.id}</p>
            </div>
            <div className="rounded-lg bg-cream p-4">
              <p className="font-semibold text-black/50">Status</p>
              <p className="mt-1 text-lg font-bold">{order.status.replaceAll("_", " ")}</p>
            </div>
            <div className="rounded-lg bg-cream p-4">
              <p className="font-semibold text-black/50">Total</p>
              <p className="mt-1 text-lg font-bold">KES {order.totalCost.toLocaleString()}</p>
            </div>
            <div className="rounded-lg bg-cream p-4">
              <p className="font-semibold text-black/50">M-Pesa receipt</p>
              <p className="mt-1 text-lg font-bold">{order.mpesaReceiptNumber ?? "Pending"}</p>
            </div>
          </div>
        ) : (
          <p className="mt-5 text-black/70">
            This local demo stores in-memory orders while the app server is running.
          </p>
        )}
        <Link
          href="/"
          className="mt-8 inline-flex rounded-md bg-charcoal px-5 py-3 text-sm font-bold text-white"
        >
          Build another order
        </Link>
      </div>
    </main>
  );
}
