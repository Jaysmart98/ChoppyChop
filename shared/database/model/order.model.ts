import mongoose from "mongoose";

// Individual food items
const OrderItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Menu",
      required: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    img: { type: String, default: "" },
  },
  { _id: false }
);

// Each vendor manages only their own portion of the checkout
const VendorOrderSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    items: {
      type: [OrderItemSchema],
      required: true,
      validate: {
        validator: (items: unknown[]) => items.length > 0,
        message: "A vendor order must contain at least one item.",
      },
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Accepted",
        "Preparing",
        "Ready",
        "Declined",
      ],
      default: "Pending",
    },

    declineReason: {
      type: String,
      default: "",
    },

    acceptedAt: {
      type: Date,
      default: null,
    },

    readyAt: {
      type: Date,
      default: null,
    },

    declinedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Main customer checkout order
const OrderSchema = new mongoose.Schema(
  {
    // Customer who placed the order
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },

    customer: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    instructions: { type: String, default: "" },

    // All items in the customer's checkout
    items: {
      type: [OrderItemSchema],
      required: true,
      validate: {
        validator: (items: unknown[]) => items.length > 0,
        message: "An order must contain at least one item.",
      },
    },

    // Separate fulfilment records for each vendor
    vendorOrders: {
      type: [VendorOrderSchema],
      default: [],
    },

    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },

    // Payment information
    paymentMethod: {
      type: String,
      enum: ["cash", "card"],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },

    paymentReference: {
      type: String,
      unique: true,
      sparse: true,
    },

    // Overall order and delivery progress
    status: {
      type: String,
      enum: [
        "Pending",
        "Accepted",
        "Preparing",
        "Ready",
        "Rider Assigned",
        "Picked Up",
        "On the Way",
        "Delivered",
        "Completed",
        "Declined",
      ],
      default: "Pending",
      index: true,
    },

    // Rider assigned to the entire customer order
    riderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      default: null,
      index: true,
    },

    // Delivery verification hashes
    deliveryPinHash: {
      type: String,
      default: null,
      select: false,
    },

    deliveryQrTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    // Encrypted credentials for customer retrieval
    deliveryPinEncrypted: {
      type: String,
      default: null,
      select: false,
    },

    deliveryQrTokenEncrypted: {
      type: String,
      default: null,
      select: false,
    },

    // Delivery verification record
    deliveryVerifiedAt: {
      type: Date,
      default: null,
    },

    // Date and time the rider collected the order
      pickedUpAt: {
        type: Date,
        default: null,
      },

    deliveryVerificationMethod: {
      type: String,
      enum: ["pin", "qr", null],
      default: null,
    },

    deliveryVerificationAttempts: {
      type: Number,
      default: 0,
    },

    deliveryVerificationLockedUntil: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export const Order =
  mongoose.models.Order || mongoose.model("Order", OrderSchema);
