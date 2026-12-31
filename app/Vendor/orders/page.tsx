"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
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
  History,
  Wallet,
} from "lucide-react";

type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "DECLINED";

type OverallStatus =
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

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  img?: string;
}

interface Order {
  orderId: string;
  vendorOrderId: string;
  id: string;
  customer: string;
  item: string;
  items: OrderItem[];
  quantity: number;
  amount: number;
  status: OrderStatus;
  overallOrderStatus: OverallStatus;
  phone: string;
  address: string;
  date: string;
  payment: string;
  note?: string;
  declineReason?: string;
  pickedUpAt: string | null;
}

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  PREPARING: "bg-purple-100 text-purple-700",
  READY: "bg-cyan-100 text-cyan-700",
  DECLINED: "bg-rose-100 text-rose-700",
};

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  READY: "Ready for pickup",
  DECLINED: "Declined",
};

const collectedStatuses: OverallStatus[] = [
  "Picked Up",
  "On the Way",
  "Delivered",
  "Completed",
];

const historyStatuses: OverallStatus[] = [
  ...collectedStatuses,
  "Declined",
];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

function mapStatus(status: string): OrderStatus {
  switch (status) {
    case "Accepted":
      return "ACCEPTED";
    case "Preparing":
      return "PREPARING";
    case "Ready":
      return "READY";
    case "Declined":
      return "DECLINED";
    default:
      return "PENDING";
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function isHistoryOrder(order: Order) {
  return historyStatuses.includes(order.overallOrderStatus);
}

function getOverallLabel(status: OverallStatus) {
  switch (status) {
    case "Rider Assigned":
      return "Rider assigned";
    case "Picked Up":
      return "Picked up";
    case "On the Way":
      return "On the way";
    default:
      return status;
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [activeTab, setActiveTab] = useState<"ACTIVE" | "HISTORY">("ACTIVE");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [declineOrder, setDeclineOrder] = useState<Order | null>(null);
  const [declineReason, setDeclineReason] = useState("");

  const showMessage = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };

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

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch("/api/vendor/orders", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders.");
      }

      const formattedOrders: Order[] = (data.orders || []).map(
        (order: {
          orderId: string;
          vendorOrderId: string;
          customer: string;
          phone: string;
          address: string;
          instructions?: string;
          paymentStatus: string;
          paymentMethod: string;
          items: OrderItem[];
          subtotal: number;
          status: string;
          overallOrderStatus: OverallStatus;
          declineReason?: string;
          pickedUpAt?: string | null;
          createdAt: string;
        }) => {
          const items = order.items || [];

          return {
            orderId: order.orderId,
            vendorOrderId: order.vendorOrderId,
            id: `ORD-${order.orderId.slice(-6).toUpperCase()}`,
            customer: order.customer,
            item: items.map((item) => item.name).join(", "),
            items,
            quantity: items.reduce(
              (total, item) => total + item.quantity,
              0
            ),
            amount: Number(order.subtotal),
            status: mapStatus(order.status),
            overallOrderStatus: order.overallOrderStatus,
            phone: order.phone,
            address: order.address,
            date: formatDate(order.createdAt),
            payment:
              order.paymentStatus === "paid"
                ? `Paid (${order.paymentMethod})`
                : order.paymentStatus,
            note: order.instructions || "",
            declineReason: order.declineReason || "",
            pickedUpAt: order.pickedUpAt || null,
          };
        }
      );

      setOrders(formattedOrders);
    } catch (error) {
      console.error("Fetching vendor orders failed:", error);
      showMessage(
        error instanceof Error ? error.message : "Could not load orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateOrderStatus = async (
    order: Order,
    status: "Accepted" | "Preparing" | "Ready" | "Declined",
    reason?: string
  ) => {
    try {
      setUpdatingId(order.vendorOrderId);

      const response = await fetch(
        `/api/vendor/orders/${order.orderId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            vendorOrderId: order.vendorOrderId,
            status,
            declineReason: reason,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update order.");
      }

      showMessage(data.message || "Order updated successfully.");

      await fetchOrders();

      if (selectedOrder?.vendorOrderId === order.vendorOrderId) {
        setSelectedOrder(null);
      }
    } catch (error) {
      console.error("Order update failed:", error);
      showMessage(
        error instanceof Error ? error.message : "Order update failed."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const acceptOrder = (order: Order) =>
    updateOrderStatus(order, "Accepted");

  const startPreparing = (order: Order) =>
    updateOrderStatus(order, "Preparing");

  const markReady = (order: Order) =>
    updateOrderStatus(order, "Ready");

  const openDeclineModal = (order: Order) => {
    setDeclineOrder(order);
    setDeclineReason("");
    setShowDeclineModal(true);
  };

  const confirmDecline = async () => {
    if (!declineOrder || !declineReason.trim()) {
      showMessage("Please provide a reason for declining.");
      return;
    }

    await updateOrderStatus(
      declineOrder,
      "Declined",
      declineReason.trim()
    );

    setShowDeclineModal(false);
    setDeclineOrder(null);
    setDeclineReason("");
  };

  // Separate active orders from order history.
  const activeOrders = useMemo(
    () => orders.filter((order) => !isHistoryOrder(order)),
    [orders]
  );

  const historyOrders = useMemo(
    () => orders.filter(isHistoryOrder),
    [orders]
  );

  const displayedOrders =
    activeTab === "ACTIVE" ? activeOrders : historyOrders;

  const filteredOrders = useMemo(() => {
    return displayedOrders.filter((order) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        order.id.toLowerCase().includes(searchText) ||
        order.customer.toLowerCase().includes(searchText) ||
        order.item.toLowerCase().includes(searchText);

      const matchesFilter =
        activeFilter === "ALL" ||
        order.status === activeFilter ||
        order.overallOrderStatus === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [displayedOrders, search, activeFilter]);

  // Dashboard figures are derived from database orders.
  const pending = activeOrders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const accepted = activeOrders.filter(
    (order) => order.status === "ACCEPTED"
  ).length;

  const preparing = activeOrders.filter(
    (order) => order.status === "PREPARING"
  ).length;

  const readyOrders = activeOrders.filter(
    (order) =>
      order.status === "READY" &&
      order.overallOrderStatus === "Ready"
  );

  const riderAssigned = activeOrders.filter(
    (order) => order.overallOrderStatus === "Rider Assigned"
  ).length;

  const declined = historyOrders.filter(
    (order) => order.status === "DECLINED"
  ).length;

  const readyValue = readyOrders.reduce(
    (total, order) => total + order.amount,
    0
  );

  // Earnings are counted once from collected orders.
  const accruedEarnings = orders
    .filter((order) =>
      collectedStatuses.includes(order.overallOrderStatus)
    )
    .reduce((total, order) => total + order.amount, 0);

  const completedCount = orders.filter(
    (order) =>
      order.overallOrderStatus === "Delivered" ||
      order.overallOrderStatus === "Completed"
  ).length;

  // Theme styles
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
      label: "Active orders",
      value: activeOrders.length,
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
      value: readyOrders.length,
      icon: Truck,
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
    },
    {
      label: "Rider assigned",
      value: riderAssigned,
      icon: Truck,
      color: "text-indigo-500",
      bg: "bg-indigo-500/10",
    },
    {
      label: "Accrued earnings",
      value: formatCurrency(accruedEarnings),
      icon: Wallet,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
  ];

  return (
    <main
      className={`min-h-screen ${pageBg} ${heading} transition-colors duration-300`}
    >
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
        <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-orange-500/10 px-3 py-1.5 text-xs font-bold text-orange-500">
              <ClipboardList size={14} />
              YOUR ORDER CONTROL CENTRE
            </div>

            <h2 className={`text-3xl font-black tracking-tight sm:text-4xl ${heading}`}>
              Order management<span className="text-orange-500">.</span>
            </h2>

            <p className={`mt-2 text-sm ${body}`}>
              Manage incoming orders, track rider collection and review your earnings.
            </p>
          </div>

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
              onClick={fetchOrders}
              disabled={loading}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${borderColor} ${cardBg} ${body} hover:border-orange-400 hover:text-orange-500 disabled:opacity-50`}
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh orders
            </button>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className={`rounded-2xl border ${borderColor} ${cardBg} p-5 shadow-sm`}
            >
              <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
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

        <section className={`grid gap-4 md:grid-cols-3`}>
          <div className={`rounded-2xl border ${borderColor} ${cardBg} p-5`}>
            <p className={`text-xs font-semibold ${muted}`}>
              Ready for rider collection
            </p>
            <p className={`mt-2 text-2xl font-black ${heading}`}>
              {formatCurrency(readyValue)}
            </p>
            <p className={`mt-1 text-xs ${muted}`}>
              {readyOrders.length} order(s) waiting for a rider
            </p>
          </div>

          <div className={`rounded-2xl border ${borderColor} ${cardBg} p-5`}>
            <p className={`text-xs font-semibold ${muted}`}>
              Completed deliveries
            </p>
            <p className={`mt-2 text-2xl font-black ${heading}`}>
              {completedCount}
            </p>
            <p className={`mt-1 text-xs ${muted}`}>
              Delivered or completed orders
            </p>
          </div>

          <div className={`rounded-2xl border ${borderColor} ${cardBg} p-5`}>
            <p className={`text-xs font-semibold ${muted}`}>
              Order history
            </p>
            <p className={`mt-2 text-2xl font-black ${heading}`}>
              {historyOrders.length}
            </p>
            <p className={`mt-1 text-xs ${muted}`}>
              Includes collected and declined orders
            </p>
          </div>
        </section>

        <section className={`rounded-2xl border ${borderColor} ${cardBg} p-5 shadow-sm`}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                className={`absolute left-4 top-1/2 -translate-y-1/2 ${muted}`}
                size={18}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order ID, customer or item..."
                className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none transition focus:border-orange-500 ${inputBg}`}
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={17} className={muted} />
              <select
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value)}
                className={`w-full rounded-xl border px-4 py-3 text-sm font-semibold outline-none focus:border-orange-500 sm:w-auto ${inputBg}`}
              >
                <option value="ALL">All orders</option>
                <option value="PENDING">Pending</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="PREPARING">Preparing</option>
                <option value="READY">Ready for pickup</option>
                <option value="Rider Assigned">Rider assigned</option>
                <option value="Picked Up">Picked up</option>
                <option value="On the Way">On the way</option>
                <option value="Delivered">Delivered</option>
                <option value="Completed">Completed</option>
                <option value="DECLINED">Declined</option>
              </select>
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setActiveTab("ACTIVE");
                setActiveFilter("ALL");
              }}
              className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
                activeTab === "ACTIVE"
                  ? "bg-orange-500 text-white"
                  : `${cardBg} ${body} border ${borderColor}`
              }`}
            >
              <Package size={17} />
              Active orders ({activeOrders.length})
            </button>

            <button
              onClick={() => {
                setActiveTab("HISTORY");
                setActiveFilter("ALL");
              }}
              className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
                activeTab === "HISTORY"
                  ? "bg-orange-500 text-white"
                  : `${cardBg} ${body} border ${borderColor}`
              }`}
            >
              <History size={17} />
              Order history ({historyOrders.length})
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className={`text-lg font-extrabold ${heading}`}>
                {activeTab === "ACTIVE" ? "Active order queue" : "Order history"}
              </h3>
              <p className={`mt-1 text-xs ${muted}`}>
                Showing {filteredOrders.length} of {displayedOrders.length} orders
              </p>
            </div>

            {activeTab === "ACTIVE" && (
              <span className="rounded-full bg-orange-500/10 px-3 py-1.5 text-xs font-bold text-orange-500">
                {pending} awaiting action
              </span>
            )}
          </div>

          {loading ? (
            <div className={`rounded-2xl border ${borderColor} ${cardBg} py-16 text-center`}>
              <RefreshCw size={30} className="mx-auto animate-spin text-orange-500" />
              <p className={`mt-4 text-sm ${body}`}>Loading your orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className={`rounded-2xl border ${borderColor} ${cardBg} py-16 text-center`}>
              {activeTab === "ACTIVE" ? (
                <Package size={38} className={`mx-auto ${muted}`} />
              ) : (
                <History size={38} className={`mx-auto ${muted}`} />
              )}

              <h4 className={`mt-4 font-bold ${heading}`}>
                {activeTab === "ACTIVE"
                  ? "No active orders"
                  : "No order history yet"}
              </h4>

              <p className={`mt-2 text-sm ${muted}`}>
                {search
                  ? "Try changing your search or filter."
                  : activeTab === "ACTIVE"
                    ? "New paid customer orders will appear here."
                    : "Orders collected by riders and declined orders will appear here."}
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={order.vendorOrderId}
                className={`rounded-2xl border ${borderColor} ${cardBg} p-5 shadow-sm transition hover:border-orange-400 sm:p-6`}
              >
                <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      darkMode ? "bg-[#283548]" : "bg-orange-50"
                    } text-orange-500`}>
                      <Package size={22} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className={`font-black ${heading}`}>
                          {order.id}
                        </h4>

                        <span className={`rounded-full px-3 py-1 text-[10px] font-extrabold ${statusStyles[order.status]}`}>
                          {statusLabels[order.status]}
                        </span>

                        {order.overallOrderStatus === "Rider Assigned" && (
                          <span className="rounded-full bg-indigo-100 px-3 py-1 text-[10px] font-bold text-indigo-700">
                            Rider assigned
                          </span>
                        )}

                        {collectedStatuses.includes(order.overallOrderStatus) && (
                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold text-emerald-700">
                            {getOverallLabel(order.overallOrderStatus)}
                          </span>
                        )}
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

                      {order.pickedUpAt && (
                        <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-500">
                          <Truck size={13} />
                          Collected: {formatDate(order.pickedUpAt)}
                        </p>
                      )}

                      {order.overallOrderStatus === "Rider Assigned" && (
                        <p className="mt-2 text-xs font-semibold text-indigo-500">
                          A rider has accepted this order and is yet to collect it.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 xl:justify-end">
                    <div className="xl:mr-4">
                      <p className={`text-xs ${muted}`}>Your subtotal</p>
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

                    {activeTab === "ACTIVE" && order.status === "PENDING" && (
                      <>
                        <button
                          disabled={updatingId === order.vendorOrderId}
                          onClick={() => acceptOrder(order)}
                          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Accept
                        </button>

                        <button
                          disabled={updatingId === order.vendorOrderId}
                          onClick={() => openDeclineModal(order)}
                          className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {activeTab === "ACTIVE" && order.status === "ACCEPTED" && (
                      <button
                        disabled={updatingId === order.vendorOrderId}
                        onClick={() => startPreparing(order)}
                        className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-purple-700 disabled:opacity-50"
                      >
                        <ChefHat size={15} />
                        Start preparing
                      </button>
                    )}

                    {activeTab === "ACTIVE" && order.status === "PREPARING" && (
                      <button
                        disabled={updatingId === order.vendorOrderId}
                        onClick={() => markReady(order)}
                        className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-cyan-700 disabled:opacity-50"
                      >
                        <CheckCircle2 size={15} />
                        Mark as ready
                      </button>
                    )}

                    {activeTab === "ACTIVE" && order.overallOrderStatus === "Ready" && (
                      <span className="flex items-center gap-2 text-xs font-bold text-cyan-500">
                        <Truck size={16} />
                        Awaiting rider collection
                      </span>
                    )}

                    {activeTab === "ACTIVE" && order.overallOrderStatus === "Rider Assigned" && (
                      <span className="flex items-center gap-2 text-xs font-bold text-indigo-500">
                        <Truck size={16} />
                        Rider assigned
                      </span>
                    )}

                    {activeTab === "HISTORY" && order.status === "DECLINED" && (
                      <span className="flex items-center gap-2 text-xs font-bold text-rose-500">
                        <XCircle size={16} />
                        Declined
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </section>

        <section className={`rounded-2xl border ${borderColor} ${cardBg} p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className={`text-sm font-bold ${heading}`}>
                Your order summary
              </p>
              <p className={`mt-1 text-xs ${muted}`}>
                {accepted} accepted · {preparing} preparing · {readyOrders.length} ready · {riderAssigned} rider assigned · {declined} declined
              </p>
            </div>

            <div className="text-right">
              <p className={`text-xs ${muted}`}>Accrued earnings</p>
              <p className="text-lg font-extrabold text-emerald-500">
                {formatCurrency(accruedEarnings)}
              </p>
            </div>
          </div>

          <p className={`mt-3 text-xs ${muted}`}>
            Earnings include vendor subtotals for orders collected by riders. This figure does not represent confirmed payouts.
          </p>
        </section>
      </div>

      {/* Order details modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className={`max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border ${borderColor} ${cardBg} p-6 shadow-2xl`}>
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
                <p className={`text-xs ${muted}`}>Order progress</p>
                <p className={`mt-1 font-bold ${heading}`}>
                  {getOverallLabel(selectedOrder.overallOrderStatus)}
                </p>
              </div>

              {selectedOrder.pickedUpAt && (
                <div>
                  <p className={`text-xs ${muted}`}>Rider collection time</p>
                  <p className="mt-1 font-bold text-emerald-500">
                    {formatDate(selectedOrder.pickedUpAt)}
                  </p>
                </div>
              )}

              <div>
                <p className={`text-xs ${muted}`}>Your food items</p>
                <div className="mt-2 space-y-3">
                  {selectedOrder.items.map((item, index) => (
                    <div
                      key={`${item.name}-${index}`}
                      className="flex justify-between gap-3"
                    >
                      <div>
                        <p className={`font-semibold ${heading}`}>
                          {item.name}
                        </p>
                        <p className={`text-xs ${muted}`}>
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className={`font-bold ${heading}`}>
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className={`text-xs ${muted}`}>Your subtotal</p>
                <p className={`mt-1 font-bold ${heading}`}>
                  {formatCurrency(selectedOrder.amount)}
                </p>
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
                  <p className={`text-xs ${muted}`}>Customer instructions</p>
                  <p className={`mt-1 ${body}`}>
                    {selectedOrder.note}
                  </p>
                </div>
              )}

              {selectedOrder.declineReason && (
                <div>
                  <p className={`text-xs ${muted}`}>Decline reason</p>
                  <p className="mt-1 text-sm text-rose-500">
                    {selectedOrder.declineReason}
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
          <div className={`w-full max-w-md rounded-3xl border ${borderColor} ${cardBg} p-6 shadow-2xl`}>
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
              Please provide a reason for declining this part of the order.
            </p>

            <textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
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
                disabled={
                  !declineReason.trim() ||
                  updatingId === declineOrder?.vendorOrderId
                }
                onClick={confirmDecline}
                className="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Confirm decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[60] flex max-w-[90vw] items-center gap-3 rounded-xl bg-slate-900 px-5 py-4 text-sm font-semibold text-white shadow-2xl">
          <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
          {toast}
        </div>
      )}
    </main>
  );
}
