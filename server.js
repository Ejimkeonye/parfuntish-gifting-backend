const express = require("express");
const cors = require("cors");
const { initializeApp, cert } = require("firebase-admin/app");

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  initializeApp({
    credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)),
  });
}

const app = express();
app.use(cors({ origin: process.env.WEB_URL }));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", version: process.env.RENDER_GIT_COMMIT || "local" });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on port ${port}`));
