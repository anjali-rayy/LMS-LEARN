const jwt = require("jsonwebtoken");

const verifyToken = (token, secretKey) => {
  return jwt.verify(token, secretKey);
};

const authenticate = (req, res, next) => {
  console.log("🔍 Auth middleware called for:", req.path); // Debug log
  
  const authHeader = req.headers.authorization;
  console.log("🔑 Auth header:", authHeader ? "Present" : "Missing"); // Debug log

  if (!authHeader) {
    console.log("❌ No auth header found"); // Debug log
    return res.status(401).json({
      success: false,
      message: "User is not authenticated",
    });
  }

  const token = authHeader.split(" ")[1];
  console.log("🎫 Token extracted:", token ? "Yes" : "No"); // Debug log

  try {
    console.log("🔐 JWT_SECRET exists:", !!process.env.JWT_SECRET); // Debug log
    const payload = verifyToken(token, process.env.JWT_SECRET);
    console.log("✅ Token verified successfully for user:", payload._id); // Debug log
    req.user = payload;

    next();
  } catch (e) {
    console.error("❌ Token verification error:", e.message); // Enhanced error log
    return res.status(401).json({
      success: false,
      message: "invalid token",
    });
  }
};

module.exports = authenticate;