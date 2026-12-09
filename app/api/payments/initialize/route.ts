import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/shared/database/db.connect";
import { Menu } from "@/shared/database/model/menu.model";
import { Order } from "@/shared/database/model/order.model";
import mongoose from "mongoose";
import crypto from "crypto";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { fullName, email, phone, address, instructions, items } = body;

    if (
      !fullName?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !address?.trim() ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { message: "Please provide all required checkout details." },
        { status: 400 }
      );
    }

    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json(
        { message: "Paystack is not configured on the server." },
        { status: 500 }
      );
    }

    // Validate item IDs and quantities before querying MongoDB.
    const quantities = new Map<string, number>();

    for (const item of items) {
      if (
        !item?._id ||
        !mongoose.Types.ObjectId.isValid(item._id) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 50
      ) {
        return NextResponse.json(
          { message: "One or more cart items are invalid." },
          { status: 400 }
        );
      }

      const id = item._id.toString();
      quantities.set(id, (quantities.get(id) || 0) + item.quantity);
    }

    const menuItems = await Menu.find({
      _id: { $in: [...quantities.keys()] },
      isAvailable: true,
    }).lean();

    if (menuItems.length !== quantities.size) {
      return NextResponse.json(
        { message: "Some meals are unavailable. Please refresh your cart." },
        { status: 400 }
      );
    }

    const orderItems = menuItems.map((menuItem) => ({
      menuItem: menuItem._id,
      vendorId: menuItem.vendorId,
      name: menuItem.name,
      price: Number(menuItem.price),
      quantity: quantities.get(menuItem._id.toString())!,
      img: menuItem.img || "",
    }));

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const deliveryFee = 1000;
    const total = subtotal + deliveryFee;
    const reference = `CC-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

    const order = await Order.create({
      customer: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      address: address.trim(),
      instructions: instructions?.trim() || "",
      items: orderItems,
      subtotal,
      deliveryFee,
      total,
      paymentMethod: "card",
      paymentStatus: "pending",
      paymentReference: reference,
      status: "Pending",
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) {
      await Order.findByIdAndDelete(order._id);
      return NextResponse.json(
        { message: "The application URL is not configured." },
        { status: 500 }
      );
    }

    const paystackResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          amount: Math.round(total * 100),
          currency: "NGN",
          reference,
          callback_url: `${appUrl}/api/payments/verify`,
          metadata: {
            orderId: order._id.toString(),
          },
        }),
      }
    );

    const paymentData = await paystackResponse.json();

    if (!paystackResponse.ok || !paymentData.status) {
      await Order.findByIdAndDelete(order._id);

      return NextResponse.json(
        { message: paymentData.message || "Unable to start payment." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      authorizationUrl: paymentData.data.authorization_url,
      reference,
    });
  } catch (error) {
    console.error("Paystack initialization error:", error);

    return NextResponse.json(
      { message: "Something went wrong while starting payment." },
      { status: 500 }
    );
  }
}
