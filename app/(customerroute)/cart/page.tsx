"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Utensils,
  ShoppingCart,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

type CartItem = {
  _id: string;
  name: string;
  price: number;
  img: string;
  quantity: number;
};

const DELIVERY_FEE = 1000;

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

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

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("choppychop-cart", JSON.stringify(cartItems));
    }
  }, [cartItems, isLoaded]);

  function updateQuantity(id: string, change: number) {
    setCartItems((items) =>
      items
        .map((item) =>
          item._id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(id: string) {
    setCartItems((items) => items.filter((item) => item._id !== id));
  }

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
  const itemCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const formatPrice = (amount: number) =>
    `₦${amount.toLocaleString("en-NG")}`;
  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-[#09130f] flex items-center justify-center text-white">
        <div className="text-center">
          <ShoppingBag className="mx-auto mb-4 animate-pulse text-orange-500" size={36} />
          <p className="text-gray-400">Loading your cart...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09130f] px-4 py-8 pb-36 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Navigation */}
        <div className="mb-10 flex items-center justify-between">
          <Link
            href="/home"
            className="flex items-center gap-2 text-sm font-medium text-gray-400 transition hover:text-orange-400"
          >
            <ArrowLeft size={18} />
            Continue shopping
          </Link>

          <Link href="/home" className="text-xl font-black tracking-tight">
            <span className="text-orange-500">Choppy</span>Chop
          </Link>
        </div>

        {/* Page heading */}
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-xl bg-orange-500/10 p-3 text-orange-500">
              <ShoppingCart size={25} />
            </div>
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">
              Your selection
            </span>
          </div>

          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Your Cart<span className="text-orange-500">.</span>
          </h1>

          <p className="mt-3 text-gray-400">
            {itemCount} {itemCount === 1 ? "item" : "items"} waiting to be enjoyed.
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#122019] px-6 py-20 text-center">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-orange-500/10 text-orange-500">
              <Utensils size={42} />
            </div>

            <h2 className="text-2xl font-bold">Your cart is empty</h2>

            <p className="mx-auto mt-3 max-w-sm text-gray-400">
              You haven't added anything delicious yet. Explore our menu and find something you love.
            </p>

            <Link
              href="/home"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-4 font-bold text-white transition hover:bg-orange-600"
            >
              Explore meals <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_390px]">

            {/* Cart items */}
            <section>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold">Selected meals</h2>
                <span className="rounded-full bg-[#18271f] px-4 py-2 text-xs font-semibold text-gray-400">
                  {itemCount} items
                </span>
              </div>

              <div className="space-y-4">
                {cartItems.map((item) => (
                  <article
                    key={item._id}
                    className="flex flex-col gap-5 rounded-2xl border border-white/[0.07] bg-[#122019] p-4 transition hover:border-orange-500/30 sm:flex-row sm:items-center sm:p-5"
                  >
                    {/* Product image */}
                    <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-[#1c2c23] sm:h-28 sm:w-32">
                      {item.img ? (
                        <img
                          src={item.img}
                          alt={item.name}
                          className="h-full w-full object-cover transition duration-500 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-orange-500">
                          <Utensils size={36} />
                        </div>
                      )}
                    </div>

                    {/* Product information */}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-white">
                        {item.name}
                      </h3>

                      <p className="mt-2 text-sm text-gray-400">
                        Price per item
                      </p>

                      <p className="mt-1 text-lg font-black text-orange-400">
                        {formatPrice(item.price)}
                      </p>

                      {/* Quantity controls */}
                      <div className="mt-4 flex w-fit items-center gap-4 rounded-xl border border-white/10 bg-[#09130f] p-1.5">
                        <button
                          onClick={() => updateQuantity(item._id, -1)}
                          className="rounded-lg p-2 text-gray-300 transition hover:bg-orange-500 hover:text-white"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={15} />
                        </button>

                        <span className="min-w-5 text-center font-bold">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => updateQuantity(item._id, 1)}
                          className="rounded-lg p-2 text-gray-300 transition hover:bg-orange-500 hover:text-white"
                          aria-label="Increase quantity"
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Item total and remove */}
                    <div className="flex items-center justify-between border-t border-white/[0.06] pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Item total</p>
                        <p className="mt-1 text-xl font-black text-white">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>

                      <button
                        onClick={() => removeItem(item._id)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Order summary */}
            <aside className="sticky top-6 rounded-3xl border border-white/[0.07] bg-[#122019] p-6 sm:p-7">
              <h2 className="text-xl font-black">Order Summary</h2>
              <p className="mt-1 text-sm text-gray-500">
                Review your order before checkout.
              </p>

              <div className="my-7 space-y-5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="font-semibold">{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Delivery fee</span>
                  <span className="font-semibold">{formatPrice(deliveryFee)}</span>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">Total</span>
                    <span className="text-2xl font-black text-orange-400">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href="/checkout"
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-orange-500 px-5 py-4 font-bold text-white shadow-lg shadow-orange-500/10 transition hover:-translate-y-0.5 hover:bg-orange-600"
              >
                Proceed to Checkout
                <ArrowRight size={19} />
              </Link>

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
                <ShieldCheck size={16} className="text-green-500" />
                Your order details are saved locally for now
              </div>

              <p className="mt-3 text-center text-xs text-gray-600">
                Delivery fee is currently a demo amount.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
