import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/shared/database/db.connect";
import { Order } from "@/shared/database/model/order.model";
import crypto from "crypto";

export const runtime = "nodejs";

function getEncryptionKey() {
  const secret = process.env.DELIVERY_CREDENTIALS_SECRET;

  if (!secret) {
    throw new Error("DELIVERY_CREDENTIALS_SECRET is not configured.");
  }

  return crypto.createHash("sha256").update(secret).digest();
}

function hashCredential(value: string, key: Buffer) {
  return crypto
    .createHmac("sha256", key)
    .update(value)
    .digest("hex");
}

function encryptCredential(value: string, key: Buffer) {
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

async function ensureDeliveryCredentials(order: any) {
  const key = getEncryptionKey();

  // Do not generate replacement credentials for an existing order.
  if (
    order.deliveryPinHash &&
    order.deliveryQrTokenHash &&
    order.deliveryPinEncrypted &&
    order.deliveryQrTokenEncrypted
  ) {
    return;
  }

  const pin = crypto.randomInt(0, 10000).toString().padStart(4, "0");
  const qrToken = crypto.randomBytes(32).toString("base64url");

  // Only one verification callback can create the credentials.
  await Order.updateOne(
    {
      _id: order._id,
      deliveryPinHash: null,
      deliveryQrTokenHash: null,
    },
    {
      $set: {
        deliveryPinHash: hashCredential(pin, key),
        deliveryQrTokenHash: hashCredential(qrToken, key),
        deliveryPinEncrypted: encryptCredential(pin, key),
        deliveryQrTokenEncrypted: encryptCredential(qrToken, key),
      },
    }
  );

  // Confirm credentials were stored successfully.
  const updatedOrder = await Order.findById(order._id)
    .select(
      "+deliveryPinHash +deliveryQrTokenHash +deliveryPinEncrypted +deliveryQrTokenEncrypted"
    )
    .lean();

  if (
    !updatedOrder?.deliveryPinHash ||
    !updatedOrder?.deliveryQrTokenHash ||
    !updatedOrder?.deliveryPinEncrypted ||
    !updatedOrder?.deliveryQrTokenEncrypted
  ) {
    throw new Error("Unable to generate delivery credentials.");
  }
}

export async function GET(request: NextRequest) {
  const reference =
    request.nextUrl.searchParams.get("reference") ||
    request.nextUrl.searchParams.get("trxref");

  const appUrl = request.nextUrl.origin;

  if (!reference) {
    return NextResponse.redirect(
      new URL("/checkout?payment=missing_reference", appUrl)
    );
  }

  try {
    await connectDB();

    const order = await Order.findOne({
      paymentReference: reference,
    }).select(
      "+deliveryPinHash +deliveryQrTokenHash +deliveryPinEncrypted +deliveryQrTokenEncrypted"
    );

    if (!order) {
      return NextResponse.redirect(
        new URL("/checkout?payment=order_not_found", appUrl)
      );
    }

    // Handle repeated successful Paystack callbacks safely.
    if (order.paymentStatus === "paid") {
      await ensureDeliveryCredentials(order);

      return NextResponse.redirect(
        new URL(
          `/order-confirmation?id=${order._id}&payment=success`,
          appUrl
        )
      );
    }

    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      throw new Error("PAYSTACK_SECRET_KEY is not configured.");
    }

    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const result = await paystackResponse.json();

    if (!paystackResponse.ok || !result.status || !result.data) {
      throw new Error("Unable to verify payment with Paystack.");
    }

    const transaction = result.data;

    const correctAmount =
      Number(transaction.amount) === Math.round(order.total * 100);

    const correctCurrency = transaction.currency === "NGN";
    const correctReference = transaction.reference === reference;

    if (
      transaction.status === "success" &&
      correctAmount &&
      correctCurrency &&
      correctReference
    ) {
      order.paymentStatus = "paid";
      await order.save();

      await ensureDeliveryCredentials(order);

      return NextResponse.redirect(
        new URL(
          `/order-confirmation?id=${order._id}&payment=success`,
          appUrl
        )
      );
    }

    if (transaction.status === "failed") {
      order.paymentStatus = "failed";
      await order.save();
    }

    return NextResponse.redirect(
      new URL(
        `/order-confirmation?id=${order._id}&payment=failed`,
        appUrl
      )
    );
  } catch (error) {
    console.error("Payment verification error:", error);

    return NextResponse.redirect(
      new URL("/checkout?payment=verification_error", appUrl)
    );
  }
}
