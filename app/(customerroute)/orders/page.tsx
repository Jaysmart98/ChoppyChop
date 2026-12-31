"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  Clock3,
  CheckCircle2,
  Search,
  ChevronDown,
  ChevronUp,
  MapPin,
  Receipt,
  RefreshCw,
  ShoppingBag,
  Bike,
  ChefHat,
  Utensils,
  Loader2,
  AlertCircle,
  ArrowUpRight,
  Truck,
} from "lucide-react";

type OrderStatus =
  | "Pending"
  | "Accepted"
  | "Preparing"
  | "Ready"
  | "Rider Assigned"
  | "Picked Up"
  | "On the Way"
  | "Delivered"
  | "Completed"
  | "Declined";

type Order = {
  id: string;
  customer: string;
  phone: string;
  address: string;
  paymentMethod: string;
  paymentStatus: string;
  date: string;
  createdAt: string;
  status: OrderStatus;
  restaurant: string;
  total: number;
  items: {
    _id: string;
    name: string;
    quantity: number;
    price: number;
    img?: string;
  }[];
};

const statusStyles: Record<OrderStatus, string> = {
  Pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Accepted: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Preparing: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  Ready: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "Rider Assigned": "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  "Picked Up": "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  "On the Way": "bg-sky-500/10 text-sky-400 border-sky-500/20",
  Delivered: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Declined: "bg-red-500/10 text-red-400 border-red-500/20",
};

const steps: OrderStatus[] = [
  "Pending",
  "Accepted",
  "Preparing",
  "Ready",
  "Rider Assigned",
  "Picked Up",
  "On the Way",
  "Delivered",
];

const activeStatuses: OrderStatus[] = [
  "Pending",
  "Accepted",
  "Preparing",
  "Ready",
  "Rider Assigned",
  "Picked Up",
  "On the Way",
];

const historyStatuses: OrderStatus[] = [
  "Delivered",
  "Completed",
  "Declined",
];

function formatPrice(amount: number) {
  return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
}

function formatDate(date: string) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function isOrderStatus(value: string): value is OrderStatus {
  return [
    "Pending",
    "Accepted",
    "Preparing",
    "Ready",
    "Rider Assigned",
    "Picked Up",
    "On the Way",
    "Delivered",
    "Completed",
    "Declined",
  ].includes(value);
}

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState<"Active" | "History">("Active");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      try {
        const response = await fetch("/api/orders", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to retrieve your orders.");
        }

        if (!Array.isArray(result.orders)) {
          throw new Error("The server returned an invalid orders response.");
        }

        const formattedOrders: Order[] = result.orders
          .filter(
            (item: any) =>
              item &&
              typeof item.id === "string" &&
              typeof item.status === "string" &&
              isOrderStatus(item.status)
          )
          .map((item: any) => ({
            id: item.id,
            customer: item.customer || "",
            phone: item.phone || "",
            address: item.address || "",
            paymentMethod: item.paymentMethod || "",
            paymentStatus: item.paymentStatus || "pending",
            date: formatDate(item.createdAt),
            createdAt: item.createdAt,
            status: item.status,
            restaurant: "Your ChoppyChop order",
            total: Number(item.total || 0),
            items: Array.isArray(item.items)
              ? item.items.map((food: any) => ({
                  _id: String(food._id || food.menuItem || food.name),
                  name: food.name || "Food item",
                  quantity: Number(food.quantity || 0),
                  price: Number(food.price || 0),
                  img: food.img || "",
                }))
              : [],
          }));

        if (!cancelled) {
          setOrders(formattedOrders);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load your orders."
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadOrders();
    const interval = setInterval(loadOrders, 15000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const activeOrders = useMemo(
    () => orders.filter((order) => activeStatuses.includes(order.status)),
    [orders]
  );

  const historyOrders = useMemo(
    () => orders.filter((order) => historyStatuses.includes(order.status)),
    [orders]
  );

  const displayedOrders = useMemo(() => {
    const source = activeTab === "Active" ? activeOrders : historyOrders;

    return source.filter((order) => {
      const term = search.toLowerCase();

      const matchesSearch =
        order.id.toLowerCase().includes(term) ||
        order.restaurant.toLowerCase().includes(term) ||
        order.items.some((item) => item.name.toLowerCase().includes(term));

      const matchesFilter = filter === "All" || order.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [activeTab, activeOrders, historyOrders, search, filter]);

  function handleReorder(order: Order) {
    alert(`Reorder feature will be connected for ${order.id}.`);
  }

  function getProgressMessage(status: OrderStatus) {
    switch (status) {
      case "Pending":
        return "Waiting for restaurant";
      case "Accepted":
        return "Restaurant accepted your order";
      case "Preparing":
        return "Your meal is being prepared";
      case "Ready":
        return "Your meal is ready";
      case "Rider Assigned":
        return "A rider has been assigned";
      case "Picked Up":
        return "Rider has picked up your order";
      case "On the Way":
        return "Your food is on the way";
      case "Delivered":
      case "Completed":
        return "Your order has been delivered";
      default:
        return "Order declined";
    }
  }

  const inputStyle =
    "w-full rounded-xl border border-slate-700/70 bg-slate-950/70 text-slate-100 placeholder:text-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  return (
    <main className="min-h-screen bg-[#080d0b] text-slate-100 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-9">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold tracking-wider text-emerald-400 mb-4">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              YOUR CHOPPYCHOP ACCOUNT
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              My Orders<span className="text-emerald-400">.</span>
            </h1>

            <p className="text-slate-400 mt-3 text-sm sm:text-base">
              Keep track of your meals, deliveries and past orders.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-[#111a16] px-5 py-4">
            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
              <Package size={23} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Total orders</p>
              <p className="text-2xl font-black text-white">{orders.length}</p>
            </div>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="rounded-3xl border border-slate-800 bg-[#111a16] p-14 text-center">
            <Loader2 className="mx-auto mb-4 animate-spin text-emerald-400" size={38} />
            <p className="text-sm text-slate-400">Loading your orders...</p>
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="rounded-3xl border border-red-500/20 bg-[#171211] p-10 text-center">
            <AlertCircle className="mx-auto mb-4 text-red-400" size={38} />
            <h2 className="text-xl font-black text-white">Unable to load orders</h2>
            <p className="mt-2 text-sm text-slate-400">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        )}

        {!isLoading && !error && (
          <>
            {/* Tabs */}
            <div className="grid grid-cols-2 gap-3 max-w-md mb-6">
              {(["Active", "History"] as const).map((tab) => {
                const count =
                  tab === "Active" ? activeOrders.length : historyOrders.length;

                const selected = activeTab === tab;

                return (
                  <button
                    key={tab}
                    onClick={() => {
                      setActiveTab(tab);
                      setFilter("All");
                      setExpandedOrder(null);
                    }}
                    className={`flex items-center justify-between rounded-2xl border px-5 py-4 text-sm font-bold transition ${
                      selected
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                        : "border-slate-800 bg-[#111a16] text-slate-400 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    {tab}
                    <span className={`rounded-full px-2.5 py-1 text-xs ${
                      selected
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-800 text-slate-400"
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search and filters */}
            <div className="rounded-3xl border border-slate-800 bg-[#111a16] p-4 sm:p-5 mb-7">
              <div className="relative mb-4">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search meals or order ID..."
                  className={`${inputStyle} py-3.5 pl-12 pr-4 text-sm`}
                />
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {[
                  "All",
                  ...(activeTab === "Active" ? activeStatuses : historyStatuses),
                ].map((item) => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={`whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                      filter === item
                        ? "border-emerald-500 bg-emerald-500 text-slate-950"
                        : "border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders */}
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {displayedOrders.map((order) => {
                  const expanded = expandedOrder === order.id;
                  const isDeclined = order.status === "Declined";
                  const currentStep = steps.indexOf(
                    order.status === "Completed" ? "Delivered" : order.status
                  );

                  return (
                    <motion.article
                      key={order.id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="overflow-hidden rounded-3xl border border-slate-800 bg-[#111a16] shadow-xl shadow-black/10 transition hover:border-slate-700"
                    >
                      <div className="p-5 sm:p-7">
                        {/* Order heading */}
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-emerald-400">
                              <ShoppingBag size={24} />
                            </div>

                            <div>
                              <h2 className="text-lg font-black text-white">
                                {order.restaurant}
                              </h2>
                              <p className="mt-1 text-xs text-slate-500">
                                Order #{order.id}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {order.date}
                              </p>
                            </div>
                          </div>

                          <span className={`w-fit rounded-full border px-3.5 py-2 text-xs font-bold ${statusStyles[order.status]}`}>
                            {order.status === "Completed"
                              ? "Delivered"
                              : order.status === "Declined"
                                ? "Cancelled"
                                : order.status}
                          </span>
                        </div>

                        {/* Progress */}
                        {activeTab === "Active" && !isDeclined && (
                          <div className="mt-8 mb-6 rounded-2xl border border-slate-800 bg-slate-950/50 p-4 sm:p-5">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
                              <p className="text-sm font-bold text-slate-200">
                                Order progress
                              </p>
                              <span className="text-xs font-semibold text-emerald-400">
                                {getProgressMessage(order.status)}
                              </span>
                            </div>

                            <div className="flex items-center">
                              {steps.map((step, index) => {
                                const completed = index <= currentStep;

                                return (
                                  <div key={step} className="relative flex min-w-0 flex-1 flex-col items-center">
                                    {index !== 0 && (
                                      <div className={`absolute right-1/2 top-4 h-0.5 w-full ${
                                        index <= currentStep
                                          ? "bg-emerald-500"
                                          : "bg-slate-700"
                                      }`} />
                                    )}

                                    <div className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border ${
                                      completed
                                        ? "border-emerald-400 bg-emerald-500 text-slate-950"
                                        : "border-slate-700 bg-slate-900 text-slate-500"
                                    }`}>
                                      {index === 0 ? (
                                        <Clock3 size={14} />
                                      ) : index <= 2 ? (
                                        <ChefHat size={14} />
                                      ) : index <= 6 ? (
                                        <Bike size={14} />
                                      ) : (
                                        <CheckCircle2 size={14} />
                                      )}
                                    </div>

                                    <span className="mt-2 text-center text-[8px] leading-tight text-slate-500 sm:text-[10px]">
                                      {step === "Rider Assigned"
                                        ? "Rider"
                                        : step === "Picked Up"
                                          ? "Picked up"
                                          : step === "On the Way"
                                            ? "On way"
                                            : step}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Summary */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-slate-800 pt-5">
                          <div>
                            <p className="text-xs text-slate-500">
                              {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                            </p>
                            <p className="mt-1 text-2xl font-black text-white">
                              {formatPrice(order.total)}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {activeTab === "History" && order.status !== "Declined" && (
                              <button
                                onClick={() => handleReorder(order)}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/20"
                              >
                                <RefreshCw size={15} />
                                Reorder
                              </button>
                            )}

                            <button
                              onClick={() => setExpandedOrder(expanded ? null : order.id)}
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-300 transition hover:border-slate-600 hover:text-white"
                            >
                              {expanded ? "Hide details" : "View details"}
                              {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Expanded details */}
                      <AnimatePresence>
                        {expanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-slate-800 bg-slate-950/60 p-5 sm:p-7">
                              <h3 className="mb-5 flex items-center gap-2 text-sm font-black text-white">
                                <Receipt size={17} className="text-emerald-400" />
                                Order details
                              </h3>

                              <div className="mb-6 space-y-4">
                                {order.items.map((item, index) => (
                                  <div key={`${item._id}-${index}`} className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-emerald-400">
                                        <Utensils size={17} />
                                      </div>
                                      <div>
                                        <p className="text-sm font-semibold text-slate-200">
                                          {item.quantity} × {item.name}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                          {formatPrice(item.price)} each
                                        </p>
                                      </div>
                                    </div>
                                    <p className="text-sm font-bold text-white">
                                      {formatPrice(item.price * item.quantity)}
                                    </p>
                                  </div>
                                ))}
                              </div>

                              <div className="border-t border-slate-800 pt-5">
                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                                  <MapPin size={15} className="text-emerald-400" />
                                  DELIVERY ADDRESS
                                </div>
                                <p className="mt-2 text-sm text-slate-300">
                                  {order.address || "Address unavailable"}
                                </p>
                              </div>

                              <div className="mt-5 flex justify-between border-t border-slate-800 pt-5">
                                <span className="text-sm font-bold text-slate-400">Order total</span>
                                <span className="text-lg font-black text-emerald-400">
                                  {formatPrice(order.total)}
                                </span>
                              </div>

                              <div className="mt-4 text-xs text-slate-500">
                                Payment:{" "}
                                <span className="font-semibold capitalize text-slate-300">
                                  {order.paymentMethod === "card" ? "Paystack" : "Cash on delivery"}
                                </span>
                                {" · "}
                                <span className="font-semibold capitalize text-slate-300">
                                  {order.paymentStatus}
                                </span>
                              </div>

                              <a
                                href={`/order-confirmation?id=${encodeURIComponent(order.id)}`}
                                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/20"
                              >
                                View order confirmation
                                <ArrowUpRight size={15} />
                              </a>

                              {order.status === "On the Way" && (
                                <p className="mt-3 text-xs text-slate-500">
                                  Open your confirmation page to view your delivery PIN and QR code.
                                </p>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.article>
                  );
                })}
              </AnimatePresence>

              {/* Empty state */}
              {displayedOrders.length === 0 && (
                <div className="rounded-3xl border border-slate-800 bg-[#111a16] px-6 py-16 text-center">
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                    {activeTab === "Active" ? <Utensils size={29} /> : <Package size={29} />}
                  </div>

                  <h3 className="text-xl font-black text-white">
                    {search || filter !== "All"
                      ? "No matching orders"
                      : activeTab === "Active"
                        ? "No active orders yet"
                        : "Your order history is empty"}
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                    {search || filter !== "All"
                      ? "Try another search or select a different status filter."
                      : "When you place an order on ChoppyChop, it will appear here."}
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
