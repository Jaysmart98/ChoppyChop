import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import connectDB from "@/shared/database/db.connect";
import usermodel from "@/shared/database/model/user.model";
import { verifyToken } from "@/shared/lib/auth";

export async function PATCH(request: NextRequest) {
  try {
    // Authenticate the rider.
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in to continue." },
        { status: 401 }
      );
    }

    const decoded = await verifyToken(token);

    if (
      !decoded?.id ||
      decoded.role !== "rider" ||
      !mongoose.Types.ObjectId.isValid(String(decoded.id))
    ) {
      return NextResponse.json(
        { message: "Only authenticated riders can change availability." },
        { status: 403 }
      );
    }

    // Validate the requested availability.
    const body = await request.json();

    if (typeof body.isOnline !== "boolean") {
      return NextResponse.json(
        { message: "isOnline must be true or false." },
        { status: 400 }
      );
    }

    await connectDB();

    // Confirm the rider account exists.
    const rider = await usermodel.findOneAndUpdate(
      {
        _id: decoded.id,
        role: "rider",
      },
      {
        $set: { isOnline: body.isOnline },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("_id name isOnline");

    if (!rider) {
      return NextResponse.json(
        { message: "Rider account not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: rider.isOnline
        ? "You are now online."
        : "You are now offline.",
      rider: {
        id: rider._id.toString(),
        name: rider.name,
        isOnline: rider.isOnline,
      },
    });
  } catch (error) {
    console.error("Rider availability error:", error);

    return NextResponse.json(
      { message: "Unable to update rider availability." },
      { status: 500 }
    );
  }
}

// Retrieve the rider's current availability.
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in to continue." },
        { status: 401 }
      );
    }

    const decoded = await verifyToken(token);

    if (
      !decoded?.id ||
      decoded.role !== "rider" ||
      !mongoose.Types.ObjectId.isValid(String(decoded.id))
    ) {
      return NextResponse.json(
        { message: "Only authenticated riders can view this information." },
        { status: 403 }
      );
    }

    await connectDB();

    const rider = await usermodel
      .findOne({ _id: decoded.id, role: "rider" })
      .select("_id name isOnline");

    if (!rider) {
      return NextResponse.json(
        { message: "Rider account not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      rider: {
        id: rider._id.toString(),
        name: rider.name,
        isOnline: rider.isOnline,
      },
    });
  } catch (error) {
    console.error("Get rider availability error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve rider availability." },
      { status: 500 }
    );
  }
}
