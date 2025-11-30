import Order from "../models/Order.js"; // FIX: File name ko 'orderModel.js' se 'Order.js' kiya gaya
import Cart from "../models/cartModel.js";
import Product from "../models/productModel.js";
import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';

// Utility function to update product stock
const updateProductStock = async (productId, quantity) => {
    const product = await Product.findById(productId);
    if (product) {
        product.countInStock -= quantity;
        await product.save({ validateBeforeSave: false }); 
    }
};

// 1. PLACE ORDER (New Order)
export const placeOrder = asyncHandler(async (req, res) => {
    const { shippingAddress, paymentMethod, tax = 0, shipping = 0, isPaid = true } = req.body;
    
    // Check if user is authenticated
    if (!req.user || !req.user.id) {
        return res.status(401).json({ success: false, message: "User not authenticated. Please login again." });
    }
    
    const userId = req.user.id; // Get userId from authenticated user

    if (!shippingAddress || !paymentMethod) {
        return res.status(400).json({ success: false, message: "Shipping Address and Payment Method are required." });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart || cart.items.length === 0) {
        return res.status(400).json({ success: false, message: "Cart is empty. Cannot place order." });
    }

    const itemsPrice = cart.totalPrice;
    const taxPrice = tax;
    const shippingPrice = shipping;
    const totalPrice = itemsPrice + taxPrice + shippingPrice;

    const newOrder = new Order({
        userId,
        orderItems: cart.items,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        isPaid, 
        paidAt: isPaid ? Date.now() : null,
        orderStatus: 'Processing',
    });

    const createdOrder = await newOrder.save();

    for (const item of cart.items) {
        await updateProductStock(item.productId, item.quantity);
    }

    await Cart.deleteOne({ userId });

    res.status(201).json({ success: true, message: "Order placed successfully! Cart has been cleared.", order: createdOrder });
});


// 2. GET SINGLE ORDER DETAILS
export const getSingleOrder = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ success: false, message: "User not authenticated." });
    }

    // Validate that the ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid order ID format." });
    }

    const order = await Order.findById(req.params.id).populate('userId', 'name email');

    if (!order) {
        res.status(404);
        throw new Error("Order not found");
    }

    if (order.userId._id.toString() !== req.user.id.toString() && req.user.role !== 'admin') {
         res.status(403);
         throw new Error("Not authorized to view this order");
    }

    res.status(200).json({ success: true, order });
});


// 3. GET ALL ORDERS (User My Orders ya Admin View)
export const getAllOrders = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ success: false, message: "User not authenticated." });
    }

    let orders;

    if (req.user.role === 'admin') {
        orders = await Order.find().populate('userId', 'name email');
    } else {
        orders = await Order.find({ userId: req.user.id });
    }
    
    res.status(200).json({ success: true, count: orders.length, orders });
});


// 4. UPDATE ORDER STATUS (Admin Only)
export const updateOrderStatus = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ success: false, message: "User not authenticated." });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
        res.status(404);
        throw new Error("Order not found");
    }
    
    if (order.orderStatus === 'Delivered') {
        return res.status(400).json({ success: false, message: "Order already delivered." });
    }

    order.orderStatus = req.body.status;
    
    if (order.orderStatus === 'Delivered') {
        order.deliveredAt = Date.now();
    }

    await order.save();

    res.status(200).json({ success: true, order });
});