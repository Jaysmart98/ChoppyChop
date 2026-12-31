"use client";

import { QRCodeSVG } from "qrcode.react";
import { Suspense, useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Package,
  Bike,
  MapPin,
  Phone,
  User,
  Clock,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Receipt,
  Truck,
  ChefHat,
  Copy,
  CreditCard,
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
  deliveryCredentials?: {
    pin: string;
    qrToken: string;
  } | null;
};

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");
  const paymentResult = searchParams.get("payment");

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!orderId) {
      setError("No order ID was provided.");
      setIsLoaded(true);
      return;
    }

    let cancelled = false;

    async function loadOrder() {
      try {
        const isDatabaseOrder = /^[a-f\d]{24}$/i.test(orderId!);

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
              setError("");
            } else if (!cancelled) {
              setError("We couldn't find this order.");
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load your order."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoaded(true);
        }
      }
    }

    loadOrder();
    const interval = setInterval(loadOrder, 10000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [orderId]);

  const formatPrice = (amount: number) =>
    `₦${Number(amount || 0).toLocaleString("en-NG")}`;

  async function copyPin(pin: string) {
    try {
      await navigator.clipboard.writeText(pin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09130f] text-white">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={38} />
          <p className="text-gray-400">Loading your order...</p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09130f] px-4 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#122019] p-8 text-center shadow-2xl">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-orange-500/10">
            <Package className="text-orange-500" size={40} />
          </div>
          <h1 className="text-2xl font-black">Order not found</h1>
          <p className="mt-3 text-sm leading-6 text-gray-400">
            {error || "We couldn't find this order. Please check your order history."}
          </p>
          <Link
            href="/orders"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-bold text-white transition hover:bg-orange-600"
          >
            View my orders <ArrowRight size={17} />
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
      "Your payment has been confirmed. Your order is now awaiting vendor processing.";
  } else if (isOnlinePayment && paymentFailed) {
    heading = "Payment unsuccessful";
    description =
      "We couldn't confirm your payment. Your order has not been marked as paid.";
  } else if (isOnlinePayment) {
    heading = "Payment verification pending";
    description =
      "Your order has been created, but we haven't confirmed your payment yet.";
  }

  const isDelivered =
    order.status === "Delivered" || order.status === "Completed";

  const statusIcon: ReactNode = paymentFailed ? (
    <AlertCircle className="text-red-400" size={40} />
  ) : (
    <CheckCircle2
      className={
        isPaid || !isOnlinePayment ? "text-green-400" : "text-yellow-400"
      }
      size={40}
    />
  );

  const progressSteps = [
    "Pending",
    "Accepted",
    "Preparing",
    "Ready",
    "Rider Assigned",
    "Picked Up",
    "On the Way",
    "Delivered",
  ];

  const currentStep = progressSteps.indexOf(
    order.status === "Completed" ? "Delivered" : order.status
  );

  return (
    <main className="min-h-screen bg-[#09130f] px-4 py-8 pb-32 text-white sm:px-8 sm:py-12">
      <div className="mx-auto max-w-4xl">

        {/* Success header */}
        <div className="mb-10 text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-[#122019] shadow-xl shadow-black/20">
            {statusIcon}
          </div>

          <p
            className={`mb-3 text-xs font-black uppercase tracking-[0.2em] ${
              paymentFailed ? "text-red-400" : "text-green-400"
            }`}
          >
            {heading}
          </p>

          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            {paymentFailed ? "Payment update" : "Thank you!"}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
            {description}
          </p>
        </div>

        {/* Order status card */}
        <section className="mb-6 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#122019] shadow-xl shadow-black/10">
          <div className="border-b border-white/[0.07] p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                  <Receipt size={15} />
                  ORDER REFERENCE
                </div>
                <h2 className="break-all text-xl font-black tracking-wide text-orange-400 sm:text-2xl">
                  {order.id}
                </h2>
              </div>

              <div className="w-fit rounded-2xl border border-orange-500/20 bg-orange-500/10 px-4 py-3">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Current status
                </p>
                <div className="flex items-center gap-2 font-bold text-orange-400">
                  <Clock size={16} />
                  {order.status}
                </div>
              </div>
            </div>
          </div>

          {order.status !== "Declined" && (
            <div className="p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-bold">Delivery progress</h3>
                <span className="text-xs text-gray-500">
                  {isDelivered ? "Completed" : "In progress"}
                </span>
              </div>

              <div className="space-y-4">
                {progressSteps.map((step, index) => {
                  const completed = index <= currentStep;

                  return (
                    <div key={step} className="flex items-center gap-4">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          completed
                            ? "bg-green-500 text-[#09130f]"
                            : "border border-white/10 bg-[#09130f] text-gray-500"
                        }`}
                      >
                        {completed ? (
                          <CheckCircle2 size={17} />
                        ) : index === 4 || index === 5 || index === 6 ? (
                          <Bike size={16} />
                        ) : index === 2 || index === 3 ? (
                          <ChefHat size={16} />
                        ) : (
                          <Clock size={16} />
                        )}
                      </div>

                      <div className="flex-1">
                        <p
                          className={`text-sm font-semibold ${
                            completed ? "text-white" : "text-gray-500"
                          }`}
                        >
                          {step}
                        </p>
                      </div>

                      {completed && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-green-400">
                          Done
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {order.status === "Declined" && (
            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4">
                <AlertCircle className="shrink-0 text-red-400" size={23} />
                <p className="text-sm text-gray-300">
                  This order was declined. Please contact support if you need assistance.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Delivery verification */}
        {order.status === "On the Way" && order.deliveryCredentials && (
          <section className="mb-6 overflow-hidden rounded-3xl border border-orange-500/30 bg-[#122019] shadow-xl shadow-orange-950/10">
            <div className="border-b border-orange-500/20 bg-orange-500/[0.06] p-6 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10">
                <ShieldCheck className="text-orange-400" size={30} />
              </div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-400">
                Delivery verification
              </p>
              <h2 className="mt-2 text-2xl font-black">
                Your food is on the way!
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-400">
                Give your PIN to the rider or let them scan your QR code when your food arrives.
              </p>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
              <div className="flex flex-col justify-center rounded-2xl border border-orange-500/20 bg-[#09130f] p-6 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Your delivery PIN
                </p>
                <p className="mt-4 text-4xl font-black tracking-[0.35em] text-orange-400">
                  {order.deliveryCredentials.pin}
                </p>
                <button
                  onClick={() => copyPin(order.deliveryCredentials!.pin)}
                  className="mx-auto mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#122019] px-4 py-2.5 text-xs font-bold text-gray-300 transition hover:border-orange-500/40 hover:text-orange-400"
                >
                  <Copy size={14} />
                  {copied ? "Copied!" : "Copy PIN"}
                </button>
              </div>

              <div className="rounded-2xl bg-white p-5 text-center">
                <p className="mb-4 text-sm font-black text-gray-900">
                  Delivery QR code
                </p>
                <div className="flex justify-center">
                  <QRCodeSVG
                    value={order.deliveryCredentials.qrToken}
                    size={190}
                    level="H"
                    includeMargin
                  />
                </div>
                <p className="mt-4 text-xs text-gray-600">
                  Keep this QR code private. It verifies your delivery.
                </p>
              </div>
            </div>
          </section>
        )}

        {order.status === "On the Way" && !order.deliveryCredentials && (
          <section className="mb-6 rounded-3xl border border-yellow-500/20 bg-[#122019] p-7 text-center">
            <Clock className="mx-auto mb-3 text-yellow-400" size={34} />
            <h2 className="text-lg font-black">
              Preparing your delivery code
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-400">
              Your rider is on the way. Your verification PIN and QR code will appear here shortly.
            </p>
          </section>
        )}

        {isDelivered && (
          <section className="mb-6 rounded-3xl border border-green-500/20 bg-[#122019] p-7 text-center">
            <CheckCircle2 className="mx-auto mb-3 text-green-400" size={38} />
            <h2 className="text-xl font-black text-green-400">
              Delivery completed
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Your delivery has been successfully verified. Enjoy your meal!
            </p>
          </section>
        )}

        {/* Delivery details */}
        <section className="mb-6 rounded-3xl border border-white/[0.07] bg-[#122019] p-6 sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-orange-500/10 p-3 text-orange-400">
              <Truck size={22} />
            </div>
            <div>
              <h2 className="text-xl font-black">Delivery details</h2>
              <p className="mt-1 text-xs text-gray-500">
                Where your order is going
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex gap-3">
              <User className="mt-1 shrink-0 text-orange-500" size={19} />
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Customer</p>
                <p className="mt-1 break-words text-sm font-semibold">
                  {order.customer}
                </p>
              </div>
            </div>

            {order.email && (
              <div className="flex gap-3">
                <ShieldCheck className="mt-1 shrink-0 text-orange-500" size={19} />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Email address</p>
                  <p className="mt-1 break-all text-sm font-semibold">
                    {order.email}
                  </p>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Phone className="mt-1 shrink-0 text-orange-500" size={19} />
              <div>
                <p className="text-xs text-gray-500">Phone number</p>
                <p className="mt-1 text-sm font-semibold">{order.phone}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <MapPin className="mt-1 shrink-0 text-orange-500" size={19} />
              <div>
                <p className="text-xs text-gray-500">Delivery address</p>
                <p className="mt-1 text-sm font-semibold leading-6">
                  {order.address}
                </p>
              </div>
            </div>
          </div>

          {order.instructions && (
            <div className="mt-7 border-t border-white/10 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Delivery instructions
              </p>
              <p className="mt-2 text-sm leading-6 text-gray-300">
                {order.instructions}
              </p>
            </div>
          )}
        </section>

        {/* Meals */}
        <section className="mb-6 rounded-3xl border border-white/[0.07] bg-[#122019] p-6 sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-orange-500/10 p-3 text-orange-400">
              <ShoppingBag size={22} />
            </div>
            <div>
              <h2 className="text-xl font-black">Your meals</h2>
              <p className="mt-1 text-xs text-gray-500">
                {order.items.length} different food items
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {order.items.map((item, index) => (
              <div
                key={`${item._id}-${index}`}
                className="flex items-center gap-4"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#09130f]">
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
                  <p className="truncate text-sm font-bold">{item.name}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-bold">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Payment summary */}
        <section className="mb-6 rounded-3xl border border-white/[0.07] bg-[#122019] p-6 sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-orange-500/10 p-3 text-orange-400">
              <CreditCard size={22} />
            </div>
            <div>
              <h2 className="text-xl font-black">Payment summary</h2>
              <p className="mt-1 text-xs text-gray-500">
                Breakdown of your order cost
              </p>
            </div>
          </div>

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

          <div className="mt-6 rounded-2xl border border-white/[0.07] bg-[#09130f] p-5">
            <p className="text-xs text-gray-500">Payment method</p>
            <p className="mt-1 font-bold">
              {isOnlinePayment
                ? "Online Payment — Paystack"
                : "Cash on Delivery"}
            </p>

            {isOnlinePayment && (
              <>
                <p className="mt-4 text-xs text-gray-500">Payment status</p>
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

        {/* Payment note */}
        <div className="mb-8 flex items-center justify-center gap-2 text-center text-xs text-gray-500">
          <ShieldCheck className="shrink-0 text-green-500" size={17} />
          {isPaid
            ? "Your payment has been verified by Paystack."
            : isOnlinePayment
              ? "Your payment has not yet been confirmed."
              : "Payment is due when your food arrives."}
        </div>

        {/* Actions */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/orders"
            className="flex items-center justify-center gap-2 rounded-2xl bg-orange-500 px-6 py-4 font-bold text-white shadow-lg shadow-orange-950/20 transition hover:bg-orange-600"
          >
            Track my order <ArrowRight size={18} />
          </Link>

          <Link
            href="/home"
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#122019] px-6 py-4 font-bold text-white transition hover:border-orange-500/50"
          >
            Continue shopping <ShoppingBag size={17} />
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
            <p className="text-gray-400">Loading your order...</p>
          </div>
        </main>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
