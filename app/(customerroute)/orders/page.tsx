
"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  Clock3,
  CheckCircle2,
  XCircle,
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
} from "lucide-react";

type OrderStatus =
  | "Pending"
  | "Accepted"
  | "Preparing"
  | "Ready"
  | "Completed"
  | "Declined";

type Order = {
  id: string;
  date: string;
  status: OrderStatus;
  restaurant: string;
  address: string;
  total: number;
  items: {
    name: string;
    quantity: number;
    price: number;
  }[];
};

const sampleOrders: Order[] = [
  {
    id: "CC-20261203-001",
    date: "Dec 3, 2026",
    status: "Preparing",
    restaurant: "Wok Stars Kitchen",
    address: "Ibadan, Nigeria",
    total: 12500,
    items: [
      { name: "Spicy Dan-Dan Noodles", quantity: 2, price: 4500 },
      { name: "Chicken Wings", quantity: 1, price: 3500 },
    ],
  },
  {
    id: "CC-20261201-002",
    date: "Dec 1, 2026",
    status: "Completed",
    restaurant: "Mama's Kitchen",
    address: "Ibadan, Nigeria",
    total: 8500,
    items: [
      { name: "Jollof Rice", quantity: 1, price: 5000 },
      { name: "Fried Plantain", quantity: 1, price: 2500 },
    ],
  },
  {
    id: "CC-20261129-003",
    date: "Nov 29, 2026",
    status: "Declined",
    restaurant: "The Food Spot",
    address: "Ibadan, Nigeria",
    total: 6000,
    items: [{ name: "Fried Rice", quantity: 2, price: 3000 }],
  },
];

const statusStyles: Record<OrderStatus, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Accepted: "bg-blue-100 text-blue-700",
  Preparing: "bg-orange-100 text-orange-700",
  Ready: "bg-purple-100 text-purple-700",
  Completed: "bg-emerald-100 text-emerald-700",
  Declined: "bg-red-100 text-red-700",
};

const steps: OrderStatus[] = [
  "Pending",
  "Accepted",
  "Preparing",
  "Ready",
  "Completed",
];

function formatPrice(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState<"Active" | "History">("Active");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const activeOrders = sampleOrders.filter(
    (order) => !["Completed", "Declined"].includes(order.status)
  );

  const historyOrders = sampleOrders.filter((order) =>
    ["Completed", "Declined"].includes(order.status)
  );

  const displayedOrders = useMemo(() => {
    const source = activeTab === "Active" ? activeOrders : historyOrders;

    return source.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.restaurant.toLowerCase().includes(search.toLowerCase()) ||
        order.items.some((item) =>
          item.name.toLowerCase().includes(search.toLowerCase())
        );

      const matchesFilter = filter === "All" || order.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [activeTab, search, filter]);

  function handleReorder(order: Order) {
    // Cart integration will be connected when we implement real order data.
    alert(`Reorder feature will be connected for ${order.id}.`);
  }

  return (
    <main className="min-h-screen bg-[#f7f8f6] dark:bg-slate-950 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">

        {/* Page heading */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-emerald-600 mb-2">
              YOUR CHOPPYCHOP ACCOUNT
            </p>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
              My Orders
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
              Track deliveries and revisit your favourite meals.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-3 shadow-sm">
            <div className="bg-emerald-100 dark:bg-emerald-900/40 p-2 rounded-xl text-emerald-600">
              <Package size={21} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Total orders</p>
              <p className="font-black text-slate-900 dark:text-white">
                {sampleOrders.length}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-1.5 bg-slate-200/70 dark:bg-slate-900 rounded-2xl mb-6 max-w-md">
          {(["Active", "History"] as const).map((tab) => {
            const count =
              tab === "Active" ? activeOrders.length : historyOrders.length;

            return (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setFilter("All");
                  setExpandedOrder(null);
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                  activeTab === tab
                    ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab}
                <span className="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search and filters */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 mb-6 shadow-sm">
          <div className="relative mb-4">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search meals, restaurants or order ID..."
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              "All",
              ...(activeTab === "Active"
                ? ["Pending", "Accepted", "Preparing", "Ready"]
                : ["Completed", "Declined"]),
            ].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition ${
                  filter === item
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Order list */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {displayedOrders.map((order) => {
              const expanded = expandedOrder === order.id;
              const currentStep = steps.indexOf(order.status);

              return (
                <motion.article
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm"
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 rounded-2xl">
                          <ShoppingBag size={23} />
                        </div>

                        <div>
                          <h2 className="font-black text-lg text-slate-900 dark:text-white">
                            {order.restaurant}
                          </h2>
                          <p className="text-xs text-slate-500 mt-1">
                            Order #{order.id}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            {order.date}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`w-fit px-3 py-2 rounded-full text-xs font-bold ${statusStyles[order.status]}`}
                      >
                        {order.status === "Completed"
                          ? "Delivered"
                          : order.status === "Declined"
                          ? "Cancelled"
                          : order.status}
                      </span>
                    </div>

                    {/* Order progress */}
                    {activeTab === "Active" && (
                      <div className="mt-7 mb-5">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                            Order progress
                          </p>
                          <span className="text-xs text-emerald-600 font-semibold">
                            {order.status === "Preparing"
                              ? "Your meal is being prepared"
                              : order.status === "Ready"
                              ? "Ready for delivery"
                              : order.status === "Accepted"
                              ? "Restaurant accepted your order"
                              : "Waiting for restaurant"}
                          </span>
                        </div>

                        <div className="flex items-center">
                          {steps.map((step, index) => {
                            const completed = index <= currentStep;

                            return (
                              <div
                                key={step}
                                className="flex-1 flex flex-col items-center relative"
                              >
                                {index !== 0 && (
                                  <div
                                    className={`absolute right-1/2 top-4 h-1 w-full ${
                                      index <= currentStep
                                        ? "bg-emerald-500"
                                        : "bg-slate-200 dark:bg-slate-700"
                                    }`}
                                  />
                                )}
                                <div
                                  className={`relative z-10 h-8 w-8 rounded-full flex items-center justify-center ${
                                    completed
                                      ? "bg-emerald-500 text-white"
                                      : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                                  }`}
                                >
                                  {index === 0 ? (
                                    <Clock3 size={15} />
                                  ) : index === 1 ? (
                                    <CheckCircle2 size={15} />
                                  ) : index === 2 ? (
                                    <ChefHat size={15} />
                                  ) : index === 3 ? (
                                    <Bike size={15} />
                                  ) : (
                                    <CheckCircle2 size={15} />
                                  )}
                                </div>
                                <span className="text-[9px] sm:text-[10px] mt-2 text-slate-500 text-center">
                                  {step === "Completed" ? "Delivered" : step}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Order summary */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                      <div>
                        <p className="text-sm text-slate-500">
                          {order.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0
                          )}{" "}
                          items
                        </p>
                        <p className="font-black text-slate-900 dark:text-white text-lg mt-1">
                          {formatPrice(order.total)}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {activeTab === "History" && order.status === "Completed" && (
                          <button
                            onClick={() => handleReorder(order)}
                            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                          >
                            <RefreshCw size={15} />
                            Reorder
                          </button>
                        )}

                        <button
                          onClick={() =>
                            setExpandedOrder(expanded ? null : order.id)
                          }
                          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                        >
                          {expanded ? "Hide details" : "View details"}
                          {expanded ? (
                            <ChevronUp size={15} />
                          ) : (
                            <ChevronDown size={15} />
                          )}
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
                        <div className="p-5 sm:p-6 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800">
                          <h3 className="font-black text-sm text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                            <Receipt size={17} />
                            Order details
                          </h3>

                          <div className="space-y-3 mb-5">
                            {order.items.map((item, index) => (
                              <div
                                key={index}
                                className="flex justify-between gap-3 text-sm"
                              >
                                <div>
                                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                                    {item.quantity} × {item.name}
                                  </p>
                                </div>
                                <p className="font-bold text-slate-900 dark:text-white">
                                  {formatPrice(item.price * item.quantity)}
                                </p>
                              </div>
                            ))}
                          </div>

                          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                              <MapPin size={16} />
                              Delivery address
                            </div>
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">
                              {order.address}
                            </p>
                          </div>

                          <div className="flex justify-between mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                            <span className="font-bold text-slate-700 dark:text-slate-300">
                              Order total
                            </span>
                            <span className="font-black text-emerald-600">
                              {formatPrice(order.total)}
                            </span>
                          </div>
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
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl px-6 py-16 text-center">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 mb-5">
                {activeTab === "Active" ? (
                  <Utensils size={30} />
                ) : (
                  <Package size={30} />
                )}
              </div>

              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                {search || filter !== "All"
                  ? "No matching orders"
                  : activeTab === "Active"
                  ? "No active orders yet"
                  : "Your order history is empty"}
              </h3>

              <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
                {search || filter !== "All"
                  ? "Try another search or select a different status filter."
                  : "When you place an order on ChoppyChop, it will appear here."}
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
