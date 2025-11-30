import express from "express";
import { addToCart, getCart, removeFromCart, updateQuantity, clearCart, setCartItems } from "../controllers/cartController.js";
import Cart from "../models/cartModel.js";
// FIX: 'protect' ki jagah 'isAuthenticatedUser' use kiya gaya
import { isAuthenticatedUser } from "../middleware/authMiddleware.js";

const router = express.Router();

// FIX: 'protect' ki jagah 'isAuthenticatedUser' middleware use kiya gaya
router.post("/add", isAuthenticatedUser, addToCart);
router.post("/remove", isAuthenticatedUser, removeFromCart);
router.post("/update-quantity", isAuthenticatedUser, updateQuantity);
router.post("/clear", isAuthenticatedUser, clearCart);
router.post("/set-items", isAuthenticatedUser, setCartItems);

// IMPORTANT: Specific routes must come before parameterized routes
// Route to get cart by userId (from token, not params)
router.get("/get", isAuthenticatedUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await Cart.findOne({ userId }).populate("items.productId");
    if (!cart) {
      return res.status(200).json({ success: true, cart: { items: [], totalPrice: 0 } });
    }
    res.status(200).json({ success: true, cart });
  } catch (error) {
    console.error("❌ Get cart error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch cart" });
  }
});

router.get("/cart/:userId", getCart);
router.get("/:userId", getCart); // Alternative route for compatibility


export default router;