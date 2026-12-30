import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const getJwtSecret = () =>
  process.env.JWT_SECRET || "geodrop_dev_fallback_secret";

/**
 * Generates a signed JWT token for a logged-in user.
 */
export function signUserToken(userId) {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: "7d" });
}

/**
 * Requires a valid Bearer token in the Authorization header.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ message: "Please sign in to perform this action." });
    }

    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.userId).select("-passwordHash");

    if (!user) {
      return res.status(401).json({ message: "User account not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired session token." });
  }
}

/**
 * Attaches req.user if a valid token is present, otherwise continues as guest.
 */
export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await User.findById(decoded.userId).select("-passwordHash");
      if (user) {
        req.user = user;
      }
    }
  } catch {
    // Ignore invalid optional tokens and treat request as guest
  }
  next();
}
