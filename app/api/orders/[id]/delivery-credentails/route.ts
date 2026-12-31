import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import crypto from "crypto";
import { cookies } from "next/headers";

import connectDB from "@/shared/database/db.connect";
import { Order } from "@/shared/database/model/order.model";
import { verifyToken } from "@/shared/lib/auth";

export const runtime = "nodejs";

function getEncryptionKey(): Buffer {
  const secret = process.env.DELIVERY_CREDENTIALS_SECRET;

  if (!secret) {
    throw new Error("DELIVERY_CREDENTIALS_SECRET is not configured.");
  }

  return crypto.createHash("sha256").update(secret).digest();
}

// Decrypt values stored as: iv:authTag:ciphertext
function decryptCredential(
  encryptedValue: string,
  key: Buffer
): string {
  const parts = encryptedValue.split(":");

  if (parts.length !== 3) {
    throw new Error("Invalid encrypted delivery credential.");
  }

  const [ivBase64, authTagBase64, encryptedBase64] = parts;

  const iv = Buffer.from(ivBase64, "base64");
  const authTag = Buffer.from(authTagBase64, "base64");
  const encrypted = Buffer.from(encryptedBase64, "base64");

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);

  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]).toString("utf8");
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Authenticate the customer.
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in to view your delivery credentials." },
        { status: 401 }
      );
    }

    const decoded = await verifyToken(token);

    if (
      !decoded?.id ||
      decoded.role !== "customer" ||
      !mongoose.Types.ObjectId.isValid(String(decoded.id))
    ) {
      return NextResponse.json(
        { message: "You are not authorized to access these credentials." },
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

    // Find an order belonging to this customer only.
    const order = await Order.findOne({
      _id: id,
      customerId: decoded.id,
    }).select("+deliveryPinEncrypted +deliveryQrTokenEncrypted");

    if (!order) {
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 }
      );
    }

    // Card orders must be paid.
    // Cash orders may still have pending payment.
    if (
      order.paymentMethod === "card" &&
      order.paymentStatus !== "paid"
    ) {
      return NextResponse.json(
        {
          message:
            "Delivery credentials are not available for this order yet.",
        },
        { status: 403 }
      );
    }

    // Do not expose credentials until the rider is on the way.
    if (order.status !== "On the Way") {
      return NextResponse.json(
        {
          message:
            "Your delivery credentials will be available when your order is on the way.",
        },
        { status: 403 }
      );
    }

    // Do not expose credentials after delivery has been verified.
    if (
      order.deliveryVerifiedAt ||
      !order.deliveryPinEncrypted ||
      !order.deliveryQrTokenEncrypted
    ) {
      return NextResponse.json(
        { message: "Delivery credentials are unavailable." },
        { status: 404 }
      );
    }

    const key = getEncryptionKey();

    const pin = decryptCredential(
      order.deliveryPinEncrypted,
      key
    );

    const qrToken = decryptCredential(
      order.deliveryQrTokenEncrypted,
      key
    );

    return NextResponse.json(
      {
        credentials: {
          pin,
          qrToken,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, private",
        },
      }
    );
  } catch (error) {
    console.error("Delivery credentials error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve delivery credentials." },
      { status: 500 }
    );
  }
}
