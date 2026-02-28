const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrderById,
  updateOrderStatus,
  getMyOrders,
  getRestaurantOrders,
  acceptOrder,
  getAvailableOrders,
  getRiderOrders
} = require('../controllers/orderController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/')
  .post(protect, authorize('Customer'), createOrder);

router.route('/available')
  .get(protect, authorize('Rider'), getAvailableOrders);

router.route('/myorders')
  .get(protect, authorize('Customer'), getMyOrders);

router.route('/rider/myorders')
  .get(protect, authorize('Rider'), getRiderOrders);

router.route('/restaurant')
  .get(protect, authorize('Restaurant'), getRestaurantOrders);

router.route('/:id')
  .get(protect, getOrderById);

router.route('/:id/status')
  .put(protect, authorize('Restaurant', 'Rider'), updateOrderStatus);

router.route('/:id/accept')
  .put(protect, authorize('Rider'), acceptOrder);

module.exports = router;
