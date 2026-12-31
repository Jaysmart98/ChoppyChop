"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  MapPin,
  Star,
  Wallet,
  Power,
  Calendar,
  HelpCircle,
  Activity,
  History,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Package,
  RefreshCw,
  Phone,
} from "lucide-react";

interface Rider {
  id: string;
  name: string;
  isOnline: boolean;
}

interface DeliveryItem {
  menuItem: string;
  vendorId: string;
  name: string;
  price: number;
  quantity: number;
  img: string;
}

interface AvailableDelivery {
  id: string;
  customer: string;
  phone: string;
  address: string;
  instructions?: string;
  items: DeliveryItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: string;
}

export default function RiderDashboard() {
  const [rider, setRider] = useState<Rider | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [deliveries, setDeliveries] = useState<AvailableDelivery[]>([]);
  const [isLoadingDeliveries, setIsLoadingDeliveries] = useState(false);
  const [acceptingOrderId, setAcceptingOrderId] = useState<string | null>(null);

  const loadAvailability = useCallback(async () => {
    try {
      const response = await fetch("/api/rider/availability", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load rider details.");
      }

      setRider(data.rider);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadDeliveries = useCallback(async () => {
    if (!rider?.isOnline) {
      setDeliveries([]);
      return;
    }

    setIsLoadingDeliveries(true);

    try {
      const response = await fetch("/api/rider/orders", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load available deliveries.");
      }

      setDeliveries(data.orders || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load available deliveries."
      );
    } finally {
      setIsLoadingDeliveries(false);
    }
  }, [rider?.isOnline]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  useEffect(() => {
    if (!isLoading) {
      loadDeliveries();
    }
  }, [isLoading, loadDeliveries]);

  async function toggleAvailability() {
    if (!rider || isUpdating) return;

    const newStatus = !rider.isOnline;

    setIsUpdating(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/rider/availability", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isOnline: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update availability.");
      }

      setRider(data.rider);
      setSuccess(data.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  async function acceptDelivery(orderId: string) {
    if (acceptingOrderId) return;

    setAcceptingOrderId(orderId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/rider/orders/${orderId}/accept`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to accept this delivery.");
      }

      setDeliveries((previous) =>
        previous.filter((delivery) => delivery.id !== orderId)
      );

      setSuccess("Delivery accepted successfully. Opening your active trip...");

      window.location.href = "/rider/active-trip";
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while accepting the delivery."
      );

      await loadDeliveries();
    } finally {
      setAcceptingOrderId(null);
    }
  }

  const isOnline = rider?.isOnline ?? false;

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-10 font-sans">
      {/* Dashboard Header */}
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">
            Welcome back{rider?.name ? `, ${rider.name}` : ", Rider"}
          </h1>

          <p className="text-slate-400 text-sm flex items-center gap-2 mt-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isLoading
                  ? "bg-amber-500"
                  : isOnline
                    ? "bg-emerald-500"
                    : "bg-rose-500"
              }`}
            />

            {isLoading
              ? "Checking your availability..."
              : isOnline
                ? "You are currently online"
                : "You are currently offline"}
          </p>
        </div>

        <button
          onClick={toggleAvailability}
          disabled={isLoading || isUpdating || !rider}
          className={`flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
            isOnline
              ? "bg-rose-600 hover:bg-rose-700"
              : "bg-emerald-600 hover:bg-emerald-700"
          }`}
        >
          {isUpdating ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Power size={18} />
          )}

          {isUpdating
            ? "Updating..."
            : isOnline
              ? "Go Offline"
              : "Go Online"}
        </button>
      </header>

      {/* Feedback Messages */}
      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle2 size={20} />
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard
          title="Total Trips"
          value="124"
          icon={<Activity size={20} className="text-blue-500" />}
        />

        <StatCard
          title="Rating"
          value="4.9"
          icon={<Star size={20} className="text-amber-500" />}
        />

        <StatCard
          title="Earnings"
          value="₦45,200"
          icon={<Wallet size={20} className="text-emerald-500" />}
        />
      </div>

      {/* Available Deliveries */}
      <section className="mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-white flex items-center gap-3">
              <Package className="text-blue-500" />
              Available Deliveries
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Orders ready for pickup from vendors.
            </p>
          </div>

          <button
            onClick={loadDeliveries}
            disabled={!isOnline || isLoadingDeliveries}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isLoadingDeliveries ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {!isOnline ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
            Go online to see available delivery requests.
          </div>
        ) : isLoadingDeliveries ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
            <Loader2 className="animate-spin mx-auto mb-3" />
            Loading available deliveries...
          </div>
        ) : deliveries.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
            No available deliveries right now. Check again shortly.
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {deliveries.map((delivery) => (
              <div
                key={delivery.id}
                className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-lg"
              >
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-500 font-bold">
                      Delivery Request
                    </p>
                    <h3 className="text-xl font-bold text-white mt-1">
                      {delivery.customer}
                    </h3>
                  </div>

                  <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400">
                    Ready
                  </span>
                </div>

                <div className="space-y-3 mb-5 text-sm">
                  <p className="flex items-start gap-3 text-slate-300">
                    <MapPin size={18} className="text-blue-400 shrink-0 mt-0.5" />
                    <span>{delivery.address}</span>
                  </p>

                  <p className="flex items-center gap-3 text-slate-300">
                    <Phone size={18} className="text-blue-400 shrink-0" />
                    {delivery.phone}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-950 p-4 mb-5">
                  <p className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-3">
                    Order Items
                  </p>

                  <div className="space-y-2">
                    {delivery.items.map((item, index) => (
                      <div
                        key={`${item.menuItem}-${index}`}
                        className="flex justify-between gap-3 text-sm"
                      >
                        <span className="text-slate-300">
                          {item.name} × {item.quantity}
                        </span>
                        <span className="text-white font-medium whitespace-nowrap">
                          ₦{(item.price * item.quantity).toLocaleString("en-NG")}
                        </span>
                      </div>
                    ))}
                  </div>

                  {delivery.instructions && (
                    <p className="border-t border-slate-800 mt-4 pt-3 text-sm text-slate-400">
                      <span className="font-semibold text-slate-300">
                        Customer instructions:{" "}
                      </span>
                      {delivery.instructions}
                    </p>
                  )}
                </div>

                <div className="flex justify-between items-center mb-5">
                  <span className="text-slate-400 text-sm">
                    Order total
                  </span>
                  <span className="text-xl font-black text-white">
                    ₦{delivery.total.toLocaleString("en-NG")}
                  </span>
                </div>

                <button
                  onClick={() => acceptDelivery(delivery.id)}
                  disabled={acceptingOrderId !== null}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-4 font-bold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {acceptingOrderId === delivery.id ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Accepting...
                    </>
                  ) : (
                    "Accept Delivery"
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Main Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Trip */}
        <Link href="/rider/active-trip" className="lg:col-span-2 group">
          <div className="h-full bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-lg group-hover:border-blue-500/50 transition-all">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <MapPin className="text-blue-500" />
              Active Trip
            </h2>

            {isLoading ? (
              <div className="bg-slate-950 p-8 rounded-2xl border border-slate-800 text-center text-slate-400">
                <Loader2 className="animate-spin mx-auto mb-3" />
                Loading your availability...
              </div>
            ) : isOnline ? (
              <div className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-2xl">
                <p className="text-blue-300 font-semibold">
                  You are available for delivery requests.
                </p>

                <p className="text-sm text-slate-400 mt-2">
                  Open Active Trip to view your assigned delivery.
                </p>
              </div>
            ) : (
              <div className="bg-slate-950 p-8 rounded-2xl border border-slate-800 text-slate-500 text-center">
                You are offline. Go online to become available for delivery requests.
              </div>
            )}
          </div>
        </Link>

        {/* Quick Actions */}
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-lg">
          <h2 className="text-lg font-bold text-white mb-6">
            Quick Actions
          </h2>

          <div className="space-y-4">
            <Link href="/rider/history" className="block">
              <ActionButton
                label="Trip History"
                icon={<History size={18} />}
              />
            </Link>

            <ActionButton
              label="View Schedule"
              icon={<Calendar size={18} />}
            />

            <ActionButton
              label="Help Center"
              icon={<HelpCircle size={18} />}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
      <div className="flex justify-between items-start mb-4">
        <p className="text-xs font-mono text-slate-500 uppercase">
          {title}
        </p>
        {icon}
      </div>

      <p className="text-3xl font-black text-white">{value}</p>
    </div>
  );
}

function ActionButton({
  label,
  icon,
}: {
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="w-full flex items-center gap-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-4 px-5 rounded-2xl text-sm transition-all cursor-pointer">
      {icon}
      {label}
    </div>
  );
}
