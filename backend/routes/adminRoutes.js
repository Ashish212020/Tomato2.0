const express = require('express');
const router = express.Router();
const { getAdminRestaurants, approveRestaurant, getAdminRiders, approveRider, getSystemStats } = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/stats')
  .get(protect, authorize('Admin'), getSystemStats);

router.route('/restaurants')
  .get(protect, authorize('Admin'), getAdminRestaurants);

router.route('/restaurants/:id/approve')
  .put(protect, authorize('Admin'), approveRestaurant);

router.route('/riders')
  .get(protect, authorize('Admin'), getAdminRiders);

router.route('/riders/:id/approve')
  .put(protect, authorize('Admin'), approveRider);

module.exports = router;
