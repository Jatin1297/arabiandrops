import Cart from "../models/cartModel.js";
import Product from "../models/productModel.js";

// ✅ Add item to cart
export const addToCart = async (req, res) => {
  try {
    console.log("🛒 [ADD TO CART API HIT]");
    const { userId, productId, quantity = 1, size } = req.body;

    if (!userId || !productId)
      return res.status(400).json({ success: false, message: "User ID and Product ID are required" });

    const product = await Product.findById(productId);
    if (!product)
      return res.status(404).json({ success: false, message: "Product not found" });

    // ✅ Determine size & price
    let selectedSize = size || "6ml";
    let selectedPrice =
      selectedSize === "12ml" ? product.price12ml : product.price6ml;

    if (!selectedPrice)
      return res.status(400).json({ success: false, message: "Price not available for selected size" });

    // ✅ Find or create cart
    let cart = await Cart.findOne({ userId });
    if (!cart) cart = new Cart({ userId, items: [], totalPrice: 0 });

    // ✅ Check if item with same product+size exists
    const existingItem = cart.items.find(
      (i) => i.productId.toString() === productId && i.size === selectedSize
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        productId,
        name: product.name,
        category: product.category,
        subCategory: product.subCategory,
        size: selectedSize,
        price: selectedPrice,
        quantity,
      });
    }

    // ✅ Recalculate total
    cart.totalPrice = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    await cart.save();
    res.status(200).json({ success: true, message: "Item added to cart", cart });
  } catch (error) {
    console.error("❌ Add to cart error:", error);
    res.status(500).json({ success: false, message: "Failed to add item", error });
  }
};

// ✅ Get user cart
export const getCart = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId)
      return res.status(400).json({ success: false, message: "User ID required" });

    const cart = await Cart.findOne({ userId }).populate("items.productId");

    if (!cart)
      return res.status(200).json({ success: true, cart: { items: [], totalPrice: 0 } });

    res.status(200).json({ success: true, cart });
  } catch (error) {
    console.error("❌ Get cart error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch cart" });
  }
};

// ✅ Remove item from cart
export const removeFromCart = async (req, res) => {
  try {
    const { userId, productId, size } = req.body;
    if (!userId || !productId)
      return res.status(400).json({ success: false, message: "User ID and Product ID are required" });

    const cart = await Cart.findOne({ userId });
    if (!cart)
      return res.status(404).json({ success: false, message: "Cart not found" });

    cart.items = cart.items.filter(
      (i) => !(i.productId.toString() === productId && i.size === size)
    );

    cart.totalPrice = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    await cart.save();

    res.status(200).json({ success: true, message: "Item removed", cart });
  } catch (error) {
    console.error("❌ Remove cart error:", error);
    res.status(500).json({ success: false, message: "Failed to remove item" });
  }
};

// ✅ Update item quantity
export const updateQuantity = async (req, res) => {
  try {
    const { userId, productId, size, quantity } = req.body;

    if (!userId || !productId || !size)
      return res.status(400).json({ success: false, message: "User ID, Product ID, and Size are required" });

    const cart = await Cart.findOne({ userId });
    if (!cart)
      return res.status(404).json({ success: false, message: "Cart not found" });

    const item = cart.items.find(
      (i) => i.productId.toString() === productId && i.size === size
    );
    if (!item)
      return res.status(404).json({ success: false, message: "Item not found in cart" });

    item.quantity = Math.max(1, quantity);
    cart.totalPrice = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    await cart.save();
    res.status(200).json({ success: true, message: "Quantity updated", cart });
  } catch (error) {
    console.error("❌ Update quantity error:", error);
    res.status(500).json({ success: false, message: "Failed to update quantity" });
  }
};

// ✅ Clear entire cart
export const clearCart = async (req, res) => {
  try {
    // Get userId from authenticated user (not from body for security)
    const userId = req.user?.id;
    if (!userId)
      return res.status(401).json({ success: false, message: "User not authenticated" });

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(200).json({ success: true, message: "Cart already empty", cart: { items: [], totalPrice: 0 } });
    }

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    res.status(200).json({ success: true, message: "Cart cleared", cart });
  } catch (error) {
    console.error("❌ Clear cart error:", error);
    res.status(500).json({ success: false, message: "Failed to clear cart" });
  }
};

// ✅ Set cart items (replaces entire cart)
export const setCartItems = async (req, res) => {
  try {
    // Get userId from authenticated user (not from body for security)
    const userId = req.user?.id;
    const { items } = req.body;
    
    if (!userId)
      return res.status(401).json({ success: false, message: "User not authenticated" });
    
    if (!Array.isArray(items))
      return res.status(400).json({ success: false, message: "Items array is required" });

    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [], totalPrice: 0 });
    }

    // Validate and prepare items
    const validatedItems = [];
    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity <= 0) continue;
      
      const product = await Product.findById(item.productId);
      if (!product) continue;

      const selectedPrice = item.size === "12ml" ? product.price12ml : product.price6ml;
      if (!selectedPrice) continue;

      validatedItems.push({
        productId: item.productId,
        name: product.name,
        category: product.category,
        subCategory: product.subCategory,
        size: item.size || "6ml",
        price: selectedPrice,
        quantity: item.quantity,
      });
    }

    // Replace entire cart with validated items
    cart.items = validatedItems;
    cart.totalPrice = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    await cart.save();

    res.status(200).json({ success: true, message: "Cart items set", cart });
  } catch (error) {
    console.error("❌ Set cart items error:", error);
    res.status(500).json({ success: false, message: "Failed to set cart items" });
  }
};
