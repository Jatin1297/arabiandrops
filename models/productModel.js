import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price6ml: { type: Number, required: true },
    price12ml: { type: Number, required: true },
    category: { type: String, required: true },
    subCategory: { type: String },
    bestseller: { type: Boolean, default: false },
    latest: { type: Boolean, default: false }, // ✅ Added safely
    image: { type: [String], required: true }, // ✅ unchanged
  },
  { timestamps: true }
);

export default mongoose.models.Product || mongoose.model("Product", productSchema);
