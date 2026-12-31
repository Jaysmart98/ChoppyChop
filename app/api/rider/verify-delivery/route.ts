import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import crypto from "crypto";
import { verifyToken } from "@/shared/lib/auth";
export const runtime = "nodejs";

import connectDB from "@/shared/database/db.connect";
import usermodel from "@/shared/database/model/user.model";
import { Order } from "@/shared/database/model/order.model";

// Verification settings
const MAX_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

// Use the same secret as the payment verification route.
function getEncryptionKey(): Buffer {
  const secret = process.env.DELIVERY_CREDENTIALS_SECRET;

  if (!secret) {
    throw new Error("DELIVERY_CREDENTIALS_SECRET is not configured.");
  }

  return crypto.createHash("sha256").update(secret).digest();
}

// Generate the same HMAC hash used when creating delivery credentials.
function hashCredential(value: string, key: Buffer): string {
  return crypto
    .createHmac("sha256", key)
    .update(value)
    .digest("hex");
}

// Compare hashes without ordinary string comparison.
function safeCompare(a: string, b: string): boolean {
  const first = Buffer.from(a, "hex");
  const second = Buffer.from(b, "hex");

  return (
    first.length === second.length &&
    first.length > 0 &&
    crypto.timingSafeEqual(first, second)
  );
}

async function getAuthenticatedRider() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) return null;

  const decoded = await verifyToken(token);

  if (!decoded || decoded.role !== "rider" || !decoded.id) {
    return null;
  }

  if (!mongoose.Types.ObjectId.isValid(String(decoded.id))) {
    return null;
  }

  await connectDB();

  return usermodel.findOne({
    _id: decoded.id,
    role: "rider",
  });
}

export async function POST(request: NextRequest) {
  try {
    const rider = await getAuthenticatedRider();

    if (!rider) {
      return NextResponse.json(
        { message: "Unauthorized. Rider access required." },
        { status: 401 }
      );
    }

    let body: {
      orderId?: string;
      method?: "pin" | "qr";
      credential?: string;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    const { orderId, method, credential } = body;

    if (
      !orderId ||
      !mongoose.Types.ObjectId.isValid(orderId) ||
      !["pin", "qr"].includes(method || "") ||
      typeof credential !== "string"
    ) {
      return NextResponse.json(
        {
          message:
            "Please provide a valid order ID and verification credential.",
        },
        { status: 400 }
      );
    }

    const submittedCredential = credential.trim();

    if (
      (method === "pin" && !/^\d{4}$/.test(submittedCredential)) ||
      (method === "qr" &&
        (submittedCredential.length < 20 ||
          submittedCredential.length > 200))
    ) {
      return NextResponse.json(
        { message: "Invalid verification credential." },
        { status: 400 }
      );
    }

    const key = getEncryptionKey();

    // Explicitly select fields marked select: false in the Order model.
    const order = await Order.findOne({
      _id: orderId,
      riderId: rider._id,
      status: "On the Way",
    }).select(
      "+deliveryPinHash +deliveryQrTokenHash deliveryVerificationAttempts deliveryVerificationLockedUntil"
    );

    if (!order) {
      return NextResponse.json(
        {
          message:
            "This delivery is unavailable, is not assigned to you, or is not ready for verification.",
        },
        { status: 404 }
      );
    }

    const now = new Date();

    if (
      order.deliveryVerificationLockedUntil &&
      order.deliveryVerificationLockedUntil > now
    ) {
      return NextResponse.json(
        {
          message:
            "Verification is temporarily locked. Please try again after the lockout period.",
        },
        { status: 429 }
      );
    }

    const storedHash =
      method === "pin"
        ? order.deliveryPinHash
        : order.deliveryQrTokenHash;

    if (!storedHash) {
      return NextResponse.json(
        { message: "Delivery verification credentials are unavailable." },
        { status: 500 }
      );
    }

    const submittedHash = hashCredential(submittedCredential, key);
    const isValid = safeCompare(storedHash, submittedHash);

    if (!isValid) {
      // Increment attempts and apply lockout in one atomic operation.
      const failedOrder = await Order.findOneAndUpdate(
        {
          _id: order._id,
          riderId: rider._id,
          status: "On the Way",
          $or: [
            { deliveryVerificationLockedUntil: null },
            { deliveryVerificationLockedUntil: { $exists: false } },
            { deliveryVerificationLockedUntil: { $lte: now } },
          ],
        },
        [
          {
            $set: {
              deliveryVerificationAttempts: {
                $add: [
                  { $ifNull: ["$deliveryVerificationAttempts", 0] },
                  1,
                ],
              },
              deliveryVerificationLockedUntil: {
                $cond: [
                  {
                    $gte: [
                      {
                        $add: [
                          { $ifNull: ["$deliveryVerificationAttempts", 0] },
                          1,
                        ],
                      },
                      MAX_ATTEMPTS,
                    ],
                  },
                  {
                    $add: [
                      "$$NOW",
                      LOCKOUT_MINUTES * 60 * 1000,
                    ],
                  },
                  null,
                ],
              },
            },
          },
        ],
        { new: true }
      ).select(
        "deliveryVerificationAttempts deliveryVerificationLockedUntil"
      );

      if (!failedOrder) {
        return NextResponse.json(
          {
            message:
              "Verification is locked or this delivery is no longer available. Please refresh and check the order.",
          },
          { status: 429 }
        );
      }

      const attempts = failedOrder.deliveryVerificationAttempts || 0;
      const attemptsRemaining = Math.max(0, MAX_ATTEMPTS - attempts);

      return NextResponse.json(
        {
          message:
            attempts >= MAX_ATTEMPTS
              ? "Too many incorrect attempts. Verification is locked for 15 minutes."
              : "Incorrect verification credential. Please try again.",
          attemptsRemaining,
        },
        { status: 400 }
      );
    }

    // Complete delivery only if the order is still assigned, in transit,
    // and has the exact credential hash that was verified.
    const credentialField =
      method === "pin" ? "deliveryPinHash" : "deliveryQrTokenHash";

    const completedOrder = await Order.findOneAndUpdate(
      {
        _id: order._id,
        riderId: rider._id,
        status: "On the Way",
        [credentialField]: storedHash,
        $or: [
          { deliveryVerificationLockedUntil: null },
          { deliveryVerificationLockedUntil: { $exists: false } },
          { deliveryVerificationLockedUntil: { $lte: now } },
        ],
      },
      {
        $set: {
          status: "Delivered",
          deliveryVerifiedAt: now,
          deliveryVerificationMethod: method,
          deliveryVerificationAttempts: 0,
          deliveryVerificationLockedUntil: null,
        },
      },
      { new: true, runValidators: true }
    ).select("_id status deliveryVerifiedAt deliveryVerificationMethod");

    if (!completedOrder) {
      return NextResponse.json(
        {
          message:
            "Delivery could not be completed. Please refresh and check the order status.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Delivery successfully verified and completed.",
      order: {
        id: completedOrder._id.toString(),
        status: completedOrder.status,
        verifiedAt: completedOrder.deliveryVerifiedAt,
        verificationMethod: completedOrder.deliveryVerificationMethod,
      },
    });
  } catch (error) {
    console.error("Delivery verification error:", error);

    return NextResponse.json(
      { message: "Failed to verify delivery. Please try again." },
      { status: 500 }
    );
  }
}
