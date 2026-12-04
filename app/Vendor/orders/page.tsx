"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  ChefHat,
  Truck,
  ClipboardList,
  Eye,
  X,
  Filter,
  RefreshCw,
  Utensils,
  CalendarDays,
  Phone,
  MapPin,
  User,
  ArrowRight,
} from "lucide-react";

type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "DECLINED";

interface Order {
  id: string;
  customer: string;
  item: string;
  quantity: number;
  amount: number;
  status: OrderStatus;
  phone: string;
  address: string;
  date: string;
  payment: string;
  rider?: string;
  note?: string;
}

const initialOrders: Order[] = [
  {
    id: "ORD-101",
    customer: "John Doe",
    item: "Jollof Rice + Chicken",
    quantity: 2,
    amount: 8500,
    status: "PENDING",
    phone: "+234 801 234 5678",
    address: "Bodija, Ibadan",
    date: "Today, 10:30 AM",
    payment: "Paid",
    note: "Extra pepper, please.",
  },
  {
    id: "ORD-102",
    customer: "Sarah Johnson",
    item: "Chicken Fried Rice",
    quantity: 1,
    amount: 4500,
    status: "ACCEPTED",
    phone: "+234 802 345 6789",
    address: "Ring Road, Ibadan",
    date: "Today, 10:45 AM",
    payment: "Paid",
  },
  {
    id: "ORD-103",
    customer: "Michael James",
    item: "Spicy Dan-Dan Noodles",
    quantity: 1,
    amount: 6000,
    status: "PREPARING",
    phone: "+234 803 456 7890",
    address: "Jericho, Ibadan",
    date: "Today, 11:00 AM",
    payment: "Paid",
  },
  {
    id: "ORD-104",
    customer: "Grace Williams",
    item: "Grilled Chicken Combo",
    quantity: 2,
    amount: 12000,
    status: "READY",
    phone: "+234 804 567 8901",
    address: "Oluyole, Ibadan",
    date: "Today, 11:15 AM",
    payment: "Paid",
  },
  {
    id: "ORD-105",
    customer: "David Brown",
    item: "Beef Burger + Fries",
    quantity: 1,
    amount: 5500,
    status: "COMPLETED",
    phone: "+234 805 678 9012",
    address: "Akobo, Ibadan",
    date: "Today, 9:30 AM",
    payment: "Paid",
    rider: "Tunde",
  },
];

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  PREPARING: "bg-purple-100 text-purple-700",
  READY: "bg-cyan-100 text-cyan-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  DECLINED: "bg-rose-100 text-rose-700",
};

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  READY: "Ready for pickup",
  COMPLETED: "Completed",
  DECLINED: "Declined",
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [darkMode, setDarkMode] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState("");
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [declineOrderId, setDeclineOrderId] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState("");
  const [showRiderModal, setShowRiderModal] = useState(false);
  const [riderOrderId, setRiderOrderId] = useState<string | null>(null);
  const [selectedRider, setSelectedRider] = useState("");

  const riders = ["Tunde", "Samuel", "David", "Emmanuel"];

  // Load saved dark-mode preference from Vendor Settings.
  useEffect(() => {
    const loadPreferences = () => {
      try {
        const saved = localStorage.getItem(
          "choppychop-vendor-preferences"
        );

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

  // Show temporary feedback.
  const showMessage = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };

  const updateStatus = (id: string, status: OrderStatus) => {
    setOrders(prev =>
      prev.map(order =>
        order.id === id ? { ...order, status } : order
      )
    );

    showMessage(`Order ${id} updated to ${statusLabels[status]}.`);
  };

  const acceptOrder = (id: string) => {
    updateStatus(id, "ACCEPTED");
  };

  const startPreparing = (id: string) => {
    updateStatus(id, "PREPARING");
  };

  const markReady = (id: string) => {
    updateStatus(id, "READY");
  };

  const completeOrder = (id: string) => {
    updateStatus(id, "COMPLETED");
  };

  const openDeclineModal = (id: string) => {
    setDeclineOrderId(id);
    setDeclineReason("");
    setShowDeclineModal(true);
  };

  const confirmDecline = () => {
    if (!declineOrderId || !declineReason.trim()) {
      showMessage("Please provide a reason for declining.");
      return;
    }

    updateStatus(declineOrderId, "DECLINED");
    setShowDeclineModal(false);
    setDeclineOrderId(null);
    setDeclineReason("");
  };

  const openRiderModal = (id: string) => {
    setRiderOrderId(id);
    setSelectedRider("");
    setShowRiderModal(true);
  };

  const assignRider = () => {
    if (!riderOrderId || !selectedRider) {
      showMessage("Please select a rider.");
      return;
    }

    setOrders(prev =>
      prev.map(order =>
        order.id === riderOrderId
          ? { ...order, rider: selectedRider }
          : order
      )
    );

    setShowRiderModal(false);
    setRiderOrderId(null);
    showMessage(`${selectedRider} assigned successfully.`);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.toLowerCase().includes(search.toLowerCase()) ||
        order.item.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "ALL" || order.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, activeFilter]);

  const pending = orders.filter(o => o.status === "PENDING").length;
  const accepted = orders.filter(o => o.status === "ACCEPTED").length;
  const preparing = orders.filter(o => o.status === "PREPARING").length;
  const ready = orders.filter(o => o.status === "READY").length;
  const completed = orders.filter(o => o.status === "COMPLETED").length;
  const declined = orders.filter(o => o.status === "DECLINED").length;

  const revenue = orders
    .filter(o => o.status === "COMPLETED")
    .reduce((total, order) => total + order.amount, 0);

  // Theme styles.
  const pageBg = darkMode ? "bg-[#111827]" : "bg-[#f7f7f5]";
  const cardBg = darkMode ? "bg-[#1f2937]" : "bg-white";
  const borderColor = darkMode ? "border-slate-700" : "border-slate-200";
  const heading = darkMode ? "text-white" : "text-slate-900";
  const body = darkMode ? "text-slate-300" : "text-slate-600";
  const muted = darkMode ? "text-slate-400" : "text-slate-400";

  const inputBg = darkMode
    ? "bg-[#283548] border-slate-600 text-white placeholder:text-slate-500"
    : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400";

  const statCards = [
    {
      label: "Total orders",
      value: orders.length,
      icon: Package,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Pending",
      value: pending,
      icon: Clock,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      label: "Preparing",
      value: preparing,
      icon: ChefHat,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      label: "Ready for pickup",
      value: ready,
      icon: Truck,
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
    },
    {
      label: "Completed",
      value: completed,
      icon: CheckCircle2,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Revenue",
      value: formatCurrency(revenue),
      icon: ClipboardList,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
  ];

  return (
    <main
      className={`min-h-screen ${pageBg} ${heading} transition-colors duration-300`}
    >
      {/* Header */}
      <header
        className={`sticky top-0 z-30 border-b ${borderColor} ${
          darkMode ? "bg-[#1f2937]/95" : "bg-white/95"
        } backdrop-blur-xl`}
      >
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500">
              ChoppyChop Vendor Studio
            </p>
            <h1 className={`mt-1 text-xl font-black sm:text-2xl ${heading}`}>
              Order Management
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className={`hidden text-xs font-semibold sm:block ${muted}`}>
              Kitchen operations
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white">
              <Utensils size={19} />
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] space-y-8 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        {/* Page introduction */}
        <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-orange-500/10 px-3 py-1.5 text-xs font-bold text-orange-500">
              <ClipboardList size={14} />
              YOUR ORDER CONTROL CENTRE
            </div>

            <h2 className={`text-3xl font-black tracking-tight sm:text-4xl ${heading}`}>
              Incoming orders<span className="text-orange-500">.</span>
            </h2>

            <p className={`mt-2 text-sm ${body}`}>
              Track customer orders and manage every stage of fulfilment.
            </p>
          </div>

          {/* Dashboard navigation and refresh buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/vendor"
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition no-underline ${
                darkMode
                  ? "border-slate-600 bg-[#1f2937] text-slate-200 hover:border-orange-400 hover:text-orange-400"
                  : "border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-orange-600"
              }`}
            >
              <ArrowRight size={16} className="rotate-180" />
              Back to Dashboard
            </Link>

            <button
              onClick={() => {
                setSearch("");
                setActiveFilter("ALL");
                showMessage("Order list refreshed.");
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${borderColor} ${cardBg} ${body} hover:border-orange-400 hover:text-orange-500`}
            >
              <RefreshCw size={16} />
              Refresh view
            </button>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {statCards.map(stat => (
            <div
              key={stat.label}
              className={`rounded-2xl border ${borderColor} ${cardBg} p-5 shadow-sm`}
            >
              <div
                className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
              >
                <stat.icon size={20} />
              </div>

              <p className={`text-xs font-semibold ${muted}`}>
                {stat.label}
              </p>

              <p className={`mt-2 break-words text-xl font-black ${heading}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Order filters */}
        <section
          className={`rounded-2xl border ${borderColor} ${cardBg} p-5 shadow-sm`}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                className={`absolute left-4 top-1/2 -translate-y-1/2 ${muted}`}
                size={18}
              />

              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search order ID, customer or item..."
                className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none transition focus:border-orange-500 ${inputBg}`}
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={17} className={muted} />

              <select
                value={activeFilter}
                onChange={e => setActiveFilter(e.target.value)}
                className={`w-full rounded-xl border px-4 py-3 text-sm font-semibold outline-none focus:border-orange-500 sm:w-auto ${inputBg}`}
              >
                <option value="ALL">All orders</option>
                <option value="PENDING">Pending</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="PREPARING">Preparing</option>
                <option value="READY">Ready for pickup</option>
                <option value="COMPLETED">Completed</option>
                <option value="DECLINED">Declined</option>
              </select>
            </div>
          </div>
        </section>

        {/* Orders list */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`text-lg font-extrabold ${heading}`}>
                Order queue
              </h3>

              <p className={`mt-1 text-xs ${muted}`}>
                Showing {filteredOrders.length} of {orders.length} orders
              </p>
            </div>

            <span className="rounded-full bg-orange-500/10 px-3 py-1.5 text-xs font-bold text-orange-500">
              {pending} awaiting action
            </span>
          </div>

          {filteredOrders.length === 0 ? (
            <div
              className={`rounded-2xl border ${borderColor} ${cardBg} py-16 text-center`}
            >
              <Package size={38} className={`mx-auto ${muted}`} />

              <h4 className={`mt-4 font-bold ${heading}`}>
                No orders found
              </h4>

              <p className={`mt-2 text-sm ${muted}`}>
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            filteredOrders.map(order => (
              <div
                key={order.id}
                className={`rounded-2xl border ${borderColor} ${cardBg} p-5 shadow-sm transition hover:border-orange-400 sm:p-6`}
              >
                <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                  <div className="flex min-w-0 items-start gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                        darkMode ? "bg-[#283548]" : "bg-orange-50"
                      } text-orange-500`}
                    >
                      <Package size={22} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className={`font-black ${heading}`}>
                          {order.id}
                        </h4>

                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-extrabold ${statusStyles[order.status]}`}
                        >
                          {statusLabels[order.status]}
                        </span>
                      </div>

                      <p className={`mt-2 break-words font-semibold ${body}`}>
                        {order.item} × {order.quantity}
                      </p>

                      <div className={`mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs ${muted}`}>
                        <span className="flex items-center gap-1">
                          <User size={13} /> {order.customer}
                        </span>

                        <span className="flex items-center gap-1">
                          <CalendarDays size={13} /> {order.date}
                        </span>

                        <span className="flex items-center gap-1">
                          <MapPin size={13} /> {order.address}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 xl:justify-end">
                    <div className="xl:mr-4">
                      <p className={`text-xs ${muted}`}>Order total</p>

                      <p className={`mt-1 text-xl font-black ${heading}`}>
                        {formatCurrency(order.amount)}
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedOrder(order)}
                      className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${borderColor} ${body} hover:border-orange-400 hover:text-orange-500`}
                    >
                      <Eye size={15} />
                      Details
                    </button>

                    {order.status === "PENDING" && (
                      <>
                        <button
                          onClick={() => acceptOrder(order.id)}
                          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                        >
                          Accept
                        </button>

                        <button
                          onClick={() => openDeclineModal(order.id)}
                          className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {order.status === "ACCEPTED" && (
                      <button
                        onClick={() => startPreparing(order.id)}
                        className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-purple-700"
                      >
                        <ChefHat size={15} />
                        Start preparing
                      </button>
                    )}

                    {order.status === "PREPARING" && (
                      <button
                        onClick={() => markReady(order.id)}
                        className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-cyan-700"
                      >
                        <CheckCircle2 size={15} />
                        Mark as ready
                      </button>
                    )}

                    {order.status === "READY" && (
                      <button
                        onClick={() => openRiderModal(order.id)}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-orange-600"
                      >
                        <Truck size={15} />
                        Assign rider
                      </button>
                    )}

                    {order.status === "COMPLETED" && (
                      <span className="flex items-center gap-2 text-xs font-bold text-emerald-500">
                        <CheckCircle2 size={16} />
                        Completed
                      </span>
                    )}

                    {order.status === "DECLINED" && (
                      <span className="flex items-center gap-2 text-xs font-bold text-rose-500">
                        <XCircle size={16} />
                        Declined
                      </span>
                    )}
                  </div>
                </div>

                {order.rider && (
                  <div
                    className={`mt-5 flex items-center gap-2 border-t ${borderColor} pt-4 text-xs ${body}`}
                  >
                    <Truck size={15} className="text-orange-500" />
                    Assigned rider: <strong>{order.rider}</strong>

                    <button
                      onClick={() => completeOrder(order.id)}
                      className="ml-auto font-bold text-emerald-500 hover:text-emerald-400"
                    >
                      Mark completed
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </section>

        {/* Footer summary */}
        <section
          className={`rounded-2xl border ${borderColor} ${cardBg} p-5`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className={`text-sm font-bold ${heading}`}>
                Today's order summary
              </p>

              <p className={`mt-1 text-xs ${muted}`}>
                {accepted} accepted · {preparing} preparing · {ready} ready · {declined} declined
              </p>
            </div>

            <p className="text-sm font-extrabold text-emerald-500">
              {formatCurrency(revenue)} completed revenue
            </p>
          </div>
        </section>
      </div>

      {/* Order details modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div
            className={`w-full max-w-lg rounded-3xl border ${borderColor} ${cardBg} p-6 shadow-2xl`}
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className={`text-xl font-black ${heading}`}>
                Order details
              </h3>

              <button
                onClick={() => setSelectedOrder(null)}
                className={`rounded-lg p-2 ${body} hover:bg-slate-500/10`}
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className={`text-xs ${muted}`}>Order reference</p>
                <p className={`mt-1 font-bold ${heading}`}>
                  {selectedOrder.id}
                </p>
              </div>

              <div>
                <p className={`text-xs ${muted}`}>Food item</p>
                <p className={`mt-1 font-bold ${heading}`}>
                  {selectedOrder.item}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className={`text-xs ${muted}`}>Quantity</p>
                  <p className={`mt-1 font-bold ${heading}`}>
                    {selectedOrder.quantity}
                  </p>
                </div>

                <div>
                  <p className={`text-xs ${muted}`}>Total</p>
                  <p className={`mt-1 font-bold ${heading}`}>
                    {formatCurrency(selectedOrder.amount)}
                  </p>
                </div>
              </div>

              <div>
                <p className={`text-xs ${muted}`}>Customer</p>
                <p className={`mt-1 font-bold ${heading}`}>
                  {selectedOrder.customer}
                </p>
              </div>

              <div>
                <p className={`text-xs ${muted}`}>Phone number</p>
                <p className={`mt-1 flex items-center gap-2 font-bold ${heading}`}>
                  <Phone size={15} className="text-orange-500" />
                  {selectedOrder.phone}
                </p>
              </div>

              <div>
                <p className={`text-xs ${muted}`}>Delivery address</p>
                <p className={`mt-1 font-bold ${heading}`}>
                  {selectedOrder.address}
                </p>
              </div>

              <div>
                <p className={`text-xs ${muted}`}>Payment</p>
                <p className="mt-1 font-bold text-emerald-500">
                  {selectedOrder.payment}
                </p>
              </div>

              {selectedOrder.note && (
                <div>
                  <p className={`text-xs ${muted}`}>Customer note</p>
                  <p className={`mt-1 ${body}`}>
                    {selectedOrder.note}
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="mt-7 w-full rounded-xl bg-orange-500 py-3 font-bold text-white transition hover:bg-orange-600"
            >
              Close details
            </button>
          </div>
        </div>
      )}

      {/* Decline modal */}
      {showDeclineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div
            className={`w-full max-w-md rounded-3xl border ${borderColor} ${cardBg} p-6 shadow-2xl`}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className={`text-lg font-black ${heading}`}>
                Decline order
              </h3>

              <button
                onClick={() => setShowDeclineModal(false)}
                className={muted}
              >
                <X size={20} />
              </button>
            </div>

            <p className={`mb-4 text-sm ${body}`}>
              Please provide a reason for declining this order.
            </p>

            <textarea
              value={declineReason}
              onChange={e => setDeclineReason(e.target.value)}
              placeholder="Enter reason..."
              rows={3}
              className={`w-full resize-none rounded-xl border p-4 text-sm outline-none focus:border-orange-500 ${inputBg}`}
            />

            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setShowDeclineModal(false)}
                className={`flex-1 rounded-xl border py-3 text-sm font-bold ${borderColor} ${body}`}
              >
                Cancel
              </button>

              <button
                onClick={confirmDecline}
                className="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700"
              >
                Confirm decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rider assignment modal */}
      {showRiderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div
            className={`w-full max-w-md rounded-3xl border ${borderColor} ${cardBg} p-6 shadow-2xl`}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className={`text-lg font-black ${heading}`}>
                Assign a rider
              </h3>

              <button
                onClick={() => setShowRiderModal(false)}
                className={muted}
              >
                <X size={20} />
              </button>
            </div>

            <p className={`mb-4 text-sm ${body}`}>
              Select a rider to collect this order.
            </p>

            <div className="space-y-2">
              {riders.map(rider => (
                <button
                  key={rider}
                  onClick={() => setSelectedRider(rider)}
                  className={`flex w-full items-center justify-between rounded-xl border p-4 text-sm font-bold transition ${
                    selectedRider === rider
                      ? "border-orange-500 bg-orange-500/10 text-orange-500"
                      : `${borderColor} ${body}`
                  }`}
                >
                  {rider}
                  {selectedRider === rider && <CheckCircle2 size={18} />}
                </button>
              ))}
            </div>

            <button
              onClick={assignRider}
              className="mt-5 w-full rounded-xl bg-orange-500 py-3 font-bold text-white transition hover:bg-orange-600"
            >
              Confirm assignment
            </button>
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[60] flex items-center gap-3 rounded-xl bg-slate-900 px-5 py-4 text-sm font-semibold text-white shadow-2xl">
          <CheckCircle2 size={18} className="text-emerald-400" />
          {toast}
        </div>
      )}
    </main>
  );
}
