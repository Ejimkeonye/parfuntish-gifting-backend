const express = require("express");
const cors = require("cors");
const { initFirebase } = require("./src/config/firebase");
const authRoutes = require("./src/routes/auth");
const wishlistRoutes = require("./src/routes/wishlists");

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  initFirebase();
}

const app = express();
app.use(cors({ origin: process.env.WEB_URL || true }));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", version: process.env.RENDER_GIT_COMMIT || "local" });
});

app.use("/api/auth", authRoutes);
app.use("/api/wishlists", wishlistRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.code || "INTERNAL_SERVER_ERROR",
    message: err.message || "Unexpected server error",
  });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on port ${port}`));