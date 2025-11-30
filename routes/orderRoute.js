import express from 'express';

// Controller functions ko import karein
import { 
    placeOrder,
    getAllOrders, 
    getSingleOrder, 
    updateOrderStatus 
} from '../controllers/orderController.js'; 

// Middleware (Authentication aur Authorization) ko import karein
// 
// IMPORTANT: Yeh import ab sahi kaam karega kyunki ab authorizeRoles
// authMiddleware.js file se export ho raha hoga.
import { isAuthenticatedUser, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();


// --- User Routes (Authentication required) ---

// Naya Order banane ka route
// POST /api/v1/order/new
router.route("/new").post(isAuthenticatedUser, placeOrder);

// Logged-in user ke saare orders dekhne ka route (My Orders)
// IMPORTANT: This must come BEFORE /:id route to avoid "me" being treated as an ID
// GET /api/v1/order/me
router.route("/me").get(isAuthenticatedUser, getAllOrders);

// Single Order ki detail dekhne ka route
// GET /api/v1/order/:id
router.route("/:id").get(isAuthenticatedUser, getSingleOrder);


// --- Admin Routes (Authentication & Authorization required) ---

// Admin: Saare orders dekhne ka route
// GET /api/v1/order/admin/all
router.route("/admin/all").get(isAuthenticatedUser, authorizeRoles("admin"), getAllOrders);

// Admin: Order status update karne ka route
// PUT /api/v1/order/admin/:id
router.route("/admin/:id")
    .put(isAuthenticatedUser, authorizeRoles("admin"), updateOrderStatus);

export default router;