// Yeh file users ko authenticate aur authorize karne ke liye hai.
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js'; 
import asyncHandler from 'express-async-handler'; 

// 1. JWT verification se user ko authenticate karta hai
// Export kiya gaya function
export const isAuthenticatedUser = asyncHandler(async (req, res, next) => {
    // Pehle cookies se try karein
    let token = req.cookies.token;

    // Agar cookie mein nahi mila, toh Authorization header (Bearer token) se try karein
    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        // "Bearer <token>" se token nikalna
        token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
        // Agar token abhi bhi nahi mila toh
        res.status(401);
        throw new Error('Please login to access this resource');
    }

    // Token ko verify karein
    // Agar JWT_SECRET defined nahi hai, toh yeh code yahan crash ho sakta hai. 
    // Isliye .env file mein JWT_SECRET ko define karna zaroori hai.
    const decoded = jwt.verify(token, process.env.JWT_SECRET); 

    // Check if this is an admin token (admin login uses email in token)
    if (decoded.email && decoded.email === process.env.ADMIN_EMAIL) {
        // Create a virtual admin user object
        req.user = {
            id: 'admin',
            _id: 'admin',
            email: decoded.email,
            role: 'admin',
            name: 'Admin'
        };
    } else {
        // Regular user token - Token ke data (jaise user ID) se database se user ki details fetch karein
        // NOTE: Token mein userId field hai (userController.js line 40 dekho)
        // Aur us user object ko request object mein attach kar dein
        const userId = decoded.userId || decoded.id; // Support both userId and id for compatibility
        
        if (!userId) {
            res.status(401);
            throw new Error('Invalid token format. User ID not found.');
        }
        
        req.user = await User.findById(userId).select('-password');

        // Check if user exists
        if (!req.user) {
            res.status(401);
            throw new Error('User not found. Token is invalid.');
        }
    }

    // Agle middleware ya route function ki taraf badhe
    next();
});

// 2. Role check karke user ko authorize karta hai
// Export kiya gaya function
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        // Agar user ka role (jo isAuthenticatedUser ne req.user mein set kiya tha) 
        // allowed roles mein nahi hai, toh access deny karein.
        if (!roles.includes(req.user.role)) {
            res.status(403); // Forbidden
            // Message mein bataein ki kis role ko access allowed hai
            throw new Error(`Role: (${req.user.role}) is not allowed to access this resource`);
        }

        // Agar role allowed hai, toh aage badhe
        next();
    };
};