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

function getEncryptionKey(): Buffer {
  const secret = process.env.DELIVERY_CREDENTIALS_SECRET;

  if (!secret) {
    throw new Error("DELIVERY_CREDENTIALS_SECRET is not configured.");
  }

  return crypto.createHash("sha256").update(secret).digest();
}

function hashCredential(value: string, key: Buffer): string {
  return crypto
    .createHmac("sha256", key)
    .update(value)
    .digest("hex");
}

function encryptCredential(value: string, key: Buffer): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64"),
    authTag.toString("base64"),
    encrypted.toString("base64"),
  ].join(":");
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    // Authenticate the customer.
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

    // Validate item IDs and quantities.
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

    // Fetch trusted menu information from the database.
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

    // Group items by vendor.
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

    const vendorOrders = Array.from(vendorGroups.values()).map((group) => ({
      vendorId: group.vendorId,
      items: group.items,
      subtotal: group.subtotal,
      status: "Pending" as const,
    }));

    // Calculate prices using database values.
    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const deliveryFee = 1000;
    const total = subtotal + deliveryFee;

    // Generate secure delivery credentials.
    const encryptionKey = getEncryptionKey();

    const deliveryPin = crypto
      .randomInt(0, 10000)
      .toString()
      .padStart(4, "0");

    const deliveryQrToken = crypto.randomBytes(32).toString("base64url");

    // Save the order and its credentials in MongoDB.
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
      paymentMethod: "cash",
      paymentStatus: "pending",
      status: "Pending",

      deliveryPinHash: hashCredential(deliveryPin, encryptionKey),
      deliveryQrTokenHash: hashCredential(
        deliveryQrToken,
        encryptionKey
      ),
      deliveryPinEncrypted: encryptCredential(
        deliveryPin,
        encryptionKey
      ),
      deliveryQrTokenEncrypted: encryptCredential(
        deliveryQrToken,
        encryptionKey
      ),
    });

    return NextResponse.json(
      {
        message: "Cash order placed successfully.",
        orderId: order._id.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Cash order creation error:", error);

    return NextResponse.json(
      { message: "Something went wrong while placing your order." },
      { status: 500 }
    );
  }
}
