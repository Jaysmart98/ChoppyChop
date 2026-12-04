"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Upload,
  Plus,
  ImagePlus,
  X,
  UtensilsCrossed,
  Store,
  Package,
  Sparkles,
  Image as ImageIcon,
  ArrowLeft,
  CheckCircle2,
  Moon,
  Sun,
  Tag,
  DollarSign,
  FileText,
  Camera,
  Trash2,
} from "lucide-react";
import { addMenuItem } from "@/shared/actions/menu.actions";

export default function MenuPage() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Food");
  const [price, setPrice] = useState("");

  // Load the saved dark-mode preference from Vendor Settings.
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
      } catch (err) {
        console.error("Could not load vendor preferences:", err);
      }
    };

    loadPreferences();

    window.addEventListener("storage", loadPreferences);

    return () => {
      window.removeEventListener("storage", loadPreferences);
    };
  }, []);

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError(null);
    setSuccess(null);

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a PNG, JPG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
      }
    };

    reader.onerror = () => {
      setError("Unable to read this image. Please try another file.");
    };

    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);

    const fileInput = document.getElementById(
      "product-image"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";
  };

  async function actionHandler(formData: FormData) {
    try {
      setIsSubmitting(true);
      setError(null);
      setSuccess(null);

      if (imagePreview) {
        formData.set("img", imagePreview);
      } else {
        formData.set("img", "");
      }

      await addMenuItem(formData);

      setSuccess("Your product has been uploaded successfully!");

      setProductName("");
      setDescription("");
      setCategory("Food");
      setPrice("");
      setImagePreview(null);

      const fileInput = document.getElementById(
        "product-image"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Theme styles
  const pageBg = darkMode ? "bg-[#111827]" : "bg-[#f7f7f5]";
  const cardBg = darkMode ? "bg-[#1f2937]" : "bg-white";
  const borderColor = darkMode
    ? "border-slate-700"
    : "border-slate-200/80";
  const dividerColor = darkMode
    ? "border-slate-700"
    : "border-slate-100";
  const headingColor = darkMode ? "text-white" : "text-slate-900";
  const bodyColor = darkMode ? "text-slate-300" : "text-slate-500";
  const mutedColor = darkMode ? "text-slate-400" : "text-slate-400";

  const inputStyle = darkMode
    ? "border-slate-600 bg-[#283548] text-white placeholder:text-slate-500 focus:border-orange-400 focus:bg-[#303e52] focus:ring-orange-500/10"
    : "border-slate-200 bg-slate-50/70 text-slate-900 placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-orange-100";

  return (
    <main
      className={`min-h-screen ${pageBg} ${headingColor} transition-colors duration-300`}
    >
      {/* Top navigation */}
      <header
        className={`sticky top-0 z-30 border-b ${borderColor} ${
          darkMode ? "bg-[#1f2937]/95" : "bg-white/90"
        } backdrop-blur-xl`}
      >
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Link
            href="/vendor"
            className="flex items-center gap-3 no-underline"
          >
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
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-emerald-700">
              Store management
            </span>
          </div>

          <Link
            href="/vendor"
            className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition no-underline ${
              darkMode
                ? "border-slate-600 text-slate-300 hover:border-orange-400 hover:text-orange-400"
                : "border-slate-200 text-slate-600 hover:border-orange-300 hover:text-orange-600"
            }`}
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        {/* Page heading */}
        <section className="mb-9">
          <div
            className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${
              darkMode
                ? "border-orange-500/20 bg-orange-500/10 text-orange-400"
                : "border-orange-100 bg-orange-50 text-orange-600"
            }`}
          >
            <Sparkles size={14} />
            YOUR STORE, YOUR MENU
          </div>

          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className={`text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl ${headingColor}`}>
                Menu management<span className="text-orange-500">.</span>
              </h2>

              <p className={`mt-3 max-w-xl text-sm leading-6 sm:text-base ${bodyColor}`}>
                Bring your menu to life. Add your delicious products,
                showcase them beautifully and make them available to customers.
              </p>
            </div>

            <div className={`flex items-center gap-3 rounded-2xl border ${borderColor} ${cardBg} p-3 shadow-sm`}>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                darkMode ? "bg-orange-500/10 text-orange-400" : "bg-orange-50 text-orange-500"
              }`}>
                <Package size={20} />
              </div>

              <div>
                <p className={`text-xs ${mutedColor}`}>Your workspace</p>
                <p className={`text-sm font-bold ${headingColor}`}>
                  Product catalogue
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Success message */}
        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-4 text-sm font-semibold text-emerald-500">
            <CheckCircle2 size={20} />
            {success}
            <button
              type="button"
              onClick={() => setSuccess(null)}
              className="ml-auto"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Main layout */}
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-9">
          {/* Product form */}
          <form
            action={actionHandler}
            className={`overflow-hidden rounded-[28px] border ${borderColor} ${cardBg} shadow-[0_12px_50px_-25px_rgba(15,23,42,0.16)]`}
          >
            <div className={`border-b ${dividerColor} px-6 py-6 sm:px-9`}>
              <div className="flex items-center gap-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                  darkMode ? "bg-orange-500/10 text-orange-400" : "bg-orange-50 text-orange-500"
                }`}>
                  <Plus size={23} />
                </div>

                <div>
                  <h3 className={`text-lg font-extrabold ${headingColor}`}>
                    Add a new product
                  </h3>

                  <p className={`mt-1 text-sm ${mutedColor}`}>
                    Complete the details to list a product in your store.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-8 p-6 sm:p-9 xl:grid-cols-[0.9fr_1.1fr]">
              {/* Image upload */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className={`text-sm font-bold ${headingColor}`}>
                    Product photography
                  </label>

                  <span className={`text-xs font-medium ${mutedColor}`}>
                    Optional
                  </span>
                </div>

                <div
                  className={`group relative flex min-h-[300px] flex-col items-center justify-center overflow-hidden rounded-[24px] border-2 border-dashed transition-all duration-300 ${
                    darkMode
                      ? "border-slate-600 bg-[#283548] hover:border-orange-400 hover:bg-[#303e52]"
                      : "border-slate-200 bg-[#fafaf9] hover:border-orange-400 hover:bg-orange-50/40"
                  }`}
                >
                  {imagePreview ? (
                    <>
                      <img
                        src={imagePreview}
                        alt="Product preview"
                        className="absolute inset-0 h-full w-full object-cover"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />

                      <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 text-xs font-bold text-slate-700 shadow-lg">
                        <CheckCircle2 size={15} className="text-emerald-500" />
                        Image ready
                      </div>

                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute right-3 top-3 z-10 rounded-full bg-white p-2.5 text-red-500 shadow-lg transition hover:scale-105 hover:bg-red-50"
                        aria-label="Remove image"
                      >
                        <Trash2 size={18} />
                      </button>

                      <label
                        htmlFor="product-image"
                        className="absolute bottom-4 right-4 z-10 flex cursor-pointer items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-orange-600"
                      >
                        <Camera size={15} />
                        Replace
                      </label>
                    </>
                  ) : (
                    <label
                      htmlFor="product-image"
                      className="flex h-full min-h-[300px] w-full cursor-pointer flex-col items-center justify-center px-5 py-10 text-center"
                    >
                      <div className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[26px] text-orange-500 transition duration-300 group-hover:scale-110 ${
                        darkMode ? "bg-orange-500/10" : "bg-orange-100"
                      }`}>
                        <ImagePlus size={36} />
                      </div>

                      <h4 className={`font-extrabold ${headingColor}`}>
                        Add product image
                      </h4>

                      <p className={`mx-auto mt-2 max-w-[220px] text-xs leading-5 ${mutedColor}`}>
                        Upload a clear, attractive picture of your product.
                      </p>

                      <span className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white shadow-lg transition group-hover:bg-orange-500">
                        <Upload size={15} />
                        Browse files
                      </span>
                    </label>
                  )}

                  <input
                    id="product-image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </div>

                <div className={`mt-3 flex items-center gap-2 text-xs ${mutedColor}`}>
                  <ImageIcon size={14} />
                  PNG, JPG or WEBP · Maximum 5MB
                </div>

                <div className={`mt-5 rounded-2xl border ${borderColor} p-4`}>
                  <div className="flex items-center gap-3">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      darkMode ? "bg-[#283548] text-orange-400" : "bg-orange-50 text-orange-500"
                    }`}>
                      <ImageIcon size={17} />
                    </div>

                    <div>
                      <p className={`text-xs font-bold ${headingColor}`}>
                        Photography tip
                      </p>
                      <p className={`mt-1 text-xs leading-5 ${mutedColor}`}>
                        Use good lighting and a clean background to make your food stand out.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Product fields */}
              <div className="space-y-5">
                <div>
                  <label className={`mb-2 flex items-center gap-2 text-sm font-bold ${headingColor}`}>
                    <Package size={15} className="text-orange-500" />
                    Product name
                  </label>

                  <input
                    name="name"
                    value={productName}
                    onChange={e => setProductName(e.target.value)}
                    placeholder="e.g. Special Nigerian Jollof Rice"
                    required
                    className={`w-full rounded-2xl border px-4 py-4 text-sm outline-none transition focus:ring-4 ${inputStyle}`}
                  />
                </div>

                <div>
                  <label className={`mb-2 flex items-center gap-2 text-sm font-bold ${headingColor}`}>
                    <FileText size={15} className="text-orange-500" />
                    Product description
                  </label>

                  <textarea
                    name="description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Tell customers what makes this product special..."
                    rows={4}
                    className={`w-full resize-none rounded-2xl border px-4 py-4 text-sm outline-none transition focus:ring-4 ${inputStyle}`}
                  />

                  <p className={`mt-2 text-right text-[11px] ${mutedColor}`}>
                    {description.length} characters
                  </p>
                </div>

                <div>
                  <label className={`mb-2 flex items-center gap-2 text-sm font-bold ${headingColor}`}>
                    <Tag size={15} className="text-orange-500" />
                    Product category
                  </label>

                  <select
                    name="category"
                    required
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className={`w-full appearance-none rounded-2xl border px-4 py-4 text-sm font-medium outline-none transition focus:ring-4 ${inputStyle}`}
                  >
                    <option value="Food">Food</option>
                    <option value="Drinks">Drinks</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Proteins">Proteins</option>
                  </select>
                </div>

                <div>
                  <label className={`mb-2 flex items-center gap-2 text-sm font-bold ${headingColor}`}>
                    <DollarSign size={15} className="text-orange-500" />
                    Selling price
                  </label>

                  <div className={`flex overflow-hidden rounded-2xl border transition focus-within:border-orange-400 focus-within:ring-4 ${
                    darkMode
                      ? "border-slate-600 bg-[#283548] focus-within:ring-orange-500/10"
                      : "border-slate-200 bg-slate-50/70 focus-within:bg-white focus-within:ring-orange-100"
                  }`}>
                    <span className={`flex items-center border-r px-4 text-sm font-extrabold ${
                      darkMode
                        ? "border-slate-600 text-slate-300"
                        : "border-slate-200 text-slate-500"
                    }`}>
                      ₦
                    </span>

                    <input
                      name="price"
                      type="number"
                      min="1"
                      step="0.01"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      placeholder="3,500"
                      required
                      className={`w-full bg-transparent px-4 py-4 text-sm font-semibold outline-none ${
                        darkMode
                          ? "text-white placeholder:text-slate-500"
                          : "text-slate-900 placeholder:text-slate-400"
                      }`}
                    />
                  </div>
                </div>

                {/* Product preview summary */}
                <div className={`rounded-2xl border ${borderColor} p-4`}>
                  <p className={`mb-3 text-xs font-bold uppercase tracking-wider ${mutedColor}`}>
                    Product summary
                  </p>

                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`truncate text-sm font-bold ${headingColor}`}>
                        {productName || "Your product name"}
                      </p>
                      <p className={`mt-1 text-xs ${mutedColor}`}>
                        {category} · {imagePreview ? "Image added" : "No image"}
                      </p>
                    </div>

                    <p className="shrink-0 text-lg font-black text-orange-500">
                      {price ? `₦${Number(price).toLocaleString("en-NG")}` : "₦0"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="mx-6 mb-5 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm font-medium text-red-500 sm:mx-9">
                <X size={18} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {/* Submit section */}
            <div className={`flex flex-col justify-between gap-4 border-t ${dividerColor} px-6 py-6 sm:flex-row sm:items-center sm:px-9 ${
              darkMode ? "bg-[#283548]" : "bg-slate-50/70"
            }`}>
              <p className={`text-xs leading-5 ${mutedColor}`}>
                Your product will be available to customers after upload.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-8 py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition duration-300 hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Uploading product...
                  </>
                ) : (
                  <>
                    <Plus size={19} />
                    Publish product
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Right information panel */}
          <aside className="space-y-5">
            <div className="relative overflow-hidden rounded-[28px] bg-[#191919] p-7 text-white shadow-xl">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-orange-500/20 blur-3xl" />
              <div className="absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-orange-500/20 blur-3xl" />

              <div className="relative">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white">
                  <Store size={23} />
                </div>

                <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
                  Grow your business
                </p>

                <h3 className="mt-3 text-2xl font-black leading-tight">
                  Make every product worth discovering.
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  A great image, clear description and accurate price can
                  help customers feel confident about ordering from your store.
                </p>

                <div className="mt-7 flex items-center gap-3 border-t border-white/10 pt-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                    <Sparkles size={19} className="text-orange-400" />
                  </div>

                  <p className="text-xs leading-5 text-slate-300">
                    Keep your menu fresh and your product information accurate.
                  </p>
                </div>
              </div>
            </div>

            {/* Checklist */}
            <div className={`rounded-[28px] border ${borderColor} ${cardBg} p-6 shadow-sm`}>
              <h3 className={`font-extrabold ${headingColor}`}>
                Product listing checklist
              </h3>

              <div className="mt-5 space-y-4">
                {[
                  "Use a clear product name",
                  "Choose the correct category",
                  "Add an attractive product photo",
                  "Set an accurate selling price",
                ].map((item, index) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      darkMode
                        ? "bg-orange-500/10 text-orange-400"
                        : "bg-orange-50 text-orange-600"
                    }`}>
                      {index + 1}
                    </div>

                    <p className={`text-sm ${bodyColor}`}>{item}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Support card */}
            <div className={`rounded-[28px] border ${borderColor} ${cardBg} p-6`}>
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  darkMode ? "bg-[#283548] text-orange-400" : "bg-orange-50 text-orange-500"
                }`}>
                  <Package size={19} />
                </div>

                <div>
                  <p className={`text-sm font-bold ${headingColor}`}>
                    Need help?
                  </p>
                  <p className={`mt-1 text-xs ${mutedColor}`}>
                    Keep your catalogue organised.
                  </p>
                </div>
              </div>

              <Link
                href="/vendor/orders"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-orange-500 no-underline hover:text-orange-400"
              >
                View incoming orders
                <ArrowLeft size={15} className="rotate-180" />
              </Link>
            </div>
          </aside>
        </div>

        <p className={`mt-8 text-center text-xs ${mutedColor}`}>
          ChoppyChop Vendor Studio · Manage your products with ease.
        </p>
      </div>
    </main>
  );
}
