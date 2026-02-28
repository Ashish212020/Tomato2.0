const express = require('express');
const router = express.Router();
const { addMenuItem, getMenuItems, updateMenuItem, deleteMenuItem } = require('../controllers/menuController');
const { protect, authorize } = require('../middlewares/authMiddleware');


router.route('/')
  .post(protect, authorize('Restaurant'), addMenuItem);

router.route('/:restaurantId')
  .get(getMenuItems);

router.route('/:id')
  .put(protect, authorize('Restaurant'), updateMenuItem)
  .delete(protect, authorize('Restaurant'), deleteMenuItem);


module.exports = router;
