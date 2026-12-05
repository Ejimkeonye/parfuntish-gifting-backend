const { getAuthService } = require("../config/firebase");

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Missing or invalid Authorization Bearer token",
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Empty Bearer token",
      });
    }

    const decoded = await getAuthService().verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email || null,
      name: decoded.name || null,
      picture: decoded.picture || null,
    };

    return next();
  } catch (err) {
    return res.status(401).json({
      error: "INVALID_TOKEN",
      message: "Token verification failed",
    });
  }
}

module.exports = { requireAuth };