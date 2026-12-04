
"use client";

import { useState } from "react";

type OrderStatus = "Pending" | "Preparing" | "On the way" | "Delivered" | "Cancelled";

type Order = {
  id: string;
  customer: string;
  vendor: string;
  rider: string;
  amount: number;
  status: OrderStatus;
  date: string;
};

const initialOrders: Order[] = [
  { id: "CHD-1001", customer: "John Doe", vendor: "Mama's Kitchen", rider: "David", amount: 12500, status: "Delivered", date: "Today, 10:30 AM" },
  { id: "CHD-1002", customer: "Sarah James", vendor: "Chicken Republic", rider: "Michael", amount: 8500, status: "On the way", date: "Today, 11:15 AM" },
  { id: "CHD-1003", customer: "Daniel Smith", vendor: "Domino's Pizza", rider: "Not assigned", amount: 15000, status: "Pending", date: "Today, 11:45 AM" },
  { id: "CHD-1004", customer: "Grace Adams", vendor: "KFC", rider: "Samuel", amount: 9200, status: "Preparing", date: "Today, 12:10 PM" },
  { id: "CHD-1005", customer: "Peter James", vendor: "Sweet Sensation", rider: "Not assigned", amount: 6500, status: "Cancelled", date: "Yesterday" },
];

const navigation = [
  { name: "Dashboard", icon: "▦" },
  { name: "Orders", icon: "▤" },
  { name: "Customers", icon: "♙" },
  { name: "Vendors", icon: "▣" },
  { name: "Riders", icon: "♧" },
  { name: "Payments", icon: "₦" },
  { name: "Analytics", icon: "▥" },
  { name: "Settings", icon: "⚙" },
];

const stats = [
  { title: "Total Revenue", value: "₦2,450,000", change: "+12.5%", icon: "₦" },
  { title: "Total Orders", value: "1,284", change: "+8.2%", icon: "▤" },
  { title: "Customers", value: "3,642", change: "+15.3%", icon: "♙" },
  { title: "Active Vendors", value: "86", change: "+5.4%", icon: "▣" },
];

function statusStyle(status: OrderStatus) {
  switch (status) {
    case "Delivered":
      return "bg-green-100 text-green-700";
    case "Preparing":
      return "bg-blue-100 text-blue-700";
    case "On the way":
      return "bg-purple-100 text-purple-700";
    case "Cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-yellow-100 text-yellow-700";
  }
}

export default function AdminPage() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.toLowerCase().includes(search.toLowerCase()) ||
      order.vendor.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || order.status === filter;

    return matchesSearch && matchesFilter;
  });

  function updateOrderStatus(id: string, status: OrderStatus) {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );
  }

  const pageDescriptions: Record<string, string> = {
    Dashboard: "Here's what's happening on your platform today.",
    Orders: "Monitor and manage all customer orders.",
    Customers: "Manage customer accounts and activity.",
    Vendors: "Manage registered restaurants and food vendors.",
    Riders: "Monitor delivery riders and their activity.",
    Payments: "Review platform transactions and payments.",
    Analytics: "Track your platform's performance.",
    Settings: "Manage your platform configuration.",
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 md:flex">
      {/* Sidebar */}
      <aside className="w-full bg-white border-r border-gray-200 md:w-64 md:min-h-screen">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h1 className="text-2xl font-extrabold text-orange-600">
            Chowdeck<span className="text-gray-800">.</span>
          </h1>
          <span className="text-xs font-semibold bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
            ADMIN
          </span>
        </div>

        <nav className="p-4 grid grid-cols-2 gap-2 md:block md:space-y-2">
          {navigation.map((item) => (
            <button
              key={item.name}
              onClick={() => setActivePage(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                activePage === item.name
                  ? "bg-orange-500 text-white"
                  : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="hidden md:block absolute bottom-6 px-6">
          <p className="text-xs text-gray-400">Chowdeck Admin Portal</p>
          <p className="text-xs text-gray-400 mt-1">Version 1.0.0</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">
        <header className="bg-white border-b border-gray-200 px-5 py-4 md:px-8 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg">{activePage}</h2>
            <p className="text-xs text-gray-500">Admin / {activePage}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              aria-label="Notifications"
              className="relative p-2 rounded-full hover:bg-gray-100"
            >
              ♧
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold">
              A
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold">Administrator</p>
              <p className="text-xs text-gray-500">Super Admin</p>
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-bold">
              {activePage === "Dashboard" ? "Welcome back, Admin!" : activePage}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {pageDescriptions[activePage]}
            </p>
          </div>

          {activePage === "Dashboard" && (
            <>
              {/* Statistics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
                {stats.map((stat) => (
                  <div key={stat.title} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-500">{stat.title}</p>
                      <span className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
                        {stat.icon}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold mt-4">{stat.value}</h3>
                    <p className="text-xs text-green-600 mt-2">
                      {stat.change} <span className="text-gray-400">from last month</span>
                    </p>
                  </div>
                ))}
              </div>

              {/* Overview panels */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-8">
                <div className="bg-white rounded-xl border border-gray-100 p-6 xl:col-span-2">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold">Revenue Overview</h3>
                    <span className="text-xs text-gray-500">Last 7 days</span>
                  </div>
                  <div className="flex items-end justify-between gap-3 h-48 border-b border-l border-gray-200 px-2">
                    {[40, 65, 48, 80, 55, 90, 72].map((height, index) => (
                      <div key={index} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                        <div
                          className="w-full max-w-12 bg-orange-400 hover:bg-orange-600 rounded-t-md transition"
                          style={{ height: `${height}%` }}
                        />
                        <span className="text-xs text-gray-400">
                          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 p-6">
                  <h3 className="font-bold mb-5">Platform Summary</h3>
                  {[
                    ["Active Riders", "124"],
                    ["Pending Orders", "38"],
                    ["Completed Orders", "946"],
                    ["Registered Vendors", "86"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between py-4 border-b border-gray-100 last:border-0">
                      <span className="text-sm text-gray-500">{label}</span>
                      <span className="font-bold">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Orders table */}
          {(activePage === "Dashboard" || activePage === "Orders") && (
            <section className="bg-white rounded-xl border border-gray-100 shadow-sm">
              <div className="p-5 border-b border-gray-100 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="font-bold">Recent Orders</h3>
                  <p className="text-xs text-gray-500 mt-1">Review and manage customer orders</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="search"
                    placeholder="Search orders..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500"
                  />
                  <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500"
                  >
                    <option>All</option>
                    <option>Pending</option>
                    <option>Preparing</option>
                    <option>On the way</option>
                    <option>Delivered</option>
                    <option>Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                    <tr>
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Vendor</th>
                      <th className="p-4">Rider</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="p-4 font-semibold whitespace-nowrap">{order.id}</td>
                        <td className="p-4 whitespace-nowrap">{order.customer}</td>
                        <td className="p-4 whitespace-nowrap">{order.vendor}</td>
                        <td className="p-4 whitespace-nowrap">{order.rider}</td>
                        <td className="p-4 whitespace-nowrap">₦{order.amount.toLocaleString("en-NG")}</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyle(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <select
                            aria-label={`Update status for ${order.id}`}
                            value={order.status}
                            onChange={(event) => updateOrderStatus(order.id, event.target.value as OrderStatus)}
                            className="border border-gray-200 rounded-md p-2 text-xs"
                          >
                            <option>Pending</option>
                            <option>Preparing</option>
                            <option>On the way</option>
                            <option>Delivered</option>
                            <option>Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-gray-500">
                          No orders match your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="p-4 text-xs text-gray-500 border-t border-gray-100">
                Showing {filteredOrders.length} of {orders.length} sample orders
              </div>
            </section>
          )}

          {/* Placeholder sections */}
          {!["Dashboard", "Orders"].includes(activePage) && (
            <section className="bg-white rounded-xl border border-gray-100 p-8 text-center">
              <div className="text-4xl text-orange-500 mb-4">▦</div>
              <h3 className="text-lg font-bold">{activePage} Management</h3>
              <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
                This section is ready for development. We will connect it to your
                GraphQL API and database when we implement this module.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
