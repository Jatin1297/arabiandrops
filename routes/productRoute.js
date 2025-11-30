import express from "express";
import multer from "multer";
import {singleProduct, removeProduct, addProduct, getAllProducts } from "../controllers/productController.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post(
  "/add",
  adminAuth,
  upload.fields([
    { name: "image1", maxCount: 1 },
    { name: "image2", maxCount: 1 },
    { name: "image3", maxCount: 1 },
    { name: "image4", maxCount: 1 },
  ]),
  addProduct
);

// 👇 Ye line ensure karni hai
router.delete("/delete/:id", removeProduct);

router.get("/get/:id", singleProduct);

 // add this
router.get("/get", getAllProducts);

export default router;
