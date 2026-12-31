import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import connectDB from "@/shared/database/db.connect";
import { Order } from "@/shared/database/model/order.model";
import usermodel from "@/shared/database/model/user.model";
import { verifyToken } from "@/shared/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectDB();

    // Authenticate vendor
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in to view your orders." },
        { status: 401 }
      );
    }

    const decoded = await verifyToken(token);

    if (!decoded || !decoded.id || decoded.role !== "vendor") {
      return NextResponse.json(
        { message: "You are not authorized to view these orders." },
        { status: 403 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(String(decoded.id))) {
      return NextResponse.json(
        { message: "Invalid vendor account." },
        { status: 401 }
      );
    }

    const vendor = await usermodel.findOne({
      _id: decoded.id,
      role: "vendor",
    }).select("_id");

    if (!vendor) {
      return NextResponse.json(
        { message: "Vendor account not found." },
        { status: 404 }
      );
    }

    // Find paid parent orders containing this vendor's fulfilment record
    const orders = await Order.find({
      paymentStatus: "paid",
      "vendorOrders.vendorId": vendor._id,
    })
      .sort({ createdAt: -1 })
      .select(
        "customer phone address instructions paymentStatus paymentMethod status vendorOrders createdAt pickedUpAt"
      )
      .lean();

    // Return only this vendor's fulfilment record from each parent order
    const vendorOrders = orders.flatMap((order: any) => {
      const vendorOrder = order.vendorOrders.find(
        (entry: any) =>
          entry.vendorId.toString() === vendor._id.toString()
      );

      if (!vendorOrder) {
        return [];
      }

      return [
        {
          orderId: order._id.toString(),
          vendorOrderId: vendorOrder._id.toString(),

          customer: order.customer,
          phone: order.phone,
          address: order.address,
          instructions: order.instructions,

          paymentStatus: order.paymentStatus,
          paymentMethod: order.paymentMethod,

          // Overall delivery status
          overallOrderStatus: order.status,

          // Actual rider pickup time
          pickedUpAt: order.pickedUpAt || null,

          // Vendor-specific order information
          items: vendorOrder.items.map((item: any) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            img: item.img,
          })),

          subtotal: vendorOrder.subtotal,
          status: vendorOrder.status,
          declineReason: vendorOrder.declineReason,

          createdAt: order.createdAt,
        },
      ];
    });

    return NextResponse.json({
      orders: vendorOrders,
    });
  } catch (error) {
    console.error("Vendor orders retrieval error:", error);

    return NextResponse.json(
      { message: "Something went wrong while retrieving vendor orders." },
      { status: 500 }
    );
  }
}
