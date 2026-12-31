import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import connectDB from "@/shared/database/db.connect";
import usermodel from "@/shared/database/model/user.model";
import { Order } from "@/shared/database/model/order.model";
import { verifyToken } from "@/shared/lib/auth";

export async function GET() {
  try {
    // Authenticate the rider.
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in to view available deliveries." },
        { status: 401 }
      );
    }

    const decoded = await verifyToken(token);

    if (
      !decoded?.id ||
      decoded.role !== "rider" ||
      !mongoose.Types.ObjectId.isValid(String(decoded.id))
    ) {
      return NextResponse.json(
        { message: "Only authenticated riders can view deliveries." },
        { status: 403 }
      );
    }

    await connectDB();

    // Confirm that the rider exists and is online.
    const rider = await usermodel
      .findOne({
        _id: decoded.id,
        role: "rider",
      })
      .select("_id name isOnline");

    if (!rider) {
      return NextResponse.json(
        { message: "Rider account not found." },
        { status: 404 }
      );
    }

    if (!rider.isOnline) {
      return NextResponse.json({
        message: "Go online to view available deliveries.",
        orders: [],
      });
    }

    // Only show paid, ready orders without an assigned rider.
    const orders = await Order.find({
      paymentStatus: "paid",
      status: "Ready",
      riderId: null,
    })
      .select(
        "customer phone address instructions items vendorOrders subtotal deliveryFee total status createdAt"
      )
      .populate({
        path: "vendorOrders.vendorId",
        select: "name",
      })
      .sort({ createdAt: 1 })
      .lean();

    return NextResponse.json({
      message: "Available deliveries retrieved successfully.",
      orders: orders.map((order: any) => ({
        id: order._id.toString(),
        customer: order.customer,
        phone: order.phone,
        address: order.address,
        instructions: order.instructions,
        items: order.items,
        vendorOrders: order.vendorOrders,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        status: order.status,
        createdAt: order.createdAt,
      })),
    });
  } catch (error) {
    console.error("Available rider orders error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve available deliveries." },
      { status: 500 }
    );
  }
}
