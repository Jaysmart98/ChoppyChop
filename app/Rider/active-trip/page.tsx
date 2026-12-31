"use client";

import React, { useEffect, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

interface DeliveryOrder {
  id: string;
  customer: string;
  phone: string;
  address: string;
  instructions?: string;
  items: {
    name: string;
    quantity: number;
    price: number;
  }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: string;
  createdAt: string;
}

export default function ActiveTripPage() {
  const [order, setOrder] = useState<DeliveryOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerLoading, setScannerLoading] = useState(false);
  const [scannedToken, setScannedToken] = useState("");

  async function fetchActiveTrip() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/rider/active-trip", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load active delivery.");
      }

      setOrder(data.order || null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchActiveTrip();
  }, []);

  async function updateDeliveryStatus(nextStatus: string) {
    try {
      setUpdating(true);
      setError("");
      setMessage("");

      const response = await fetch("/api/rider/active-trip", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update delivery.");
      }

      setOrder(data.order);
      setMessage(data.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdating(false);
    }
  }

  async function submitDeliveryCredential(
    method: "pin" | "qr",
    credential: string
  ) {
    if (!order) return;

    try {
      setVerifying(true);
      setError("");
      setMessage("");

      const response = await fetch("/api/rider/verify-delivery", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: order.id,
          method,
          credential,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delivery verification failed.");
      }

      setOrder({
        ...order,
        status: "Delivered",
      });

      setPin("");
      setScannedToken("");
      setMessage(data.message || "Delivery successfully completed.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Delivery verification failed."
      );
    } finally {
      setVerifying(false);
    }
  }

  async function verifyDeliveryPin() {
    if (!/^\d{4}$/.test(pin)) {
      setError("Please enter the customer's four-digit PIN.");
      return;
    }

    await submitDeliveryCredential("pin", pin);
  }

  async function verifyQrToken(token: string) {
    if (!token || token.trim().length < 20) {
      setError("The scanned QR code is invalid.");
      return;
    }

    setScannedToken(token);
    await submitDeliveryCredential("qr", token);
  }

  async function startQrScanner() {
    if (scannerLoading || scannerOpen) return;

    setError("");
    setMessage("");
    setScannerLoading(true);

    let scanner: Html5Qrcode | null = null;

    try {
      scanner = new Html5Qrcode("delivery-qr-reader");

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        async (decodedText) => {
          if (!scanner) return;

          setScannerOpen(false);

          try {
            await scanner.stop();
          } catch {
            // Scanner may already have stopped.
          }

          try {
            await scanner.clear();
          } catch {
            // Ignore cleanup errors.
          }

          await verifyQrToken(decodedText);
        },
        () => {
          // Ignore continuous scanning errors while looking for a QR code.
        }
      );

      setScannerOpen(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start the camera. Please check camera permissions."
      );

      if (scanner) {
        try {
          await scanner.clear();
        } catch {
          // Ignore cleanup errors.
        }
      }
    } finally {
      setScannerLoading(false);
    }
  }

  async function stopQrScanner() {
    setScannerOpen(false);

    try {
      const scanner = new Html5Qrcode("delivery-qr-reader");

      if (scanner.isScanning) {
        await scanner.stop();
      }

      await scanner.clear();
    } catch {
      // Scanner may already be stopped or cleared.
    }
  }

  useEffect(() => {
    return () => {
      // Camera cleanup is handled when the scanner is stopped.
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-6">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-black mb-6">Active Delivery</h1>
          <p className="text-slate-400">Loading your delivery...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-black mb-6">Active Delivery</h1>

        {error && (
          <div className="mb-4 bg-rose-950/50 border border-rose-700 text-rose-300 p-4 rounded-xl">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 bg-emerald-950/50 border border-emerald-700 text-emerald-300 p-4 rounded-xl">
            {message}
          </div>
        )}

        {!order ? (
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-700 text-center">
            <h2 className="text-lg font-bold mb-2">
              No Active Delivery
            </h2>

            <p className="text-slate-400 mb-5">
              You don't currently have an assigned delivery.
            </p>

            <button
              onClick={fetchActiveTrip}
              className="bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-xl font-bold"
            >
              Refresh
            </button>
          </div>
        ) : (
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-700">
            <div className="flex justify-between items-center mb-6 gap-3">
              <span className="text-sm text-slate-400 uppercase tracking-widest font-bold">
                Delivery Status
              </span>

              <span className="text-emerald-400 font-bold">
                {order.status}
              </span>
            </div>

            <div className="space-y-5">
              <section>
                <h2 className="text-slate-400 text-sm mb-2">
                  Customer Details
                </h2>

                <p className="font-bold text-lg">{order.customer}</p>
                <p className="text-slate-300">{order.phone}</p>
              </section>

              <section>
                <h2 className="text-slate-400 text-sm mb-2">
                  Delivery Address
                </h2>

                <p className="text-white">{order.address}</p>

                {order.instructions && (
                  <p className="text-slate-400 text-sm mt-2">
                    Instructions: {order.instructions}
                  </p>
                )}
              </section>

              <section>
                <h2 className="text-slate-400 text-sm mb-3">
                  Order Items
                </h2>

                <div className="space-y-3">
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center border-b border-slate-800 pb-3"
                    >
                      <span>
                        {item.name} × {item.quantity}
                      </span>

                      <span className="font-semibold">
                        ₦{(item.price * item.quantity).toLocaleString("en-NG")}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="border-t border-slate-700 pt-4">
                <div className="flex justify-between text-slate-400 mb-2">
                  <span>Subtotal</span>
                  <span>₦{order.subtotal.toLocaleString("en-NG")}</span>
                </div>

                <div className="flex justify-between text-slate-400 mb-2">
                  <span>Delivery Fee</span>
                  <span>₦{order.deliveryFee.toLocaleString("en-NG")}</span>
                </div>

                <div className="flex justify-between font-bold text-lg mt-3">
                  <span>Order Total</span>
                  <span>₦{order.total.toLocaleString("en-NG")}</span>
                </div>
              </section>

              <div className="pt-3">
                {order.status === "Rider Assigned" && (
                  <button
                    disabled={updating}
                    onClick={() => updateDeliveryStatus("Picked Up")}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-4 rounded-xl font-bold"
                  >
                    {updating ? "Updating..." : "Mark Order as Picked Up"}
                  </button>
                )}

                {order.status === "Picked Up" && (
                  <button
                    disabled={updating}
                    onClick={() => updateDeliveryStatus("On the Way")}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-4 rounded-xl font-bold"
                  >
                    {updating ? "Updating..." : "Start Delivery"}
                  </button>
                )}

                {order.status === "On the Way" && (
                  <div className="bg-slate-800 border border-slate-700 p-5 rounded-xl">
                    <h2 className="text-lg font-bold text-white mb-2">
                      Complete Delivery
                    </h2>

                    <p className="text-slate-400 text-sm mb-5">
                      Ask the customer to show their delivery PIN or QR code.
                      Verify it before handing over the order.
                    </p>

                    {/* PIN verification */}
                    <div className="mb-6">
                      <label
                        htmlFor="delivery-pin"
                        className="block text-sm font-semibold text-slate-300 mb-2"
                      >
                        Customer Delivery PIN
                      </label>

                      <input
                        id="delivery-pin"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={4}
                        value={pin}
                        onChange={(e) =>
                          setPin(e.target.value.replace(/\D/g, "").slice(0, 4))
                        }
                        placeholder="Enter 4-digit PIN"
                        className="w-full bg-slate-950 border border-slate-600 rounded-xl px-4 py-4 text-center text-2xl tracking-[0.5em] font-bold text-white outline-none focus:border-emerald-500"
                      />

                      <button
                        onClick={verifyDeliveryPin}
                        disabled={verifying || pin.length !== 4}
                        className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed py-4 rounded-xl font-bold"
                      >
                        {verifying ? "Verifying..." : "Verify PIN & Complete Delivery"}
                      </button>
                    </div>

                    <div className="border-t border-slate-700 pt-5">
                      <h3 className="text-white font-bold mb-2">
                        Or scan customer's QR code
                      </h3>

                      <p className="text-slate-400 text-sm mb-4">
                        Ask the customer to open their order confirmation page
                        and display their delivery QR code.
                      </p>

                      <div
                        id="delivery-qr-reader"
                        className="w-full overflow-hidden rounded-xl bg-slate-950"
                      />

                      {!scannerOpen ? (
                        <button
                          onClick={startQrScanner}
                          disabled={scannerLoading || verifying}
                          className="w-full mt-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-4 rounded-xl font-bold"
                        >
                          {scannerLoading
                            ? "Opening camera..."
                            : "Scan Customer QR Code"}
                        </button>
                      ) : (
                        <button
                          onClick={stopQrScanner}
                          className="w-full mt-3 bg-rose-600 hover:bg-rose-700 py-4 rounded-xl font-bold"
                        >
                          Stop Camera
                        </button>
                      )}

                      {scannedToken && (
                        <p className="text-xs text-slate-500 mt-3">
                          QR code scanned. Verification submitted.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {order.status === "Delivered" && (
                  <div className="bg-emerald-950/40 border border-emerald-700 p-5 rounded-xl text-center">
                    <h2 className="text-emerald-400 font-bold text-xl mb-2">
                      Delivery Completed!
                    </h2>

                    <p className="text-slate-300 text-sm">
                      Customer verification was successful. This delivery
                      has been marked as delivered.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
