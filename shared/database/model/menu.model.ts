import mongoose from "mongoose";

const MenuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    food: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: ["Food", "Drinks", "Fruits", "Proteins"],
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    img: {
      type: String,
      default: "",
    },

    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },

    rating: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export const Menu =
  mongoose.models.Menu || mongoose.model("Menu", MenuSchema);