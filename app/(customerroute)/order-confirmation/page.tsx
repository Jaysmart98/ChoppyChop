"use client";

import { Suspense, useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Package,
  MapPin,
  Phone,
  User,
  Clock,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from "lucide-react";

type OrderItem = {
  _id: string;
  name: string;
  price: number;
  img: string;
  quantity: number;
};

type Order = {
  id: string;
  customer: string;
  email?: string;
  phone: string;
  address: string;
  instructions?: string;
  paymentMethod: string;
  paymentStatus?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: string;
  createdAt: string;
};

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");
  const paymentResult = searchParams.get("payment");

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) {
      setError("No order ID was provided.");
      setIsLoaded(true);
      return;
    }

    let cancelled = false;

    async function loadOrder() {
      try {
        const isDatabaseOrder = orderId
          ? /^[a-f\d]{24}$/i.test(orderId)
          : false;

        if (isDatabaseOrder) {
          const response = await fetch(
           `/api/orders/${encodeURIComponent(orderId!)}`,
            { cache: "no-store" }
          );

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || "Unable to retrieve order.");
          }

          if (!cancelled) {
            setOrder(result.order);

            // Clear the cart only after Paystack confirms successful payment.
            if (result.order?.paymentStatus === "paid") {
              localStorage.removeItem("choppychop-cart");
            }
          }
        } else {
          const savedOrders = JSON.parse(
            localStorage.getItem("choppychop-orders") || "[]"
          );

          if (Array.isArray(savedOrders)) {
            const foundOrder = savedOrders.find(
              (item: Order) => item.id === orderId
            );

            if (!cancelled && foundOrder) {
              setOrder(foundOrder);
            } else if (!cancelled) {
              setError("We couldn't find this order.");
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your order."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoaded(true);
        }
      }
    }

    loadOrder();

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const formatPrice = (amount: number) =>
    `₦${Number(amount).toLocaleString("en-NG")}`;

  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09130f] text-white">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={36} />
          <p>Loading your order...</p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09130f] px-4 text-white">
        <div className="max-w-md rounded-3xl border border-white/10 bg-[#122019] p-8 text-center">
          <Package className="mx-auto mb-5 text-orange-500" size={42} />
          <h1 className="text-2xl font-black">Order not found</h1>
          <p className="mt-3 text-gray-400">
            {error || "We couldn't find this order. Please check your order history."}
          </p>
          <Link
            href="/orders"
            className="mt-7 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-bold text-white hover:bg-orange-600"
          >
            View my orders
          </Link>
        </div>
      </main>
    );
  }

  const isOnlinePayment = order.paymentMethod === "card";
  const isPaid = order.paymentStatus === "paid";
  const paymentFailed =
    paymentResult === "failed" || order.paymentStatus === "failed";

  let heading = "Order successfully placed";
  let description =
    "Your order has been received. We're looking forward to making your meal experience special.";

  if (isOnlinePayment && isPaid) {
    heading = "Payment successful";
    description =
      "Your payment has been confirmed. Your order has been received and is awaiting vendor processing.";
  } else if (isOnlinePayment && paymentFailed) {
    heading = "Payment unsuccessful";
    description =
      "We couldn't confirm your payment. Your order has not been marked as paid.";
  } else if (isOnlinePayment) {
    heading = "Payment verification pending";
    description =
      "Your order has been created, but we haven't confirmed your payment yet. Please contact support if this message persists.";
  }

  const statusIcon: ReactNode = paymentFailed ? (
    <AlertCircle className="text-red-400" size={52} />
  ) : (
    <CheckCircle2
      className={isPaid || !isOnlinePayment ? "text-green-400" : "text-yellow-400"}
      size={52}
    />
  );

  return (
    <main className="min-h-screen bg-[#09130f] px-4 py-10 pb-36 text-white sm:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-[#122019]">
            {statusIcon}
          </div>

          <p
            className={`mb-3 text-sm font-bold uppercase tracking-[0.2em] ${
              paymentFailed ? "text-red-400" : "text-green-400"
            }`}
          >
            {heading}
          </p>

          <h1 className="text-4xl font-black sm:text-5xl">
            {paymentFailed ? "Payment update" : "Thank you!"}
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-gray-400">
            {description}
          </p>
        </div>

        <section className="mb-6 rounded-3xl border border-white/[0.07] bg-[#122019] p-6 text-center">
          <p className="text-sm text-gray-500">Your order number</p>
          <h2 className="mt-2 break-all text-2xl font-black tracking-wide text-orange-400">
            {order.id}
          </h2>

          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-yellow-400">
            <Clock size={17} />
            {order.status}
          </div>
        </section>

        <section className="mb-6 rounded-3xl border border-white/[0.07] bg-[#122019] p-6">
          <h2 className="mb-6 text-xl font-black">Delivery details</h2>

          <div className="space-y-5">
            <div className="flex gap-4">
              <User className="shrink-0 text-orange-500" size={20} />
              <div>
                <p className="text-xs text-gray-500">Customer</p>
                <p className="mt-1 font-semibold">{order.customer}</p>
              </div>
            </div>

            {order.email && (
              <div className="flex gap-4">
                <ShieldCheck className="shrink-0 text-orange-500" size={20} />
                <div>
                  <p className="text-xs text-gray-500">Email address</p>
                  <p className="mt-1 break-all font-semibold">{order.email}</p>
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <Phone className="shrink-0 text-orange-500" size={20} />
              <div>
                <p className="text-xs text-gray-500">Phone number</p>
                <p className="mt-1 font-semibold">{order.phone}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <MapPin className="shrink-0 text-orange-500" size={20} />
              <div>
                <p className="text-xs text-gray-500">Delivery address</p>
                <p className="mt-1 font-semibold">{order.address}</p>
              </div>
            </div>

            {order.instructions && (
              <div className="border-t border-white/10 pt-4">
                <p className="text-xs text-gray-500">Delivery instructions</p>
                <p className="mt-1 text-sm text-gray-300">
                  {order.instructions}
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="mb-6 rounded-3xl border border-white/[0.07] bg-[#122019] p-6">
          <h2 className="mb-6 text-xl font-black">Your meals</h2>

          <div className="space-y-5">
            {order.items.map((item) => (
              <div key={item._id} className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#09130f]">
                  {item.img ? (
                    <img
                      src={item.img}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-orange-500">
                      <ShoppingBag size={25} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{item.name}</p>
                  <p className="mt-1 text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <p className="font-bold">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-8 rounded-3xl border border-white/[0.07] bg-[#122019] p-6">
          <h2 className="mb-6 text-xl font-black">Payment summary</h2>

          <div className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Delivery fee</span>
              <span>{formatPrice(order.deliveryFee)}</span>
            </div>

            <div className="flex justify-between border-t border-white/10 pt-5 text-lg font-black">
              <span>Total</span>
              <span className="text-orange-400">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#09130f] p-4">
            <p className="text-xs text-gray-500">Payment method</p>
            <p className="mt-1 font-bold">
              {isOnlinePayment ? "Online Payment — Paystack" : "Cash on Delivery"}
            </p>

            {isOnlinePayment && (
              <>
                <p className="mt-3 text-xs text-gray-500">Payment status</p>
                <p
                  className={`mt-1 font-bold ${
                    isPaid
                      ? "text-green-400"
                      : paymentFailed
                        ? "text-red-400"
                        : "text-yellow-400"
                  }`}
                >
                  {isPaid
                    ? "Paid"
                    : paymentFailed
                      ? "Failed"
                      : "Pending verification"}
                </p>
              </>
            )}
          </div>
        </section>

        <div className="mb-8 flex items-center justify-center gap-2 text-center text-xs text-gray-500">
          <ShieldCheck className="text-green-500" size={17} />
          {isPaid
            ? "Your payment has been verified by Paystack."
            : isOnlinePayment
              ? "Your payment has not yet been confirmed."
              : "Payment is due when your food arrives."}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/orders"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 font-bold text-white transition hover:bg-orange-600"
          >
            Track my order <ArrowRight size={18} />
          </Link>

          <Link
            href="/home"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#122019] px-6 py-4 font-bold text-white transition hover:border-orange-500"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#09130f] text-white">
          <div className="text-center">
            <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={36} />
            <p>Loading your order...</p>
          </div>
        </main>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
