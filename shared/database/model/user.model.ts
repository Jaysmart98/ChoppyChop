import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    role: {
      type: String,
      enum: ["customer", "vendor", "rider", "admin"],
      default: "customer",
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    // Rider availability
    isOnline: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const usermodel =
  mongoose.models.user || mongoose.model("user", userSchema);

export default usermodel;
