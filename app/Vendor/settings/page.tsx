"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  UtensilsCrossed,
  Settings,
  UserRound,
  Bell,
  Moon,
  ShoppingBag,
  ShieldCheck,
  ArrowLeft,
  Save,
  Sparkles,
  ChevronRight,
  Phone,
  Mail,
  CircleHelp,
  Check,
  Sun,
} from "lucide-react";

type Preferences = {
  notifications: boolean;
  darkMode: boolean;
  autoAccept: boolean;
};

const DEFAULT_PREFERENCES: Preferences = {
  notifications: false,
  darkMode: false,
  autoAccept: false,
};

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    name: "Joshua Kayode",
    email: "joshua@example.com",
    phone: "+234 800 000 0000",
  });

  const [prefs, setPrefs] = useState<Preferences>(
    DEFAULT_PREFERENCES
  );

  const [prefsLoaded, setPrefsLoaded] = useState(false);

  // Load saved preferences.
  useEffect(() => {
    try {
      const savedPrefs = localStorage.getItem(
        "choppychop-vendor-preferences"
      );

      if (savedPrefs) {
        const parsed = JSON.parse(savedPrefs);

        setPrefs({
          ...DEFAULT_PREFERENCES,
          ...parsed,
        });
      }
    } catch {
      console.error("Could not load saved preferences.");
    } finally {
      setPrefsLoaded(true);
    }
  }, []);

  // Save preferences and apply dark mode.
  useEffect(() => {
    if (!prefsLoaded) return;

    localStorage.setItem(
      "choppychop-vendor-preferences",
      JSON.stringify(prefs)
    );

    document.documentElement.classList.toggle(
      "dark",
      prefs.darkMode
    );
  }, [prefs, prefsLoaded]);

  const handleProfileChange = (field: string, value: string) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleProfileUpdate = () => {
    alert("Profile Updated!");
  };

  // Browser notification permission.
  const handleNotifications = async () => {
    if (!("Notification" in window)) {
      alert("Your browser does not support notifications.");
      return;
    }

    if (prefs.notifications) {
      setPrefs((prev) => ({
        ...prev,
        notifications: false,
      }));
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      if (permission === "granted") {
        setPrefs((prev) => ({
          ...prev,
          notifications: true,
        }));

        new Notification("ChoppyChop Notifications Enabled", {
          body: "You can now receive browser notifications.",
        });
      } else {
        alert(
          "Notifications were not enabled. Please allow them in your browser settings."
        );
      }
    } catch {
      alert("Unable to enable notifications.");
    }
  };

  const dark = prefs.darkMode;

  const cardClass = dark
    ? "border-slate-800 bg-slate-900"
    : "border-slate-200/80 bg-white";

  const headingClass = dark
    ? "text-white"
    : "text-slate-900";

  const mutedClass = dark
    ? "text-slate-400"
    : "text-slate-500";

  return (
    <main
      className={`min-h-screen transition-colors duration-300 ${
        dark
          ? "bg-slate-950 text-white"
          : "bg-[#f7f7f5] text-slate-900"
      }`}
    >
      {/* Navigation */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-colors ${
          dark
            ? "border-slate-800 bg-slate-900/90"
            : "border-slate-200/80 bg-white/90"
        }`}
      >
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">

          <Link
            href="/vendor"
            className="no-underline flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-200">
              <UtensilsCrossed size={21} />
            </div>

            <div>
              <h1 className="text-xl font-black tracking-tight">
                choppy<span className="text-orange-500">chop</span>
              </h1>

              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Vendor studio
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-4 py-2 sm:flex">
            <Settings size={14} className="text-orange-500" />

            <span className="text-xs font-bold text-orange-700">
              Account preferences
            </span>
          </div>

          <Link
            href="/vendor"
            className={`no-underline flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition hover:border-orange-300 hover:text-orange-500 ${
              dark
                ? "border-slate-700 text-slate-300"
                : "border-slate-200 text-slate-600"
            }`}
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] space-y-8 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">

        {/* Page heading */}
        <section>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-600">
            <Sparkles size={14} />
            PERSONALISE YOUR WORKSPACE
          </div>

          <h2
            className={`text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl ${headingClass}`}
          >
            Account settings
            <span className="text-orange-500">.</span>
          </h2>

          <p className={`mt-3 max-w-xl text-sm leading-6 sm:text-base ${mutedClass}`}>
            Manage your personal information and customise how your
            ChoppyChop vendor workspace operates.
          </p>
        </section>

        {/* Main layout */}
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_310px]">
          <div className="space-y-7">

            {/* Profile information */}
            <section
              className={`overflow-hidden rounded-[28px] border shadow-sm transition-colors ${cardClass}`}
            >
              <div
                className={`flex items-center gap-4 border-b px-6 py-6 sm:px-8 ${
                  dark ? "border-slate-800" : "border-slate-100"
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                  <UserRound size={23} />
                </div>

                <div>
                  <h3 className={`text-lg font-extrabold ${headingClass}`}>
                    Profile information
                  </h3>

                  <p className={`mt-1 text-sm ${mutedClass}`}>
                    Your personal account details.
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div
                  className={`mb-7 flex items-center gap-4 rounded-2xl p-4 ${
                    dark ? "bg-slate-800" : "bg-[#fafaf9]"
                  }`}
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-xl font-black text-white shadow-lg shadow-orange-100">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <p className={`font-extrabold ${headingClass}`}>
                      {profile.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Vendor account
                    </p>
                  </div>

                  <div className="ml-auto hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700 sm:flex">
                    <ShieldCheck size={13} />
                    Account profile
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <InputField
                    label="Full name"
                    value={profile.name}
                    icon={<UserRound size={17} />}
                    dark={dark}
                    onChange={(v) => handleProfileChange("name", v)}
                  />

                  <InputField
                    label="Email address"
                    value={profile.email}
                    icon={<Mail size={17} />}
                    dark={dark}
                    onChange={(v) => handleProfileChange("email", v)}
                  />

                  <div className="sm:col-span-2">
                    <InputField
                      label="Phone number"
                      value={profile.phone}
                      icon={<Phone size={17} />}
                      dark={dark}
                      onChange={(v) => handleProfileChange("phone", v)}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleProfileUpdate}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 hover:bg-orange-600 sm:w-auto"
                >
                  <Save size={17} />
                  Update profile
                </button>
              </div>
            </section>

            {/* Operational preferences */}
            <section
              className={`overflow-hidden rounded-[28px] border shadow-sm transition-colors ${cardClass}`}
            >
              <div
                className={`flex items-center gap-4 border-b px-6 py-6 sm:px-8 ${
                  dark ? "border-slate-800" : "border-slate-100"
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                  <Settings size={22} />
                </div>

                <div>
                  <h3 className={`text-lg font-extrabold ${headingClass}`}>
                    Operational preferences
                  </h3>

                  <p className={`mt-1 text-sm ${mutedClass}`}>
                    Configure your vendor experience.
                  </p>
                </div>
              </div>

              <div
                className={`divide-y px-6 sm:px-8 ${
                  dark ? "divide-slate-800" : "divide-slate-100"
                }`}
              >
                <ToggleOption
                  label="Push notifications"
                  description="Receive updates about incoming orders and activity."
                  icon={<Bell size={20} />}
                  active={prefs.notifications}
                  dark={dark}
                  onToggle={handleNotifications}
                />

                <ToggleOption
                  label="Dark mode"
                  description="Your preferred appearance for the workspace."
                  icon={dark ? <Sun size={20} /> : <Moon size={20} />}
                  active={prefs.darkMode}
                  dark={dark}
                  onToggle={() =>
                    setPrefs((p) => ({
                      ...p,
                      darkMode: !p.darkMode,
                    }))
                  }
                />

                <ToggleOption
                  label="Auto-accept orders"
                  description="Automatically accept incoming customer orders."
                  icon={<ShoppingBag size={20} />}
                  active={prefs.autoAccept}
                  dark={dark}
                  onToggle={() =>
                    setPrefs((p) => ({
                      ...p,
                      autoAccept: !p.autoAccept,
                    }))
                  }
                />
              </div>
            </section>
          </div>

          {/* Right sidebar */}
          <aside className="space-y-5">

            <div className="relative overflow-hidden rounded-[28px] bg-[#191919] p-7 text-white shadow-xl">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-orange-500/20 blur-3xl" />

              <div className="relative">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500">
                  <Sparkles size={23} />
                </div>

                <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
                  Your workspace
                </p>

                <h3 className="mt-3 text-2xl font-black leading-tight">
                  Make your store work your way.
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Keep your account information current and configure
                  your preferences to suit your business operations.
                </p>

                <div className="mt-7 border-t border-white/10 pt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <Check size={15} className="text-orange-400" />
                    Personalise your experience
                  </div>
                </div>
              </div>
            </div>

            {/* Assistance card */}
            <div
              className={`rounded-[28px] border p-6 shadow-sm ${cardClass}`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <CircleHelp size={20} />
                </div>

                <h3 className={`font-extrabold ${headingClass}`}>
                  Need assistance?
                </h3>
              </div>

              <p className={`mt-4 text-sm leading-6 ${mutedClass}`}>
                Having trouble with your vendor account or store settings?
                We're here to help.
              </p>

              <button
                type="button"
                onClick={() => alert("Support options coming soon!")}
                className={`mt-5 flex w-full items-center justify-between rounded-xl border px-4 py-3 text-sm font-bold transition hover:border-orange-300 hover:text-orange-500 ${
                  dark
                    ? "border-slate-700 text-slate-300"
                    : "border-slate-200 text-slate-700"
                }`}
              >
                Contact support
                <ChevronRight size={17} />
              </button>
            </div>

            {/* Security card */}
            <div
              className={`rounded-2xl border p-5 ${
                dark
                  ? "border-amber-900/60 bg-amber-950/40"
                  : "border-amber-100 bg-amber-50"
              }`}
            >
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <ShieldCheck size={18} />
                <p className="text-sm font-extrabold">Account security</p>
              </div>

              <p className="mt-2 text-xs leading-5 text-amber-700 dark:text-amber-300">
                Keep your contact information accurate so you can receive
                important account and business updates.
              </p>
            </div>
          </aside>
        </div>

        <footer
          className={`border-t py-6 text-center text-xs ${
            dark
              ? "border-slate-800 text-slate-500"
              : "border-slate-200 text-slate-400"
          }`}
        >
          ChoppyChop Vendor Studio · Account settings
        </footer>
      </div>
    </main>
  );
}

// Reusable input field
function InputField({
  label,
  value,
  icon,
  dark,
  onChange,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  dark: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label
        className={`mb-2 block text-xs font-bold uppercase tracking-wider ${
          dark ? "text-slate-400" : "text-slate-500"
        }`}
      >
        {label}
      </label>

      <div
        className={`flex items-center gap-3 rounded-xl border px-4 transition focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-100 ${
          dark
            ? "border-slate-700 bg-slate-800 focus-within:bg-slate-800"
            : "border-slate-200 bg-slate-50/70 focus-within:bg-white"
        }`}
      >
        <span className="text-slate-400">{icon}</span>

        <input
          className={`w-full bg-transparent py-4 text-sm font-medium outline-none placeholder:text-slate-400 ${
            dark ? "text-white" : "text-slate-800"
          }`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}

// Reusable toggle switch
function ToggleOption({
  label,
  description,
  icon,
  active,
  dark,
  onToggle,
}: {
  label: string;
  description: string;
  icon: React.ReactNode;
  active: boolean;
  dark: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-6">
      <div className="flex min-w-0 items-center gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            dark
              ? "bg-slate-800 text-slate-300"
              : "bg-slate-50 text-slate-500"
          }`}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <p
            className={`text-sm font-extrabold ${
              dark ? "text-white" : "text-slate-800"
            }`}
          >
            {label}
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-400">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={active}
        aria-label={label}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ${
          active ? "bg-orange-500" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all duration-300 ${
            active ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}