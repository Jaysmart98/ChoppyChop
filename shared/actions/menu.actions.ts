"use server";

import { cookies } from "next/headers";
import connectDB from "@/shared/database/db.connect";
import { Menu } from "@/shared/database/model/menu.model";
import { verifyToken } from "@/shared/lib/auth";
import cloudinary from "@/shared/lib/cloudinary";
import { revalidatePath } from "next/cache";

export async function addMenuItem(formData: FormData) {
  // 1. Verify the logged-in vendor
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  const user = await verifyToken(token);

  if (!user || !user.id || user.role !== "vendor") {
    throw new Error("Only authenticated vendors can upload products.");
  }

  // 2. Get product details
  const name = formData.get("name")?.toString().trim();
  const description =
    formData.get("description")?.toString().trim() || "";
  const category = formData.get("category")?.toString();
  const price = Number(formData.get("price"));
  const imageData = formData.get("img")?.toString() || "";

  if (!name || !category || !Number.isFinite(price) || price <= 0) {
    throw new Error("Please provide a valid name, category and price.");
  }

  const allowedCategories = ["Food", "Drinks", "Fruits", "Proteins"];

  if (!allowedCategories.includes(category)) {
    throw new Error("Invalid product category.");
  }

  // 3. Upload the picture to Cloudinary
  let imageUrl = "";

  if (imageData) {
    if (!imageData.startsWith("data:image/")) {
      throw new Error("Please upload a valid image.");
    }

    const uploadResult = await cloudinary.uploader.upload(imageData, {
      folder: "choppychop/products",
      resource_type: "image",
    });

    imageUrl = uploadResult.secure_url;
  }

  // 4. Save product details and image URL in MongoDB
  await connectDB();

  await Menu.create({
    name,
    food: name,
    description,
    category,
    price,
    img: imageUrl,
    vendorId: user.id,
    isAvailable: true,
  });

  // 5. Refresh relevant pages
  revalidatePath("/vendor/menu");
  revalidatePath("/home");

  return { success: true };
}
