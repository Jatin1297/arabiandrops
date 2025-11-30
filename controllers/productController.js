import { v2 as cloudinary } from "cloudinary";
import productModel from "../models/productModel.js";

// ADD PRODUCT CONTROLLER
const addProduct = async (req, res) => {
  try {
    console.log("📦 FILES:", req.files);
    console.log("📩 BODY:", req.body);

    const {
      name,
      description,
      price6ml,
      price12ml,
      category,
      subcategory,
      bestseller,
      latest, // ✅ added
    } = req.body;

    console.log("🧾 BODY RECEIVED:", req.body);

    // Ensure all images exist
    if (
      !req.files?.image1 ||
      !req.files?.image2 ||
      !req.files?.image3 ||
      !req.files?.image4
    ) {
      return res.status(400).json({
        success: false,
        message: "All 4 images are required!",
      });
    }

    // Upload images to Cloudinary
    const imageUploadPromises = Object.keys(req.files).map(async (key) => {
      const file = req.files[key][0];
      console.log("☁️ Uploading to Cloudinary:", file.path);
      const upload = await cloudinary.uploader.upload(file.path, {
        folder: "arabianDrops/products",
      });
      console.log("✅ Uploaded:", upload.secure_url);
      return upload.secure_url;
    });

    const imageUrls = await Promise.all(imageUploadPromises);

    // Save product in MongoDB
    const productData = new productModel({
      name,
      description,
      price6ml,
      price12ml,
      category,
      subCategory: subcategory,
      bestseller,
      latest, // ✅ included here
      image: imageUrls,
    });

    await productData.save();

    res.status(201).json({
      success: true,
      message: "Product added successfully with Cloudinary images",
      product: productData,
    });
  } catch (error) {
    console.error("❌ Error adding product:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ✅ Get all products
const getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const query = search
      ? { name: { $regex: search, $options: "i" } }
      : {};

    const totalProducts = await productModel.countDocuments(query);
    const products = await productModel.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      products,
      totalProducts,
      totalPages: Math.ceil(totalProducts / limit),
      currentPage: Number(page),
    });
  } catch (error) {
    console.error("❌ Error in getAllProducts:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const removeProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: "Product ID is required" });
    }

    const product = await productModel.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    await productModel.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("❌ Error deleting product:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const singleProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productModel.findById(id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.status(200).json({ success: true, product });
  } catch (error) {
    console.error("❌ Error fetching single product:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export { getAllProducts, addProduct, removeProduct, singleProduct };
