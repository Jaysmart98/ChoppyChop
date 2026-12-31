import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import connectDB from "@/shared/database/db.connect";
import { Order } from "@/shared/database/model/order.model";
import usermodel from "@/shared/database/model/user.model";
import { verifyToken } from "@/shared/lib/auth";

export const runtime = "nodejs";

// Type definition for an order item
type OrderItem = {
  menuItem: mongoose.Types.ObjectId;
  name: string;
  price: number;
  img?: string;
  quantity: number;
};

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in to view your orders." },
        { status: 401 }
      );
    }

    const decoded = await verifyToken(token);

    if (!decoded?.id || decoded.role !== "customer") {
      return NextResponse.json(
        { message: "You are not authorized to view these orders." },
        { status: 403 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(String(decoded.id))) {
      return NextResponse.json(
        { message: "Invalid customer account." },
        { status: 401 }
      );
    }

    await connectDB();

    const customer = await usermodel
      .findById(decoded.id)
      .select("_id role")
      .lean();

    if (!customer || customer.role !== "customer") {
      return NextResponse.json(
        { message: "Customer account not found." },
        { status: 401 }
      );
    }

    const orders = await Order.find({
      customerId: customer._id,
    })
      .sort({ createdAt: -1 })
      .select(
        "customer phone address paymentMethod paymentStatus items subtotal deliveryFee total status createdAt"
      )
      .lean();

    const formattedOrders = orders.map((order) => ({
      id: order._id.toString(),
      customer: order.customer,
      phone: order.phone,
      address: order.address,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,

      items: order.items.map((item: OrderItem) => ({
        _id: item.menuItem.toString(),
        name: item.name,
        price: item.price,
        img: item.img || "",
        quantity: item.quantity,
      })),

      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
    }));

    return NextResponse.json(
      { orders: formattedOrders },
      {
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Get customer orders error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve your orders." },
      { status: 500 }
    );
  }
}