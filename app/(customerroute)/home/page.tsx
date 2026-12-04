
import connectDB from "@/shared/database/db.connect";
import { Menu } from "@/shared/database/model/menu.model";
import MenuMarketplace from "./MenuMarketplace";

export const dynamic = "force-dynamic";

export default async function HomeDashboard() {
  await connectDB();

  const menuItems = await Menu.find({ isAvailable: true })
    .sort({ createdAt: -1 })
    .lean();

  const products = menuItems.map((item: any) => ({
    _id: item._id.toString(),
    name: item.name,
    food: item.food || "",
    description: item.description || "",
    category: item.category,
    price: Number(item.price),
    img: item.img || "",
    rating: Number(item.rating || 0),
    isAvailable: item.isAvailable,
  }));

  return <MenuMarketplace products={products} />;
}