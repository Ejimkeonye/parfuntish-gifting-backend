const crypto = require('crypto');
const store = require('../repositories/store');

function makeSlug(title) {
  const base = String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'wishlist';
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base}-${suffix}`;
}

function createWishlist(ownerId, payload) {
  const wishlist = {
    id: `wl_${crypto.randomBytes(6).toString('hex')}`,
    slug: makeSlug(payload.title),
    ownerId,
    title: String(payload.title).trim(),
    description: payload.description ? String(payload.description).trim() : '',
    category: payload.category || 'PERSONAL',
    eventDate: payload.eventDate || null,
    isPublic: payload.isPublic !== undefined ? Boolean(payload.isPublic) : true,
    raisedAmount: 0,
    items: [],
    createdAt: new Date().toISOString(),
  };

  store.wishlists.push(wishlist);
  return wishlist;
}

function listWishlists(ownerId) {
  return store.wishlists.filter((w) => w.ownerId === ownerId);
}

function getBySlug(slug) {
  const wishlist = store.wishlists.find((w) => w.slug === slug && w.isPublic);
  if (!wishlist) {
    const err = new Error('Public wishlist not found');
    err.statusCode = 404;
    throw err;
  }
  return wishlist;
}

function updateWishlist(wishlistId, ownerId, updates) {
  const wishlist = store.wishlists.find((w) => w.id === wishlistId);
  if (!wishlist) {
    const err = new Error('Wishlist not found');
    err.statusCode = 404;
    throw err;
  }
  if (wishlist.ownerId !== ownerId) {
    const err = new Error('Forbidden: you do not own this wishlist');
    err.statusCode = 403;
    throw err;
  }

  if (updates.title !== undefined) wishlist.title = String(updates.title).trim();
  if (updates.description !== undefined) wishlist.description = String(updates.description).trim();
  if (updates.category !== undefined) wishlist.category = updates.category;
  if (updates.eventDate !== undefined) wishlist.eventDate = updates.eventDate;
  if (updates.isPublic !== undefined) wishlist.isPublic = Boolean(updates.isPublic);

  return wishlist;
}

function addGiftItem(wishlistId, ownerId, payload) {
  const wishlist = store.wishlists.find((w) => w.id === wishlistId);
  if (!wishlist) {
    const err = new Error('Wishlist not found');
    err.statusCode = 404;
    throw err;
  }
  if (wishlist.ownerId !== ownerId) {
    const err = new Error('Forbidden: you do not own this wishlist');
    err.statusCode = 403;
    throw err;
  }

  const item = {
    id: `itm_${crypto.randomBytes(6).toString('hex')}`,
    name: String(payload.name).trim(),
    type: payload.type === 'CASH' ? 'CASH' : 'ITEM',
    targetAmount: payload.targetAmount !== undefined ? Number(payload.targetAmount) : null,
    fundedAmount: 0,
    imageUrl: payload.imageUrl || null,
    allowGroupFunding: payload.allowGroupFunding !== undefined ? Boolean(payload.allowGroupFunding) : true,
    status: 'AVAILABLE',
    createdAt: new Date().toISOString(),
  };

  wishlist.items.push(item);
  return item;
}

module.exports = {
  createWishlist,
  listWishlists,
  getBySlug,
  updateWishlist,
  addGiftItem,
};