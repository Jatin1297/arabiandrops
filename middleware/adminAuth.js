import jwt from "jsonwebtoken";

const adminAuth = async (req, res, next) => {
  try {
    let token = req.headers.token || req.headers.authorization;

    if (!token) {
      return res.json({ success: false, message: "No token provided!" });
    }

    // Remove "Bearer " prefix if it exists
    if (token.startsWith("Bearer ")) token = token.slice(7);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    console.log("🔑 TOKEN RECEIVED:", token);
    console.log("🧩 DECODED:", decoded);
    console.log("✅ EXPECTED EMAIL:", process.env.ADMIN_EMAIL);

    if (decoded.email !== process.env.ADMIN_EMAIL) {
      return res.json({ success: false, message: "Not Authorized Login Again!" });
    }

    next();
  } catch (error) {
    console.log("AdminAuth error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

export default adminAuth;
