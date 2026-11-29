const jwt = require("jsonwebtoken");

const jwtConfig =
  require("../config/jwt.config");
const User = require("../models/User.model");

const authMiddleware = async (req, res, next) => {
  let decoded;

  try {
    const authHeader =
      req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authorization header missing",
      });
    }

    const token =
      authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token missing",
      });
    }

    decoded = jwt.verify(token, jwtConfig.secret);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }

  const user = await User.findById(decoded.id).select("role status");

  if (!user || user.status !== "ACTIVE") {
    return res.status(401).json({
      success: false,
      message: "User account is inactive or no longer exists",
    });
  }

  req.user = { ...decoded, role: user.role };
  next();
};

module.exports = authMiddleware;