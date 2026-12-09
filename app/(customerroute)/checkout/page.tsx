"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Phone,
  User,
  CreditCard,
  Banknote,
  ShoppingBag,
  ShieldCheck,
  Utensils,
  Loader2,
} from "lucide-react";

type CartItem = {
  _id: string;
  name: string;
  price: number;
  img: string;
  quantity: number;
};

const DELIVERY_FEE = 1000;

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    instructions: "",
    paymentMethod: "cash",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("choppychop-cart");

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        if (Array.isArray(parsedCart)) setCartItems(parsedCart);
      }
    } catch {
      localStorage.removeItem("choppychop-cart");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      ),
    [cartItems]
  );

  const deliveryFee = cartItems.length > 0 ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  const formatPrice = (amount: number) =>
    `₦${amount.toLocaleString("en-NG")}`;

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handlePlaceOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (isSubmitting) return;

    if (cartItems.length === 0) {
      setError("Your cart is empty. Please add meals before checkout.");
      return;
    }

    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.address.trim()
    ) {
      setError(
        "Please complete your name, email, phone number and delivery address."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // ONLINE PAYMENT: Initialize a Paystack transaction.
      if (form.paymentMethod === "card") {
        const response = await fetch("/api/payments/initialize", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: form.fullName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            instructions: form.instructions.trim(),
            items: cartItems.map((item) => ({
            _id: item._id,
            quantity: item.quantity,
            })),
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.authorizationUrl) {
          throw new Error(
            result.message || result.error || "Unable to start payment. Please try again."
          );
        }

        // Keep the cart until Paystack verification succeeds.
        window.location.href = result.authorizationUrl;
        return;
      }

      // CASH ON DELIVERY: Keep the existing local checkout flow.
      const order = {
        id: `CC-${Date.now()}`,
        customer: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        instructions: form.instructions.trim(),
        paymentMethod: form.paymentMethod,
        items: cartItems,
        subtotal,
        deliveryFee,
        total,
        status: "Pending",
        createdAt: new Date().toISOString(),
      };

      const existingOrders = JSON.parse(
        localStorage.getItem("choppychop-orders") || "[]"
      );

      if (!Array.isArray(existingOrders)) {
        throw new Error("Invalid order data");
      }

      localStorage.setItem(
        "choppychop-orders",
        JSON.stringify([order, ...existingOrders])
      );

      localStorage.removeItem("choppychop-cart");

      window.location.href = `/order-confirmation?id=${order.id}`;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't place your order. Please try again."
      );
      setIsSubmitting(false);
    }
  }

  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09130f] text-white">
        Loading checkout...
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09130f] px-4 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#122019] p-8 text-center">
          <ShoppingBag className="mx-auto mb-5 text-orange-500" size={42} />
          <h1 className="text-2xl font-black">Your cart is empty</h1>
          <p className="mt-3 text-gray-400">
            Add some delicious meals before proceeding to checkout.
          </p>
          <Link
            href="/home"
            className="mt-7 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-bold text-white hover:bg-orange-600"
          >
            Explore meals
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09130f] px-4 py-8 pb-36 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/cart"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-orange-400"
        >
          <ArrowLeft size={18} />
          Back to cart
        </Link>

        <div className="mb-10">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-orange-500">
            Almost there
          </p>
          <h1 className="text-4xl font-black sm:text-5xl">
            Checkout<span className="text-orange-500">.</span>
          </h1>
          <p className="mt-3 text-gray-400">
            Enter your delivery details and review your order.
          </p>
        </div>

        <form
          onSubmit={handlePlaceOrder}
          className="grid items-start gap-8 lg:grid-cols-[1fr_390px]"
        >
          <div className="space-y-7">
            {/* Delivery information */}
            <section className="rounded-3xl border border-white/[0.07] bg-[#122019] p-6 sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="rounded-xl bg-orange-500/10 p-3 text-orange-500">
                  <MapPin size={23} />
                </div>
                <div>
                  <h2 className="text-xl font-black">Delivery information</h2>
                  <p className="text-sm text-gray-500">
                    Where should we deliver your food?
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-300">
                    <User size={16} /> Full name
                  </label>
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#09130f] px-4 py-4 text-white outline-none transition placeholder:text-gray-600 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">
                    Email address
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#09130f] px-4 py-4 text-white outline-none transition placeholder:text-gray-600 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-300">
                    <Phone size={16} /> Phone number
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+234 800 000 0000"
                    autoComplete="tel"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#09130f] px-4 py-4 text-white outline-none transition placeholder:text-gray-600 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-300">
                    <MapPin size={16} /> Delivery address
                  </label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter your complete delivery address"
                    rows={3}
                    autoComplete="street-address"
                    required
                    className="w-full resize-none rounded-xl border border-white/10 bg-[#09130f] px-4 py-4 text-white outline-none transition placeholder:text-gray-600 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">
                    Delivery instructions (optional)
                  </label>
                  <textarea
                    name="instructions"
                    value={form.instructions}
                    onChange={handleChange}
                    placeholder="Landmark, gate instructions or other details..."
                    rows={2}
                    className="w-full resize-none rounded-xl border border-white/10 bg-[#09130f] px-4 py-4 text-white outline-none transition placeholder:text-gray-600 focus:border-orange-500"
                  />
                </div>
              </div>
            </section>

            {/* Payment method */}
            <section className="rounded-3xl border border-white/[0.07] bg-[#122019] p-6 sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="rounded-xl bg-orange-500/10 p-3 text-orange-500">
                  <CreditCard size={23} />
                </div>
                <div>
                  <h2 className="text-xl font-black">Payment method</h2>
                  <p className="text-sm text-gray-500">
                    Select how you want to pay.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-white/10 bg-[#09130f] p-4 transition hover:border-orange-500/50">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={form.paymentMethod === "cash"}
                    onChange={handleChange}
                    className="accent-orange-500"
                  />
                  <Banknote className="text-orange-500" size={23} />
                  <div>
                    <p className="font-bold">Cash on Delivery</p>
                    <p className="text-xs text-gray-500">
                      Pay when your food arrives.
                    </p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-white/10 bg-[#09130f] p-4 transition hover:border-orange-500/50">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={form.paymentMethod === "card"}
                    onChange={handleChange}
                    className="accent-orange-500"
                  />
                  <CreditCard className="text-orange-500" size={23} />
                  <div>
                    <p className="font-bold">Online payment</p>
                    <p className="text-xs text-gray-500">
                      Pay securely with Paystack.
                    </p>
                  </div>
                </label>
              </div>
            </section>
          </div>

          {/* Order summary */}
          <aside className="h-fit rounded-3xl border border-white/[0.07] bg-[#122019] p-6 sm:p-7">
            <h2 className="text-xl font-black">Your order</h2>
            <p className="mt-1 text-sm text-gray-500">
              {cartItems.reduce((sum, item) => sum + item.quantity, 0)} items
              selected
            </p>

            <div className="my-6 max-h-64 space-y-4 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item._id} className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#09130f]">
                    {item.img ? (
                      <img
                        src={item.img}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-orange-500">
                        <Utensils size={22} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p className="text-sm font-bold">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-4 border-t border-white/10 pt-5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Subtotal</span>
                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-400">Delivery fee</span>
                <span className="font-semibold">
                  {formatPrice(deliveryFee)}
                </span>
              </div>

              <div className="flex justify-between border-t border-white/10 pt-5 text-lg font-black">
                <span>Total</span>
                <span className="text-orange-400">{formatPrice(total)}</span>
              </div>
            </div>

            {error && (
              <p className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-orange-500 px-5 py-4 font-bold text-white shadow-lg shadow-orange-500/10 transition hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  {form.paymentMethod === "card"
                    ? "Connecting to Paystack..."
                    : "Placing order..."}
                </>
              ) : (
                <>
                  {form.paymentMethod === "card"
                    ? "Continue to Payment"
                    : "Place Order"}
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
              <ShieldCheck size={16} className="text-green-500" />
              {form.paymentMethod === "card"
                ? "Secure payment powered by Paystack"
                : "Cash payment is due when your food arrives"}
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}
