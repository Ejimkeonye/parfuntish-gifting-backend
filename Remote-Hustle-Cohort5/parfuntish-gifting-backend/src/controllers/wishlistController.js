const wishlistService = require('../services/wishlistService');

function create(req, res, next) {
  try {
    const wishlist = wishlistService.createWishlist(req.user.id, req.body);
    res.status(201).json({ success: true, message: 'Wishlist created', data: { wishlist } });
  } catch (err) {
    next(err);
  }
}

function myWishlists(req, res, next) {
  try {
    const wishlists = wishlistService.listWishlists(req.user.id);
    res.status(200).json({ success: true, message: 'Wishlists fetched', data: { wishlists } });
  } catch (err) {
    next(err);
  }
}

function getPublicBySlug(req, res, next) {
  try {
    const wishlist = wishlistService.getBySlug(req.params.slug);
    res.status(200).json({ success: true, message: 'Wishlist fetched', data: { wishlist } });
  } catch (err) {
    next(err);
  }
}

function update(req, res, next) {
  try {
    const wishlist = wishlistService.updateWishlist(req.params.id, req.user.id, req.body);
    res.status(200).json({ success: true, message: 'Wishlist updated', data: { wishlist } });
  } catch (err) {
    next(err);
  }
}

function addItem(req, res, next) {
  try {
    const item = wishlistService.addGiftItem(req.params.id, req.user.id, req.body);
    res.status(201).json({ success: true, message: 'Gift item added', data: { item } });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, myWishlists, getPublicBySlug, update, addItem };