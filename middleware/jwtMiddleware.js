const jwt = require("jsonwebtoken");

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

/**
 * Verifies the JWT cookie and validates the double-submit CSRF token on state-changing requests.
 */
// 🔖 [VIDEO: JWT verification and CSRF check with req.user]
const jwtMiddleware = (req, res, next) => {
  const token = req.cookies?.jwt;

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

    if (!SAFE_METHODS.includes(req.method)) {
      // Fall back to req.get() because node-mocks-http preserves header casing on direct assignments
      const clientCsrfToken =
        req.headers?.["x-csrf-token"] ||
        req.headers?.["X-CSRF-TOKEN"] ||
        req.get?.("X-CSRF-TOKEN") ||
        req.get?.("x-csrf-token");

      if (!clientCsrfToken || clientCsrfToken !== decodedToken.csrfToken) {
        return res
          .status(401)
          .json({ message: "Invalid or missing CSRF token" });
      }
    }

    req.user = { id: decodedToken.id };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = jwtMiddleware;
