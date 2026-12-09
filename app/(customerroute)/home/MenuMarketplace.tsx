"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Star,
  Clock,
  Utensils,
  Coffee,
  Apple,
  Drumstick,
  ShoppingBag,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  Heart,
  Plus,
  Sparkles,
  ChevronDown,
  Leaf,
  ShoppingBasket,
} from "lucide-react";

type MenuProduct = {
  _id: string;
  name: string;
  food?: string;
  description?: string;
  category: string;
  price: number;
  img?: string;
  rating?: number;
  isAvailable?: boolean;
};

type CartItem = {
  _id: string;
  name: string;
  price: number;
  img: string;
  quantity: number;
};

const categories = [
  { name: "All", icon: Utensils, description: "Everything delicious" },
  { name: "Food", icon: Utensils, description: "Meals and dishes" },
  { name: "Drinks", icon: Coffee, description: "Refresh yourself" },
  { name: "Fruits", icon: Apple, description: "Fresh and healthy" },
  { name: "Proteins", icon: Drumstick, description: "Protein-packed meals" },
];

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);

export default function MenuMarketplace({
  products = [],
}: {
  products?: MenuProduct[];
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("recommended");
  const [favorites, setFavorites] = useState<string[]>([]);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const savedCart = localStorage.getItem("choppychop-cart");
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch {
        localStorage.removeItem("choppychop-cart");
      }
    }
  }, []);

  const basketCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  function addToCart(product: MenuProduct) {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item._id === product._id
      );

      const updatedCart = existingItem
        ? currentItems.map((item) =>
            item._id === product._id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [
            ...currentItems,
            {
              _id: product._id,
              name: product.name,
              price: product.price,
              img: product.img || "",
              quantity: 1,
            },
          ];

      localStorage.setItem("choppychop-cart", JSON.stringify(updatedCart));

      return updatedCart;
    });
  }

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const searchText = [
        product.name,
        product.food,
        product.description,
        product.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());
      const matchesCategory =
        category === "All" || product.category === category;

      return (
        matchesSearch &&
        matchesCategory &&
        product.isAvailable !== false
      );
    });

    if (sort === "price-low") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result = [...result].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    return result;
  }, [products, search, category, sort]);

  function toggleFavorite(id: string) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  return (
    <main className="min-h-screen bg-[#f3f7f4] pb-16 text-slate-900 transition-colors dark:bg-[#091510] dark:text-white">

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-[#0d1b14]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">

          <a href="/home" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/20">
              <Utensils size={22} />
            </div>

            <div>
              <h1 className="text-xl font-black tracking-tight sm:text-2xl">
                Choppy<span className="text-emerald-600">Chop</span>
              </h1>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Food delivered fresh
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm dark:border-emerald-900/60 dark:bg-emerald-950/40 sm:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm dark:bg-emerald-900">
              <MapPin size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Delivering to
              </p>
              <p className="font-bold text-slate-900 dark:text-white">
                Victoria Island, Lagos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
          <Link
            href="/orders"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 sm:px-4 sm:text-sm dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
          >
            Order History
          </Link>

          <Link
            href="/profile"
            className="hidden rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 sm:block"
          >
            My Account
          </Link>

            <Link href="/cart" className="relative flex items-center justify-center">
            <ShoppingBag className="h-6 w-6" />
            {basketCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                {basketCount}
              </span>
            )}
          </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* HERO SECTION */}
        <section className="relative mt-7 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#06452f] via-[#087044] to-[#063b2b] px-6 py-12 text-white shadow-xl shadow-emerald-950/10 sm:px-12 sm:py-16">

          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[40px] border-emerald-300/10" />
          <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-emerald-300/10 blur-3xl" />
          <div className="pointer-events-none absolute right-10 top-10 hidden opacity-10 sm:block">
            <ShoppingBasket size={180} />
          </div>

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wider text-emerald-100">
              <Sparkles size={15} />
              GOOD FOOD, GOOD MOOD
            </span>

            <h2 className="mt-6 text-4xl font-black leading-[1.12] tracking-tight sm:text-6xl">
              Delicious moments,
              <span className="block text-emerald-300">
                delivered to you.
              </span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-emerald-50/90 sm:text-base">
              Explore delicious meals, refreshing drinks and fresh
              ingredients from ChoppyChop vendors. Your next favourite
              meal is just a few clicks away.
            </p>

            <a
              href="#marketplace"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-black text-emerald-900 shadow-lg transition hover:-translate-y-1 hover:bg-emerald-50"
            >
              Explore menu
              <ShoppingBag size={18} />
            </a>

            <div className="mt-9 flex flex-wrap gap-5 text-xs font-semibold text-emerald-100">
              <span className="flex items-center gap-2">
                <Leaf size={16} /> Fresh ingredients
              </span>
              <span className="flex items-center gap-2">
                <Clock size={16} /> Convenient ordering
              </span>
              <span className="flex items-center gap-2">
                <Star size={16} /> Delicious choices
              </span>
            </div>
          </div>
        </section>

        {/* MARKETPLACE INTRODUCTION AND SEARCH */}
        <section id="marketplace" className="pt-14">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
                Explore our marketplace
              </p>

              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                What are you craving?
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-slate-600 dark:text-slate-300">
                Find your favourite meals, discover new tastes and enjoy
                something delicious today.
              </p>
            </div>

            {/* SEARCH BAR */}
            <div className="relative w-full lg:max-w-md">
              <Search
                size={21}
                className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-700 dark:text-emerald-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search meals, drinks and more..."
                className="w-full rounded-2xl border-2 border-slate-300 bg-white py-4 pl-14 pr-12 text-sm font-medium text-slate-900 shadow-sm outline-none transition placeholder:text-slate-500 hover:border-emerald-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/15 dark:border-slate-700 dark:bg-[#14251b] dark:text-white dark:placeholder:text-slate-400 dark:hover:border-emerald-600 dark:focus:border-emerald-500"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* CATEGORY SECTION */}
        <section className="mt-12">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Browse categories
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Choose what you would love to eat.
              </p>
            </div>

            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {products.length} products
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((item) => {
              const Icon = item.icon;
              const active = category === item.name;

              return (
                <button
                  type="button"
                  key={item.name}
                  onClick={() => setCategory(item.name)}
                  aria-pressed={active}
                  className={`group flex min-h-[145px] flex-col items-start justify-between rounded-3xl border-2 p-5 text-left transition-all duration-300 hover:-translate-y-2 hover:shadow-xl sm:min-h-[165px] sm:p-6 ${
                    active
                      ? "border-emerald-400 bg-gradient-to-br from-emerald-700 to-emerald-950 text-white shadow-lg shadow-emerald-900/25"
                      : "border-emerald-900/40 bg-gradient-to-br from-[#163d2c] to-[#09271b] text-white shadow-md hover:border-emerald-400"
                  }`}
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-all ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-emerald-500/20 text-emerald-300 group-hover:bg-emerald-500 group-hover:text-white"
                    }`}
                  >
                    <Icon size={27} strokeWidth={2.2} />
                  </div>

                  <div className="mt-6">
                    <p className="text-lg font-extrabold tracking-wide sm:text-xl">
                      {item.name}
                    </p>
                    <p className="mt-2 text-sm font-medium leading-5 text-emerald-100/80">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* PRODUCTS SECTION */}
        <section className="mt-14">

          {/* PRODUCT HEADER AND FILTER */}
          <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <p className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Fresh selections
                </p>
              </div>

              <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                Popular picks
              </h3>

              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {filteredProducts.length} items available for you.
              </p>
            </div>

            {/* SORT FILTER */}
            <div className="flex items-center gap-3 self-start rounded-2xl border-2 border-slate-700 bg-[#14251b] px-4 py-3 shadow-sm transition hover:border-emerald-500 sm:self-auto">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <SlidersHorizontal size={18} />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="sort-products"
                  className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Sort products
                </label>

                <div className="relative mt-0.5">
                  <select
                    id="sort-products"
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="w-full min-w-[160px] cursor-pointer appearance-none bg-[#14251b] pr-7 text-sm font-bold text-white outline-none"
                  >
                    <option value="recommended" className="bg-[#14251b] text-white">Recommended</option>
                    <option value="price-low" className="bg-[#14251b] text-white">Price: Low to high</option>
                    <option value="price-high" className="bg-[#14251b] text-white">Price: High to low</option>
                    <option value="name" className="bg-[#14251b] text-white">Name: A to Z</option>
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-emerald-700 dark:text-emerald-400"
                  />
                </div>
              </div>

              <ArrowUpDown size={16} className="text-slate-400" />
            </div>
          </div>

          {/* PRODUCT CARDS */}
          {filteredProducts.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => {
                const favorite = favorites.includes(product._id);

                return (
                  <article
                    key={product._id}
                    className="group overflow-hidden rounded-[1.6rem] border border-slate-700 bg-[#14251b] text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-xl"
                  >
                    {/* PRODUCT IMAGE */}
                    <div className="relative h-56 overflow-hidden bg-slate-100 dark:bg-slate-800">
                      {product.img ? (
                        <img
                          src={product.img}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                          <Utensils size={45} />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-70" />

                      <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-white px-3 py-2 text-[10px] font-black uppercase tracking-wider text-emerald-800 shadow-md">
                        {product.category}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleFavorite(product._id)}
                        aria-label={
                          favorite
                            ? "Remove from favourites"
                            : "Add to favourites"
                        }
                        className={`absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition hover:scale-110 ${
                          favorite
                            ? "bg-red-500 text-white"
                            : "bg-white text-slate-600 hover:text-red-500"
                        }`}
                      >
                        <Heart
                          size={19}
                          className={favorite ? "fill-white" : ""}
                        />
                      </button>
                    </div>

                    {/* PRODUCT INFORMATION */}
                    <div className="bg-[#14251b] p-5 text-white">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-lg font-black leading-snug text-slate-900 dark:text-white">
                          {product.name}
                        </h4>

                        <span className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-sm font-black text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          {formatPrice(product.price)}
                        </span>
                      </div>

                      <p className="mt-3 min-h-[44px] text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {product.description ||
                          product.food ||
                          "Freshly prepared and ready to enjoy."}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-700">
                        <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-400">
                          <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                            <Star size={15} fill="currentColor" />
                            {product.rating && product.rating > 0
                              ? product.rating.toFixed(1)
                              : "New"}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Clock
                              size={15}
                              className="text-emerald-600 dark:text-emerald-400"
                            />
                            20–30 min
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-90"
                          aria-label={`Add ${product.name} to basket`}
                        >
                          <Plus size={22} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* EMPTY STATE */
            <div className="mt-8 rounded-[2rem] border-2 border-dashed border-slate-300 bg-white px-6 py-20 text-center dark:border-slate-700 dark:bg-[#14251b]">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <Search size={32} />
              </div>

              <h4 className="mt-6 text-xl font-black text-slate-900 dark:text-white">
                No products found
              </h4>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-400">
                We couldn't find anything matching your search. Try another
                search or choose a different category.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setSort("recommended");
                }}
                className="mt-6 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
              >
                Clear all filters
              </button>
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-20 border-t border-slate-200 py-10 text-center dark:border-slate-800">
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            Choppy<span className="text-emerald-600">Chop</span>
          </p>

          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            Good food. Great moments. Delivered with care.
          </p>

          <p className="mt-5 text-xs text-slate-500 dark:text-slate-500">
            © {new Date().getFullYear()} ChoppyChop. All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
