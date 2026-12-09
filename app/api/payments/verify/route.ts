import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/shared/database/db.connect";
import { Order } from "@/shared/database/model/order.model";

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
    });

    if (!order) {
      return NextResponse.redirect(
        new URL("/checkout?payment=order_not_found", appUrl)
      );
    }

    // If this payment has already been verified, don't process it again.
    if (order.paymentStatus === "paid") {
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

    // Ask Paystack to verify the transaction.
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

    // Confirm that the payment belongs to this order.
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

      return NextResponse.redirect(
        new URL(
          `/order-confirmation?id=${order._id}&payment=success`,
          appUrl
        )
      );
    }

    // Only mark it failed if Paystack confirms that the transaction failed.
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