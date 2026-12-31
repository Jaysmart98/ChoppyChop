import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import connectDB from "@/shared/database/db.connect";
import usermodel from "@/shared/database/model/user.model";
import { Order } from "@/shared/database/model/order.model";
import { verifyToken } from "@/shared/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Authenticate the rider.
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in to accept deliveries." },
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
        { message: "Only authenticated riders can accept deliveries." },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid order ID." },
        { status: 400 }
      );
    }

    await connectDB();

    // Confirm the rider exists and is online.
    const rider = await usermodel.findOne({
      _id: decoded.id,
      role: "rider",
      isOnline: true,
    });

    if (!rider) {
      return NextResponse.json(
        { message: "Your rider account must be online to accept deliveries." },
        { status: 403 }
      );
    }

    // Check whether this rider already has an active delivery.
    const existingTrip = await Order.findOne({
      riderId: rider._id,
      status: {
        $in: ["Rider Assigned", "Picked Up", "On the Way"],
      },
    }).select("_id");

    if (existingTrip) {
      return NextResponse.json(
        { message: "Complete your current delivery before accepting another." },
        { status: 409 }
      );
    }

    // Atomically assign the order to this rider.
    const assignedOrder = await Order.findOneAndUpdate(
      {
        _id: id,
        paymentStatus: "paid",
        status: "Ready",
        riderId: null,
      },
      {
        $set: {
          riderId: rider._id,
          status: "Rider Assigned",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select(
      "_id customer phone address instructions items vendorOrders subtotal deliveryFee total status riderId createdAt"
    );

    if (!assignedOrder) {
      return NextResponse.json(
        {
          message:
            "This delivery is no longer available. Another rider may have accepted it.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      message: "Delivery accepted successfully.",
      order: {
        id: assignedOrder._id.toString(),
        customer: assignedOrder.customer,
        phone: assignedOrder.phone,
        address: assignedOrder.address,
        instructions: assignedOrder.instructions,
        items: assignedOrder.items,
        vendorOrders: assignedOrder.vendorOrders,
        subtotal: assignedOrder.subtotal,
        deliveryFee: assignedOrder.deliveryFee,
        total: assignedOrder.total,
        status: assignedOrder.status,
        createdAt: assignedOrder.createdAt,
      },
    });
  } catch (error) {
    console.error("Accept rider delivery error:", error);

    return NextResponse.json(
      { message: "Unable to accept this delivery." },
      { status: 500 }
    );
  }
}
