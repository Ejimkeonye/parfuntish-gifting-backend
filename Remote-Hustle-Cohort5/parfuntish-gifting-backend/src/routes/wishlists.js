const crypto = require("crypto");
const express = require("express");
const { FieldValue } = require("firebase-admin/firestore");
const { getDb } = require("../config/firebase");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const ALLOWED_VISIBILITY = new Set(["PUBLIC", "UNLISTED", "PRIVATE", "FRIENDS", "GROUP"]);

function generateShareCode() {
  return crypto.randomBytes(6).toString("hex");
}

// Create a wishlist (authenticated owner)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const {
      title,
      occasion,
      category,
      eventDate,
      deliveryAddress,
      apartmentSuite,
      note,
      visibility,
    } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "Wishlist title is required",
      });
    }

    const normalizedVisibility = ALLOWED_VISIBILITY.has(visibility) ? visibility : "UNLISTED";
    const shareCode = generateShareCode();
    const db = getDb();

    const docData = {
      ownerId: req.user.uid,
      title: title.trim(),
      occasion: occasion || category || "General",
      category: category || occasion || "General",
      eventDate: eventDate || null,
      deliveryAddress: deliveryAddress || null,
      apartmentSuite: apartmentSuite || null,
      note: note || null,
      visibility: normalizedVisibility,
      shareCode,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection("wishlists").add(docData);
    const created = await docRef.get();

    return res.status(201).json({
      data: {
        id: created.id,
        ...created.data(),
        items: [],
      },
    });
  } catch (err) {
    return next(err);
  }
});

// List wishlists owned by the authenticated user
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const db = getDb();
    const snap = await db
      .collection("wishlists")
      .where("ownerId", "==", req.user.uid)
      .orderBy("createdAt", "desc")
      .get();

    const wishlists = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return res.status(200).json({ data: wishlists });
  } catch (err) {
    return next(err);
  }
});

// List public wishlists (optional ?category= and ?q= search filters)
router.get("/public", async (req, res, next) => {
  try {
    const db = getDb();
    const category =
      typeof req.query.category === "string" && req.query.category.trim()
        ? req.query.category.trim()
        : null;
    const search =
      typeof req.query.q === "string" && req.query.q.trim()
        ? req.query.q.trim().toLowerCase()
        : null;

    let query = db
      .collection("wishlists")
      .where("visibility", "==", "PUBLIC")
      .orderBy("createdAt", "desc");

    if (category) {
      query = query.where("category", "==", category);
    }

    const snap = await query.get();
    let wishlists = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    if (search) {
      wishlists = wishlists.filter((item) => {
        const title = String(item.title || "").toLowerCase();
        const occasion = String(item.occasion || "").toLowerCase();
        const note = String(item.note || "").toLowerCase();
        return title.includes(search) || occasion.includes(search) || note.includes(search);
      });
    }

    return res.status(200).json({ data: wishlists });
  } catch (err) {
    return next(err);
  }
});

// Get shared wishlist by shareCode (public/unlisted/shared link access)
router.get("/share/:shareCode", async (req, res, next) => {
  try {
    const db = getDb();
    const snap = await db
      .collection("wishlists")
      .where("shareCode", "==", req.params.shareCode)
      .limit(1)
      .get();

    if (snap.empty) {
      return res.status(404).json({
        error: "NOT_FOUND",
        message: "Shared wishlist not found",
      });
    }

    const doc = snap.docs[0];
    const wishlistData = doc.data();

    if (wishlistData.visibility === "PRIVATE") {
      return res.status(403).json({
        error: "FORBIDDEN",
        message: "This wishlist is private",
      });
    }

    const itemsSnap = await doc.ref.collection("items").orderBy("createdAt", "asc").get();
    const items = itemsSnap.docs.map((itemDoc) => ({ id: itemDoc.id, ...itemDoc.data() }));

    return res.status(200).json({
      data: {
        id: doc.id,
        ...wishlistData,
        items,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// Get wishlist by ID (owner can view any; non-owners can view non-PRIVATE)
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const db = getDb();
    const docRef = db.collection("wishlists").doc(req.params.id);
    const snap = await docRef.get();

    if (!snap.exists) {
      return res.status(404).json({
        error: "NOT_FOUND",
        message: "Wishlist not found",
      });
    }

    const data = snap.data();
    const isOwner = data.ownerId === req.user.uid;
    if (!isOwner && data.visibility === "PRIVATE") {
      return res.status(403).json({
        error: "FORBIDDEN",
        message: "Not authorized to view this wishlist",
      });
    }

    const itemsSnap = await docRef.collection("items").orderBy("createdAt", "asc").get();
    const items = itemsSnap.docs.map((itemDoc) => ({ id: itemDoc.id, ...itemDoc.data() }));

    return res.status(200).json({
      data: {
        id: snap.id,
        ...data,
        items,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// Update wishlist (owner only)
router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const db = getDb();
    const docRef = db.collection("wishlists").doc(req.params.id);
    const snap = await docRef.get();

    if (!snap.exists) {
      return res.status(404).json({
        error: "NOT_FOUND",
        message: "Wishlist not found",
      });
    }

    if (snap.data().ownerId !== req.user.uid) {
      return res.status(403).json({
        error: "FORBIDDEN",
        message: "Only the wishlist owner can update this wishlist",
      });
    }

    const editable = [
      "title",
      "occasion",
      "category",
      "eventDate",
      "deliveryAddress",
      "apartmentSuite",
      "note",
      "visibility",
    ];
    const updates = {};

    for (const field of editable) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        if (field === "visibility" && !ALLOWED_VISIBILITY.has(req.body.visibility)) {
          return res.status(400).json({
            error: "VALIDATION_ERROR",
            message: "Invalid visibility value",
          });
        }
        updates[field] = req.body[field];
      }
    }

    updates.updatedAt = FieldValue.serverTimestamp();
    await docRef.update(updates);

    const updated = await docRef.get();
    return res.status(200).json({ data: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return next(err);
  }
});

// Delete wishlist and any nested items (owner only)
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const db = getDb();
    const docRef = db.collection("wishlists").doc(req.params.id);
    const snap = await docRef.get();

    if (!snap.exists) {
      return res.status(404).json({
        error: "NOT_FOUND",
        message: "Wishlist not found",
      });
    }

    if (snap.data().ownerId !== req.user.uid) {
      return res.status(403).json({
        error: "FORBIDDEN",
        message: "Only the wishlist owner can delete this wishlist",
      });
    }

    const itemsSnap = await docRef.collection("items").get();
    if (!itemsSnap.empty) {
      const batch = db.batch();
      for (const itemDoc of itemsSnap.docs) {
        batch.delete(itemDoc.ref);
      }
      await batch.commit();
    }

    await docRef.delete();
    return res.status(200).json({ data: { id: req.params.id, deleted: true } });
  } catch (err) {
    return next(err);
  }
});

// Add a gift item to a wishlist (owner only)
router.post("/:id/items", requireAuth, async (req, res, next) => {
  try {
    const { name, description, category, targetAmountKobo, quantity, imageUrl, allowGroupFunding } =
      req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "Item name is required",
      });
    }

    const db = getDb();
    const wishlistRef = db.collection("wishlists").doc(req.params.id);
    const wishlistSnap = await wishlistRef.get();

    if (!wishlistSnap.exists) {
      return res.status(404).json({
        error: "NOT_FOUND",
        message: "Wishlist not found",
      });
    }

    if (wishlistSnap.data().ownerId !== req.user.uid) {
      return res.status(403).json({
        error: "FORBIDDEN",
        message: "Only the wishlist owner can add items",
      });
    }

    const itemData = {
      wishlistId: wishlistRef.id,
      name: name.trim(),
      description: description || null,
      category: category || wishlistSnap.data().category || "General",
      targetAmountKobo: Number(targetAmountKobo || 0),
      contributedAmountKobo: 0,
      quantity: Number(quantity || 1),
      imageUrl: imageUrl || null,
      allowGroupFunding: Boolean(allowGroupFunding ?? true),
      status: "OPEN",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    const itemRef = await wishlistRef.collection("items").add(itemData);
    const createdItem = await itemRef.get();

    return res.status(201).json({
      data: {
        id: createdItem.id,
        ...createdItem.data(),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// Update a gift item on a wishlist (owner only)
router.patch("/:id/items/:itemId", requireAuth, async (req, res, next) => {
  try {
    const db = getDb();
    const wishlistRef = db.collection("wishlists").doc(req.params.id);
    const wishlistSnap = await wishlistRef.get();

    if (!wishlistSnap.exists) {
      return res.status(404).json({
        error: "NOT_FOUND",
        message: "Wishlist not found",
      });
    }

    if (wishlistSnap.data().ownerId !== req.user.uid) {
      return res.status(403).json({
        error: "FORBIDDEN",
        message: "Only the wishlist owner can update items",
      });
    }

    const itemRef = wishlistRef.collection("items").doc(req.params.itemId);
    const itemSnap = await itemRef.get();

    if (!itemSnap.exists) {
      return res.status(404).json({
        error: "NOT_FOUND",
        message: "Wishlist item not found",
      });
    }

    const updates = {};

    if (Object.prototype.hasOwnProperty.call(req.body, "name")) {
      if (!req.body.name || typeof req.body.name !== "string" || !req.body.name.trim()) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          message: "Item name cannot be empty",
        });
      }
      updates.name = req.body.name.trim();
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "description")) {
      updates.description = req.body.description;
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "category")) {
      updates.category = req.body.category;
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "targetAmountKobo")) {
      const amount = Number(req.body.targetAmountKobo);
      if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          message: "targetAmountKobo must be a non-negative number",
        });
      }
      updates.targetAmountKobo = amount;
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "quantity")) {
      const qty = Number(req.body.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          message: "quantity must be an integer of at least 1",
        });
      }
      updates.quantity = qty;
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "imageUrl")) {
      updates.imageUrl = req.body.imageUrl;
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "allowGroupFunding")) {
      updates.allowGroupFunding = Boolean(req.body.allowGroupFunding);
    }

    updates.updatedAt = FieldValue.serverTimestamp();
    await itemRef.update(updates);

    const updatedItem = await itemRef.get();
    return res.status(200).json({
      data: {
        id: updatedItem.id,
        ...updatedItem.data(),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// Remove a gift item from a wishlist (owner only)
router.delete("/:id/items/:itemId", requireAuth, async (req, res, next) => {
  try {
    const db = getDb();
    const wishlistRef = db.collection("wishlists").doc(req.params.id);
    const wishlistSnap = await wishlistRef.get();

    if (!wishlistSnap.exists) {
      return res.status(404).json({
        error: "NOT_FOUND",
        message: "Wishlist not found",
      });
    }

    if (wishlistSnap.data().ownerId !== req.user.uid) {
      return res.status(403).json({
        error: "FORBIDDEN",
        message: "Only the wishlist owner can remove items",
      });
    }

    const itemRef = wishlistRef.collection("items").doc(req.params.itemId);
    const itemSnap = await itemRef.get();
    if (!itemSnap.exists) {
      return res.status(404).json({
        error: "NOT_FOUND",
        message: "Wishlist item not found",
      });
    }

    await itemRef.delete();
    return res.status(200).json({ data: { id: req.params.itemId, deleted: true } });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;