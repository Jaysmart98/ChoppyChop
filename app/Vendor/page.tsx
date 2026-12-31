"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  TrendingUp,
  Clock,
  Settings,
  UtensilsCrossed,
  ArrowUpRight,
  Sparkles,
  ChefHat,
  Truck,
  CheckCircle2,
  CircleDot,
  ClipboardList,
  Plus,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

interface Order {
  orderId: string;
  vendorOrderId: string;
  customer: string;
  phone?: string;
  address?: string;
  items: {
    name: string;
    quantity: number;
    price: number;
    img?: string;
  }[];
  subtotal: number;
  status: "Pending" | "Accepted" | "Preparing" | "Ready" | "Declined";
  overallOrderStatus: string;
  createdAt?: string;
}

const COLLECTED_STATUSES = [
  "Picked Up",
  "On the Way",
  "Delivered",
  "Completed",
];

const ACTIVE_PARENT_STATUSES = [
  "Pending",
  "Accepted",
  "Preparing",
  "Ready",
  "Rider Assigned",
];

export default function VendorDashboard() {
  const [darkMode, setDarkMode] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPreferences = () => {
      try {
        const saved = localStorage.getItem("choppychop-vendor-preferences");

        if (saved) {
          const preferences = JSON.parse(saved);
          setDarkMode(Boolean(preferences.darkMode));
        }
      } catch (error) {
        console.error("Could not load vendor preferences:", error);
      }
    };

    loadPreferences();
    window.addEventListener("storage", loadPreferences);

    return () => window.removeEventListener("storage", loadPreferences);
  }, []);

  const fetchOrders = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch("/api/vendor/orders", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load your orders.");
      }

      const fetchedOrders = Array.isArray(data)
        ? data
        : data.orders || [];

      setOrders(fetchedOrders);
    } catch (err) {
      console.error("Vendor dashboard order error:", err);
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    // Keep the dashboard reasonably up to date.
    const interval = window.setInterval(() => {
      fetchOrders(true);
    }, 30000);

    return () => window.clearInterval(interval);
  }, [fetchOrders]);

  const isCollected = (order: Order) =>
    COLLECTED_STATUSES.includes(order.overallOrderStatus);

  const isActive = (order: Order) =>
    order.status !== "Declined" &&
    ACTIVE_PARENT_STATUSES.includes(order.overallOrderStatus);

  const activeOrders = orders.filter(isActive);

  const newOrders = activeOrders.filter(
    (order) => order.status === "Pending"
  );

  const preparingOrders = activeOrders.filter(
    (order) => order.status === "Preparing"
  );

  const readyOrders = activeOrders.filter(
    (order) => order.overallOrderStatus === "Ready"
  );

  const riderAssignedOrders = activeOrders.filter(
    (order) => order.overallOrderStatus === "Rider Assigned"
  );

  const collectedSales = orders
    .filter(isCollected)
    .reduce((total, order) => total + Number(order.subtotal || 0), 0);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);

  const getDisplayStatus = (order: Order) => {
    if (order.overallOrderStatus === "Rider Assigned") {
      return "Rider assigned";
    }

    if (order.overallOrderStatus === "Picked Up") {
      return "Picked up";
    }

    if (order.overallOrderStatus === "On the Way") {
      return "On the way";
    }

    if (order.overallOrderStatus === "Delivered") {
      return "Delivered";
    }

    if (order.overallOrderStatus === "Completed") {
      return "Completed";
    }

    return order.status;
  };

  const pageBg = darkMode ? "bg-[#111827]" : "bg-[#f7f7f5]";
  const cardBg = darkMode ? "bg-[#1f2937]" : "bg-white";
  const borderColor = darkMode ? "border-slate-700" : "border-slate-200/80";
  const dividerColor = darkMode ? "border-slate-700" : "border-slate-100";
  const headingColor = darkMode ? "text-white" : "text-slate-900";
  const bodyColor = darkMode ? "text-slate-300" : "text-slate-500";
  const mutedText = darkMode ? "text-slate-400" : "text-slate-400";

  const stats = [
    {
      label: "Active orders",
      value: activeOrders.length.toString(),
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50",
      note: "Orders still in your queue",
    },
    {
      label: "Collected sales",
      value: formatCurrency(collectedSales),
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      note: "Value of orders collected by riders",
    },
    {
      label: "Ready for pickup",
      value: readyOrders.length.toString(),
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
      note: "Awaiting rider collection",
    },
    {
      label: "Rider assigned",
      value: riderAssignedOrders.length.toString(),
      icon: Truck,
      color: "text-violet-600",
      bg: "bg-violet-50",
      note: "Awaiting rider pickup",
    },
  ];

  return (
    <main
      className={`min-h-screen ${pageBg} ${headingColor} transition-colors duration-300`}
    >
      <header
        className={`sticky top-0 z-30 border-b ${borderColor} ${
          darkMode ? "bg-[#1f2937]/95" : "bg-white/90"
        } backdrop-blur-xl`}
      >
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/vendor" className="flex items-center gap-3 no-underline">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg">
              <UtensilsCrossed size={21} />
            </div>

            <div>
              <h1 className={`text-xl font-black tracking-tight ${headingColor}`}>
                choppy<span className="text-orange-500">chop</span>
              </h1>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Vendor studio
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchOrders(true)}
              disabled={refreshing}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold ${
                darkMode
                  ? "border-slate-600 text-slate-300"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              href="/vendor/settings"
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold no-underline ${
                darkMode
                  ? "border-slate-600 text-slate-300"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              <Settings size={17} />
              <span className="hidden sm:inline">Settings</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] space-y-8 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <section className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div
              className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${
                darkMode
                  ? "border-orange-500/20 bg-orange-500/10 text-orange-400"
                  : "border-orange-100 bg-orange-50 text-orange-600"
              }`}
            >
              <Sparkles size={14} />
              YOUR BUSINESS AT A GLANCE
            </div>

            <h2 className={`text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl ${headingColor}`}>
              Kitchen console<span className="text-orange-500">.</span>
            </h2>

            <p className={`mt-3 max-w-xl text-sm leading-6 sm:text-base ${bodyColor}`}>
              Welcome back, Wok Stars Kitchen. Here's what's happening with
              your store today.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/vendor/orders"
              className={`flex items-center justify-center gap-2 rounded-2xl border px-5 py-3.5 text-sm font-bold no-underline ${
                darkMode
                  ? "border-slate-600 bg-[#1f2937] text-slate-200"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              <ClipboardList size={17} />
              Manage orders
            </Link>

            <Link
              href="/vendor/menu"
              className="flex items-center justify-center gap-2 rounded-2xl bg-orange-500 px-6 py-3.5 text-sm font-extrabold text-white no-underline hover:bg-orange-600"
            >
              <Plus size={19} />
              New menu item
            </Link>
          </div>
        </section>

        <section className="relative overflow-hidden rounded-[28px] bg-[#191919] p-7 text-white shadow-xl sm:p-9">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-orange-500/20 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-orange-300">
                <ChefHat size={15} />
                YOUR KITCHEN WORKSPACE
              </div>

              <h3 className="text-2xl font-black leading-tight sm:text-3xl">
                Great food deserves an excellent storefront.
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Manage your menu, stay on top of incoming orders and deliver a
                great experience to every customer.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500">
                <ClipboardList size={23} />
              </div>
              <div>
                <p className="text-3xl font-black">
                  {loading ? "—" : activeOrders.length}
                </p>
                <p className="text-xs text-slate-400">Active orders</p>
              </div>
              <ArrowUpRight className="ml-3 text-orange-400" size={22} />
            </div>
          </div>
        </section>

        {error && (
          <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-700 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle size={20} />
              <p className="text-sm font-medium">{error}</p>
            </div>
            <button
              onClick={() => fetchOrders()}
              className="text-sm font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className={`text-lg font-extrabold ${headingColor}`}>
                Business overview
              </h3>
              <p className={`mt-1 text-xs ${mutedText}`}>
                Figures from your actual paid orders
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                darkMode
                  ? "bg-[#283548] text-slate-300"
                  : "bg-white text-slate-500"
              }`}
            >
              Live data
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`rounded-[24px] border ${borderColor} ${cardBg} p-6 shadow-sm`}
              >
                <div className="flex items-start justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.bg} ${stat.color}`}>
                    <stat.icon size={23} />
                  </div>
                  <ArrowUpRight size={18} className="text-slate-400" />
                </div>

                <p className={`mt-6 text-xs font-bold uppercase tracking-wider ${mutedText}`}>
                  {stat.label}
                </p>
                <p className={`mt-2 text-2xl font-black tracking-tight ${headingColor}`}>
                  {loading ? "—" : stat.value}
                </p>
                <p className={`mt-2 text-xs ${mutedText}`}>{stat.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "New orders",
              value: newOrders.length,
              icon: CircleDot,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              label: "Preparing",
              value: preparingOrders.length,
              icon: ChefHat,
              color: "text-amber-600",
              bg: "bg-amber-50",
            },
            {
              label: "Ready for pickup",
              value: readyOrders.length,
              icon: CheckCircle2,
              color: "text-emerald-600",
              bg: "bg-emerald-50",
            },
          ].map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-4 rounded-2xl border ${borderColor} ${cardBg} p-5 shadow-sm`}
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.bg} ${item.color}`}>
                <item.icon size={21} />
              </div>
              <div>
                <p className={`text-2xl font-black ${headingColor}`}>
                  {loading ? "—" : item.value}
                </p>
                <p className={`text-xs font-medium ${mutedText}`}>
                  {item.label}
                </p>
              </div>
            </div>
          ))}
        </section>

        <section className={`overflow-hidden rounded-[28px] border ${borderColor} ${cardBg} shadow-sm`}>
          <div className={`flex flex-col justify-between gap-4 border-b ${dividerColor} px-6 py-6 sm:flex-row sm:items-center sm:px-8`}>
            <div>
              <div className="flex items-center gap-2">
                <h3 className={`text-lg font-extrabold ${headingColor}`}>
                  Active order dispatch
                </h3>
                <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-extrabold text-orange-600">
                  {loading ? "..." : `${activeOrders.length} ORDERS`}
                </span>
              </div>
              <p className={`mt-1 text-sm ${mutedText}`}>
                A preview of your current customer orders.
              </p>
            </div>

            <Link
              href="/vendor/orders"
              className="flex items-center gap-2 text-sm font-bold text-orange-600 no-underline hover:text-orange-700"
            >
              View all orders
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="space-y-4 p-5 sm:p-8">
            {loading && (
              <div className={`py-12 text-center text-sm ${mutedText}`}>
                Loading your orders...
              </div>
            )}

            {!loading && activeOrders.length === 0 && (
              <div className="py-14 text-center">
                <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                  darkMode
                    ? "bg-[#283548] text-slate-500"
                    : "bg-slate-50 text-slate-300"
                }`}>
                  <Package size={30} />
                </div>
                <h4 className={`mt-4 font-extrabold ${headingColor}`}>
                  No active orders
                </h4>
                <p className={`mt-2 text-sm ${mutedText}`}>
                  New customer orders will appear here.
                </p>
              </div>
            )}

            {!loading && activeOrders.slice(0, 5).map((order) => (
              <div
                key={order.vendorOrderId || order.orderId}
                className={`flex flex-col gap-4 rounded-[22px] border ${
                  darkMode
                    ? "border-slate-700 bg-[#283548]"
                    : "border-slate-100 bg-[#fafaf9]"
                } p-5 sm:flex-row sm:items-center sm:justify-between`}
              >
                <div className="min-w-0">
                  <h4 className={`break-words font-extrabold ${headingColor}`}>
                    Order #{order.orderId.slice(-6)}
                  </h4>

                  <p className={`mt-1 text-xs ${bodyColor}`}>
                    Customer: {order.customer}
                  </p>

                  <p className={`mt-1 text-xs ${mutedText}`}>
                    {order.items
                      .map((item) => `${item.name} × ${item.quantity}`)
                      .join(", ")}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-orange-50 px-3 py-1 text-[10px] font-extrabold text-orange-600">
                      {getDisplayStatus(order)}
                    </span>
                    <span className={`text-xs font-semibold ${bodyColor}`}>
                      {formatCurrency(order.subtotal)}
                    </span>
                  </div>
                </div>

                <Link
                  href="/vendor/orders"
                  className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-xs font-extrabold text-white no-underline hover:bg-orange-600"
                >
                  Manage order
                  <ArrowRight size={15} />
                </Link>
              </div>
            ))}

            {!loading && activeOrders.length > 5 && (
              <p className={`text-center text-xs ${mutedText}`}>
                Showing 5 of {activeOrders.length} active orders.
              </p>
            )}
          </div>
        </section>

        <footer className={`flex flex-col items-center justify-between gap-3 border-t ${borderColor} py-6 text-xs ${mutedText} sm:flex-row`}>
          <p>ChoppyChop Vendor Studio</p>
          <Link
            href="/vendor/menu"
            className="flex items-center gap-2 font-bold text-orange-600 no-underline"
          >
            Manage your menu
            <ArrowRight size={14} />
          </Link>
        </footer>
      </div>
    </main>
  );
}
