const express = require('express');
const router = express.Router();
const { createCoupon, getCoupons, toggleCouponStatus, validateCoupon } = require('../controllers/couponController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/')
  .post(protect, authorize('Admin'), createCoupon)
  .get(protect, authorize('Admin'), getCoupons);

router.route('/:id/toggle')
  .put(protect, authorize('Admin'), toggleCouponStatus);

router.route('/validate/:code')
  .get(protect, validateCoupon);

module.exports = router;
