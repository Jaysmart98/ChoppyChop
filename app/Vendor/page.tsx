"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  TrendingUp,
  Clock,
  AlertCircle,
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
} from "lucide-react";

interface Order {
  id: number;
  item: string;
  customer: string;
  status: "New" | "Preparing" | "Dispatched";
}

export default function VendorDashboard() {
  const [darkMode, setDarkMode] = useState(false);

  const [orders, setOrders] = useState<Order[]>([
    { id: 101, item: "Spicy Dan-Dan Noodles × 2", customer: "Sarah J.", status: "New" },
    { id: 102, item: "Chicken Fried Rice × 1", customer: "Mike T.", status: "New" },
  ]);

  // Load the saved theme preference from Settings.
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

    // Keep the dashboard updated if preferences change in another tab.
    window.addEventListener("storage", loadPreferences);

    return () => window.removeEventListener("storage", loadPreferences);
  }, []);

  const handlePrepare = (id: number) => {
    setOrders(prev =>
      prev.map(o => o.id === id ? { ...o, status: "Preparing" } : o)
    );
  };

  const handleDispatch = (id: number) => {
    setOrders(prev =>
      prev.map(o => o.id === id ? { ...o, status: "Dispatched" } : o)
    );

    setTimeout(() => {
      setOrders(prev => prev.filter(o => o.id !== id));
      alert(`Order #${id} has been dispatched to a nearby rider.`);
    }, 500);
  };

  const handleDecline = (id: number) => {
    const reason = prompt("Please provide a reason for declining this order:");

    if (reason) {
      setOrders(prev => prev.filter(o => o.id !== id));
    }
  };

  const newOrders = orders.filter(o => o.status === "New").length;
  const preparingOrders = orders.filter(o => o.status === "Preparing").length;
  const dispatchedOrders = orders.filter(o => o.status === "Dispatched").length;

  const stats = [
    {
      label: "Active orders",
      value: orders.length.toString(),
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50",
      note: "Orders in your queue",
    },
    {
      label: "Daily revenue",
      value: "₦75,600",
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      note: "Today's earnings",
    },
    {
      label: "Avg. prep time",
      value: "14m",
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
      note: "Average kitchen time",
    },
    {
      label: "Alerts",
      value: "0",
      icon: AlertCircle,
      color: "text-rose-600",
      bg: "bg-rose-50",
      note: "Needs your attention",
    },
  ];

  const pageBg = darkMode ? "bg-[#111827]" : "bg-[#f7f7f5]";
  const cardBg = darkMode ? "bg-[#1f2937]" : "bg-white";
  const mutedBg = darkMode ? "bg-[#283548]" : "bg-[#fafaf9]";
  const borderColor = darkMode ? "border-slate-700" : "border-slate-200/80";
  const dividerColor = darkMode ? "border-slate-700" : "border-slate-100";
  const headingColor = darkMode ? "text-white" : "text-slate-900";
  const bodyColor = darkMode ? "text-slate-300" : "text-slate-500";
  const mutedText = darkMode ? "text-slate-400" : "text-slate-400";

  return (
    <main className={`min-h-screen ${pageBg} ${headingColor} transition-colors duration-300`}>
      {/* Navigation */}
      <header className={`sticky top-0 z-30 border-b ${borderColor} ${darkMode ? "bg-[#1f2937]/95" : "bg-white/90"} backdrop-blur-xl`}>
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/vendor" className="flex items-center gap-3 no-underline">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-200">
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

          <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 sm:flex">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-emerald-700">
              Kitchen dashboard
            </span>
          </div>

          <Link
            href="/vendor/settings"
            className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition no-underline ${
              darkMode
                ? "border-slate-600 text-slate-300 hover:border-orange-400 hover:text-orange-400"
                : "border-slate-200 text-slate-600 hover:border-orange-300 hover:text-orange-600"
            }`}
          >
            <Settings size={17} />
            <span className="hidden sm:inline">Settings</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] space-y-8 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        {/* Welcome section */}
        <section className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${
              darkMode
                ? "border-orange-500/20 bg-orange-500/10 text-orange-400"
                : "border-orange-100 bg-orange-50 text-orange-600"
            }`}>
              <Sparkles size={14} />
              YOUR BUSINESS AT A GLANCE
            </div>

            <h2 className={`text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl ${headingColor}`}>
              Kitchen console<span className="text-orange-500">.</span>
            </h2>

            <p className={`mt-3 max-w-xl text-sm leading-6 sm:text-base ${bodyColor}`}>
              Welcome back, Wok Stars Kitchen. Here's what's happening
              with your store today.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/vendor/orders"
            className={`flex items-center justify-center gap-2 rounded-2xl border px-5 py-3.5 text-sm font-bold shadow-sm transition no-underline ${
              darkMode
                ? "border-slate-600 bg-[#1f2937] text-slate-200 hover:border-orange-400 hover:text-orange-400"
                : "border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-orange-600"
            }`}
          >
            <ClipboardList size={17} />
            Orders
          </Link>

          <Link
            href="/vendor/settings"
            className={`flex items-center justify-center gap-2 rounded-2xl border px-5 py-3.5 text-sm font-bold shadow-sm transition no-underline ${
              darkMode
                ? "border-slate-600 bg-[#1f2937] text-slate-200 hover:border-orange-400 hover:text-orange-400"
                : "border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-orange-600"
            }`}
          >
            <Settings size={17} />
            Store settings
          </Link>

          <Link
            href="/vendor/menu"
            className="flex items-center justify-center gap-2 rounded-2xl bg-orange-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-xl no-underline"
          >
            <Plus size={19} />
            New menu item
          </Link>
        </div>
        </section>

        {/* Welcome banner */}
        <section className="relative overflow-hidden rounded-[28px] bg-[#191919] p-7 text-white shadow-xl sm:p-9">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-orange-500/10 blur-3xl" />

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
                Manage your menu, stay on top of incoming orders and
                deliver a great experience to every customer.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500">
                <ClipboardList size={23} />
              </div>
              <div>
                <p className="text-3xl font-black">{orders.length}</p>
                <p className="text-xs text-slate-400">Orders in queue</p>
              </div>
              <ArrowUpRight className="ml-3 text-orange-400" size={22} />
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className={`text-lg font-extrabold ${headingColor}`}>Business overview</h3>
              <p className={`mt-1 text-xs ${mutedText}`}>
                A quick look at your store performance
              </p>
            </div>
            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${
              darkMode ? "bg-[#283548] text-slate-300" : "bg-white text-slate-500"
            }`}>
              Today
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`group rounded-[24px] border ${borderColor} ${cardBg} p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg`}
              >
                <div className="flex items-start justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.bg} ${stat.color}`}>
                    <stat.icon size={23} />
                  </div>
                  <ArrowUpRight
                    size={18}
                    className="text-slate-400 transition group-hover:text-orange-500"
                  />
                </div>

                <p className={`mt-6 text-xs font-bold uppercase tracking-wider ${mutedText}`}>
                  {stat.label}
                </p>
                <p className={`mt-2 text-3xl font-black tracking-tight ${headingColor}`}>
                  {stat.value}
                </p>
                <p className={`mt-2 text-xs ${mutedText}`}>{stat.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Order status summary */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "New orders",
              value: newOrders,
              icon: CircleDot,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              label: "Preparing",
              value: preparingOrders,
              icon: ChefHat,
              color: "text-amber-600",
              bg: "bg-amber-50",
            },
            {
              label: "Dispatched",
              value: dispatchedOrders,
              icon: Truck,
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
                <p className={`text-2xl font-black ${headingColor}`}>{item.value}</p>
                <p className={`text-xs font-medium ${mutedText}`}>{item.label}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Active order queue */}
        <section className={`overflow-hidden rounded-[28px] border ${borderColor} ${cardBg} shadow-sm`}>
          <div className={`flex flex-col justify-between gap-4 border-b ${dividerColor} px-6 py-6 sm:flex-row sm:items-center sm:px-8`}>
            <div>
              <div className="flex items-center gap-2">
                <h3 className={`text-lg font-extrabold ${headingColor}`}>Active order dispatch</h3>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                  darkMode ? "bg-orange-500/10 text-orange-400" : "bg-orange-50 text-orange-600"
                }`}>
                  {orders.length} ORDERS
                </span>
              </div>
              <p className={`mt-1 text-sm ${mutedText}`}>
                Review and manage your incoming customer orders.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Order queue active
            </div>
          </div>

          <div className="space-y-4 p-5 sm:p-8">
            {orders.length === 0 && (
              <div className="py-14 text-center">
                <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                  darkMode ? "bg-[#283548] text-slate-500" : "bg-slate-50 text-slate-300"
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

            {orders.map((order) => (
              <div
                key={order.id}
                className={`flex flex-col gap-5 rounded-[22px] border ${
                  darkMode
                    ? "border-slate-700 bg-[#283548] hover:border-orange-400 hover:bg-[#303e52]"
                    : "border-slate-100 bg-[#fafaf9] hover:border-orange-200 hover:bg-white"
                } p-5 transition sm:flex-row sm:items-center sm:justify-between`}
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-black shadow-sm ${
                    darkMode ? "bg-[#1f2937] text-orange-400" : "bg-white text-orange-500"
                  }`}>
                    #{order.id}
                  </div>

                  <div className="min-w-0">
                    <h4 className={`break-words font-extrabold ${headingColor}`}>
                      {order.item}
                    </h4>

                    <p className={`mt-1 text-xs ${bodyColor}`}>
                      Customer: {order.customer}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-extrabold ${
                          order.status === "New"
                            ? "bg-blue-50 text-blue-600"
                            : order.status === "Preparing"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className={`text-[10px] ${mutedText}`}>
                        Order #{order.id}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 sm:shrink-0">
                  {order.status === "New" && (
                    <>
                      <button
                        onClick={() => handlePrepare(order.id)}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold transition sm:flex-none ${
                          darkMode
                            ? "border-slate-600 bg-[#1f2937] text-slate-200 hover:border-orange-400 hover:text-orange-400"
                            : "border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-orange-600"
                        }`}
                      >
                        <ChefHat size={15} />
                        Prepare
                      </button>

                      <button
                        onClick={() => handleDecline(order.id)}
                        className="flex flex-1 items-center justify-center rounded-xl bg-rose-50 px-4 py-3 text-xs font-bold text-rose-600 transition hover:bg-rose-100 sm:flex-none"
                      >
                        Decline
                      </button>
                    </>
                  )}

                  {order.status === "Preparing" && (
                    <button
                      onClick={() => handleDispatch(order.id)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 hover:bg-orange-600 sm:w-auto"
                    >
                      <Truck size={16} />
                      Dispatch to rider
                      <ArrowRight size={15} />
                    </button>
                  )}

                  {order.status === "Dispatched" && (
                    <span className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">
                      <CheckCircle2 size={16} />
                      Dispatched
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className={`flex flex-col items-center justify-between gap-3 border-t ${borderColor} py-6 text-xs ${mutedText} sm:flex-row`}>
          <p>ChoppyChop Vendor Studio</p>
          <Link
            href="/vendor/menu"
            className="flex items-center gap-2 font-bold text-orange-600 transition hover:text-orange-700 no-underline"
          >
            Manage your menu
            <ArrowRight size={14} />
          </Link>
        </footer>
      </div>
    </main>
  );
}
