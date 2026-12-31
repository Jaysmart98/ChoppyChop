import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import connectDB from "@/shared/database/db.connect";
import usermodel from "@/shared/database/model/user.model";
import { Order } from "@/shared/database/model/order.model";
import { verifyToken } from "@/shared/lib/auth";

async function getAuthenticatedRider() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return null;
  }

  const decoded = await verifyToken(token);

  if (!decoded || decoded.role !== "rider" || !decoded.id) {
    return null;
  }

  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(String(decoded.id))) {
    return null;
  }

  const rider = await usermodel.findOne({
    _id: decoded.id,
    role: "rider",
  });

  return rider;
}

function formatOrder(order: any) {
  if (!order) return null;

  return {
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
    pickedUpAt: order.pickedUpAt,
    createdAt: order.createdAt,
  };
}

// GET: Retrieve the rider's current active delivery.
export async function GET() {
  try {
    const rider = await getAuthenticatedRider();

    if (!rider) {
      return NextResponse.json(
        { message: "Unauthorized. Rider access required." },
        { status: 401 }
      );
    }

    const order = await Order.findOne({
      riderId: rider._id,
      status: {
        $in: ["Rider Assigned", "Picked Up", "On the Way"],
      },
    })
      .select(
        "customer phone address instructions items vendorOrders subtotal deliveryFee total status pickedUpAt createdAt"
      )
      .populate("vendorOrders.vendorId", "name");

    if (!order) {
      return NextResponse.json({
        order: null,
        message: "You don't have an active delivery right now.",
      });
    }

    return NextResponse.json({
      order: formatOrder(order),
    });
  } catch (error) {
    console.error("Get active rider trip error:", error);

    return NextResponse.json(
      { message: "Failed to retrieve active delivery." },
      { status: 500 }
    );
  }
}

// PATCH: Update the rider's delivery progress.
export async function PATCH(request: NextRequest) {
  try {
    const rider = await getAuthenticatedRider();

    if (!rider) {
      return NextResponse.json(
        { message: "Unauthorized. Rider access required." },
        { status: 401 }
      );
    }

    let body: { status?: string };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    const requestedStatus = body.status;

    let currentStatus: string;
    let nextStatus: string;

    if (requestedStatus === "Picked Up") {
      currentStatus = "Rider Assigned";
      nextStatus = "Picked Up";
    } else if (requestedStatus === "On the Way") {
      currentStatus = "Picked Up";
      nextStatus = "On the Way";
    } else {
      return NextResponse.json(
        { message: "Invalid delivery status update." },
        { status: 400 }
      );
    }

    const updateFields: Record<string, any> = {
      status: nextStatus,
    };

    // Record the exact time the rider collects the order.
    if (nextStatus === "Picked Up") {
      updateFields.pickedUpAt = new Date();
    }

    // Only update an order assigned to this rider
    // and currently in the expected status.
    const updatedOrder = await Order.findOneAndUpdate(
      {
        riderId: rider._id,
        status: currentStatus,
      },
      {
        $set: updateFields,
      },
      { new: true, runValidators: true }
    )
      .select(
        "customer phone address instructions items vendorOrders subtotal deliveryFee total status pickedUpAt createdAt"
      )
      .populate("vendorOrders.vendorId", "name");

    if (!updatedOrder) {
      return NextResponse.json(
        {
          message:
            "No active delivery was found for this status update. Refresh and try again.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      message: `Delivery status updated to ${nextStatus}.`,
      order: formatOrder(updatedOrder),
    });
  } catch (error) {
    console.error("Update active rider trip error:", error);

    return NextResponse.json(
      { message: "Failed to update delivery status." },
      { status: 500 }
    );
  }
}
