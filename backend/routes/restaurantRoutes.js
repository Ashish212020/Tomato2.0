const express = require('express');
const router = express.Router();
const { createRestaurant, getRestaurants, getMyRestaurant, getRestaurantById, updateRestaurant } = require('../controllers/restaurantController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/')
  .get(getRestaurants)
  .post(protect, authorize('Restaurant'), createRestaurant);

router.route('/me')
  .get(protect, authorize('Restaurant'), getMyRestaurant);

router.route('/:id')
  .get(getRestaurantById)
  .put(protect, authorize('Restaurant'), updateRestaurant);

module.exports = router;
