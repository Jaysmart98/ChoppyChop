import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { cookies } from "next/headers";
import crypto from "crypto";

import connectDB from "@/shared/database/db.connect";
import { Order } from "@/shared/database/model/order.model";
import usermodel from "@/shared/database/model/user.model";
import { verifyToken } from "@/shared/lib/auth";

// Use the same encryption key derivation as the payment verification route.
function getEncryptionKey() {
  const secret = process.env.DELIVERY_CREDENTIALS_SECRET;

  if (!secret) {
    throw new Error("DELIVERY_CREDENTIALS_SECRET is not configured.");
  }

  return crypto.createHash("sha256").update(secret).digest();
}

// Decrypt values stored as: iv:authTag:ciphertext
function decryptCredential(encryptedValue: string) {
  const key = getEncryptionKey();
  const parts = encryptedValue.split(":");

  if (parts.length !== 3) {
    throw new Error("Invalid encrypted delivery credential.");
  }

  const [ivBase64, authTagBase64, ciphertextBase64] = parts;

  const iv = Buffer.from(ivBase64, "base64");
  const authTag = Buffer.from(authTagBase64, "base64");
  const ciphertext = Buffer.from(ciphertextBase64, "base64");

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify the logged-in customer.
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in to view this order." },
        { status: 401 }
      );
    }

    const decoded = await verifyToken(token);

    if (!decoded?.id || decoded.role !== "customer") {
      return NextResponse.json(
        { message: "You are not authorized to view this order." },
        { status: 403 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(String(decoded.id))) {
      return NextResponse.json(
        { message: "Invalid customer account." },
        { status: 401 }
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

    // Confirm that the customer account still exists.
    const customer = await usermodel
      .findById(decoded.id)
      .select("_id role");

    if (!customer || customer.role !== "customer") {
      return NextResponse.json(
        { message: "Customer account not found." },
        { status: 401 }
      );
    }

    // Retrieve only an order belonging to this customer.
    // Explicitly select the encrypted credentials because they use select: false.
    const order = await Order.findOne({
      _id: id,
      customerId: customer._id,
    })
      .select("+deliveryPinEncrypted +deliveryQrTokenEncrypted")
      .lean();

    if (!order) {
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 }
      );
    }

    // Credentials remain unavailable until the rider is on the way.
    let deliveryCredentials = null;

    if (order.status === "On the Way") {
      if (order.deliveryPinEncrypted && order.deliveryQrTokenEncrypted) {
        deliveryCredentials = {
          pin: decryptCredential(order.deliveryPinEncrypted),
          qrToken: decryptCredential(order.deliveryQrTokenEncrypted),
        };
      }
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

        // Only populated when status is "On the Way".
        deliveryCredentials,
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
