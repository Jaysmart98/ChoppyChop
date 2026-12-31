
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/shared/database/db.connect";
import { Menu } from "@/shared/database/model/menu.model";
import { Order } from "@/shared/database/model/order.model";
import usermodel from "@/shared/database/model/user.model";
import { verifyToken } from "@/shared/lib/auth";
import mongoose from "mongoose";
import crypto from "crypto";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let createdOrderId: mongoose.Types.ObjectId | null = null;

  try {
    await connectDB();

    // Verify customer authentication
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in to place an order." },
        { status: 401 }
      );
    }

    const decoded = await verifyToken(token);

    if (!decoded || !decoded.id || decoded.role !== "customer") {
      return NextResponse.json(
        { message: "You are not authorized to place this order." },
        { status: 403 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(decoded.id as string)) {
      return NextResponse.json(
        { message: "Invalid customer account." },
        { status: 401 }
      );
    }

    const customer = await usermodel.findById(decoded.id);

    if (!customer || customer.role !== "customer") {
      return NextResponse.json(
        { message: "Customer account not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { address, instructions, items } = body;

    if (
      typeof address !== "string" ||
      !address.trim() ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { message: "Please provide your delivery address and cart items." },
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

    // Validate item IDs and quantities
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
      const newQuantity = (quantities.get(id) || 0) + item.quantity;

      if (newQuantity > 50) {
        return NextResponse.json(
          { message: "The quantity for a meal cannot exceed 50." },
          { status: 400 }
        );
      }

      quantities.set(id, newQuantity);
    }

    // Fetch actual available menu items from the database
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

    // Build trusted order items using database information
    const orderItems = menuItems.map((menuItem) => ({
      menuItem: menuItem._id,
      vendorId: menuItem.vendorId,
      name: menuItem.name,
      price: Number(menuItem.price),
      quantity: quantities.get(menuItem._id.toString())!,
      img: menuItem.img || "",
    }));

    // Group items by vendor
    const vendorGroups = new Map<
      string,
      {
        vendorId: mongoose.Types.ObjectId;
        items: typeof orderItems;
        subtotal: number;
      }
    >();

    for (const item of orderItems) {
      const vendorId = item.vendorId?.toString();

      if (!vendorId || !mongoose.Types.ObjectId.isValid(vendorId)) {
        return NextResponse.json(
          { message: "A meal is linked to an invalid vendor account." },
          { status: 400 }
        );
      }

      const existingGroup = vendorGroups.get(vendorId);

      if (existingGroup) {
        existingGroup.items.push(item);
        existingGroup.subtotal += item.price * item.quantity;
      } else {
        vendorGroups.set(vendorId, {
          vendorId: new mongoose.Types.ObjectId(vendorId),
          items: [item],
          subtotal: item.price * item.quantity,
        });
      }
    }

    // Build separate fulfilment records for each vendor
    const vendorOrders = Array.from(vendorGroups.values()).map((group) => ({
      vendorId: group.vendorId,
      items: group.items,
      subtotal: group.subtotal,
      status: "Pending" as const,
    }));

    // Calculate the customer's single checkout total
    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const deliveryFee = 1000;
    const total = subtotal + deliveryFee;

    const reference = `CC-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

    // Create one parent order containing all vendor fulfilment records
    const order = await Order.create({
      customerId: customer._id,
      customer: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: address.trim(),
      instructions:
        typeof instructions === "string" ? instructions.trim() : "",
      items: orderItems,
      vendorOrders,
      subtotal,
      deliveryFee,
      total,
      paymentMethod: "card",
      paymentStatus: "pending",
      paymentReference: reference,
      status: "Pending",
    });

    createdOrderId = order._id;

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) {
      await Order.findByIdAndDelete(order._id);
      createdOrderId = null;

      return NextResponse.json(
        { message: "The application URL is not configured." },
        { status: 500 }
      );
    }

    // Initialize one Paystack transaction for the entire checkout
    const paystackResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: customer.email,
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
      createdOrderId = null;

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

    // Remove an order if payment initialization failed unexpectedly
    if (createdOrderId) {
      try {
        await Order.findByIdAndDelete(createdOrderId);
      } catch (cleanupError) {
        console.error("Order cleanup error:", cleanupError);
      }
    }

    return NextResponse.json(
      { message: "Something went wrong while starting payment." },
      { status: 500 }
    );
  }
}
