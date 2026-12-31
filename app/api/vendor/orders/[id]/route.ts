import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import connectDB from "@/shared/database/db.connect";
import { Order } from "@/shared/database/model/order.model";
import usermodel from "@/shared/database/model/user.model";
import { verifyToken } from "@/shared/lib/auth";

export const runtime = "nodejs";

const allowedTransitions: Record<string, string[]> = {
  Pending: ["Accepted", "Declined"],
  Accepted: ["Preparing"],
  Preparing: ["Ready"],
};

type VendorStatus = "Pending" | "Accepted" | "Preparing" | "Ready" | "Declined";

function getOverallStatus(statuses: VendorStatus[]): string {
  const activeStatuses = statuses.filter((status) => status !== "Declined");

  if (activeStatuses.length === 0) {
    return "Declined";
  }

  if (activeStatuses.includes("Pending")) {
    return "Pending";
  }

  if (activeStatuses.includes("Preparing")) {
    return "Preparing";
  }

  if (activeStatuses.every((status) => status === "Ready")) {
    return "Ready";
  }

  return "Accepted";
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    // Authenticate vendor
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in to continue." },
        { status: 401 }
      );
    }

    const decoded = await verifyToken(token);

    if (!decoded || !decoded.id || decoded.role !== "vendor") {
      return NextResponse.json(
        { message: "You are not authorized to manage vendor orders." },
        { status: 403 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(decoded.id as string)) {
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

    const { id: orderId } = await params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return NextResponse.json(
        { message: "Invalid order ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { vendorOrderId, status, declineReason } = body;

    if (
      typeof vendorOrderId !== "string" ||
      !mongoose.Types.ObjectId.isValid(vendorOrderId)
    ) {
      return NextResponse.json(
        { message: "A valid vendor order ID is required." },
        { status: 400 }
      );
    }

    const validStatuses = ["Accepted", "Preparing", "Ready", "Declined"];

    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid vendor order status." },
        { status: 400 }
      );
    }

    if (
      status === "Declined" &&
      (typeof declineReason !== "string" || !declineReason.trim())
    ) {
      return NextResponse.json(
        { message: "Please provide a reason for declining the order." },
        { status: 400 }
      );
    }

    // Find the parent order
    const order = await Order.findById(orderId);

    if (!order) {
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 }
      );
    }

    if (order.paymentStatus !== "paid") {
      return NextResponse.json(
        { message: "This order has not been paid for." },
        { status: 400 }
      );
    }

    // Do not allow vendors to change fulfilment after rider collection begins
    const lockedStatuses = [
      "Rider Assigned",
      "Picked Up",
      "On the Way",
      "Delivered",
      "Completed",
    ];

    if (lockedStatuses.includes(order.status)) {
      return NextResponse.json(
        { message: "Vendor updates are no longer allowed for this order." },
        { status: 409 }
      );
    }

    // Locate only this vendor's fulfilment record
    const vendorOrder = order.vendorOrders.find(
      (entry: any) =>
        entry._id.toString() === vendorOrderId &&
        entry.vendorId.toString() === vendor._id.toString()
    );

    if (!vendorOrder) {
      return NextResponse.json(
        { message: "This vendor order was not found in your account." },
        { status: 404 }
      );
    }

    const currentStatus = vendorOrder.status as VendorStatus;
    const nextStatus = status as VendorStatus;

    if (!allowedTransitions[currentStatus]?.includes(nextStatus)) {
      return NextResponse.json(
        {
          message: `You cannot change this vendor order from ${currentStatus} to ${nextStatus}.`,
        },
        { status: 409 }
      );
    }

    // Update only this vendor's fulfilment record
    vendorOrder.status = nextStatus;

    if (nextStatus === "Accepted") {
      vendorOrder.acceptedAt = new Date();
    }

    if (nextStatus === "Ready") {
      vendorOrder.readyAt = new Date();
    }

    if (nextStatus === "Declined") {
      vendorOrder.declineReason = declineReason.trim();
      vendorOrder.declinedAt = new Date();
    }

    // Recalculate the overall order status
    const vendorStatuses = order.vendorOrders.map(
      (entry: any) => entry.status as VendorStatus
    );

    order.status = getOverallStatus(vendorStatuses);

    await order.save();

    return NextResponse.json({
      message: "Vendor order updated successfully.",
      vendorOrder: {
        id: vendorOrder._id,
        status: vendorOrder.status,
        declineReason: vendorOrder.declineReason,
      },
      overallOrderStatus: order.status,
    });
  } catch (error) {
    console.error("Vendor order update error:", error);

    return NextResponse.json(
      { message: "Something went wrong while updating the vendor order." },
      { status: 500 }
    );
  }
}
