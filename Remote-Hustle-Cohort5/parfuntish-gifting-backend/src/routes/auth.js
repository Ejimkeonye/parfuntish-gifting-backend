const express = require("express");
const { getAuth } = require("firebase-admin/auth");
const { FieldValue } = require("firebase-admin/firestore");
const { getDb } = require("../config/firebase");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const db = getDb();
    const userRef = db.collection("users").doc(req.user.uid);
    const snap = await userRef.get();

    if (!snap.exists) {
      const profile = {
        uid: req.user.uid,
        email: req.user.email,
        displayName:
          req.user.name || (req.user.email ? req.user.email.split("@")[0] : "User"),
        handle: null,
        avatarUrl: req.user.picture,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      };
      await userRef.set(profile);
      return res.status(200).json({ data: { id: userRef.id, ...profile } });
    }

    return res.status(200).json({ data: { id: snap.id, ...snap.data() } });
  } catch (err) {
    return next(err);
  }
});

router.patch("/me", requireAuth, async (req, res, next) => {
  try {
    const allowedFields = ["displayName", "handle", "avatarUrl", "phone", "address"];
    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    updates.updatedAt = FieldValue.serverTimestamp();

    const db = getDb();
    const userRef = db.collection("users").doc(req.user.uid);
    await userRef.set(
      {
        uid: req.user.uid,
        email: req.user.email,
        ...updates,
      },
      { merge: true }
    );

    const updated = await userRef.get();
    return res.status(200).json({ data: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return next(err);
  }
});

router.delete("/me", requireAuth, async (req, res, next) => {
  try {
    const db = getDb();
    const uid = req.user.uid;
    const userRef = db.collection("users").doc(uid);
    const snap = await userRef.get();

    if (snap.exists) {
      await userRef.delete();
    }

    try {
      await getAuth().deleteUser(uid);
    } catch (authErr) {
      if (authErr.code !== "auth/user-not-found") {
        throw authErr;
      }
    }

    return res.status(200).json({
      data: {
        uid,
        deleted: true,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;