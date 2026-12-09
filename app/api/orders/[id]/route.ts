import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/shared/database/db.connect";
import { Order } from "@/shared/database/model/order.model";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid order ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findById(id).lean();

    if (!order) {
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      order: {
        id: order._id.toString(),
        customer: order.customer,
        email: order.email,
        phone: order.phone,
        address: order.address,
        instructions: order.instructions,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        items: order.items.map((item: any) => ({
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
      },
    });
  } catch (error) {
    console.error("Get order error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve this order." },
      { status: 500 }
    );
  }
}
