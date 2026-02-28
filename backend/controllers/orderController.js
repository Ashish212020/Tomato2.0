const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const { getIo } = require('../config/socket');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Customer)
const createOrder = async (req, res) => {
  const { restaurantId, items, totalAmount, deliveryAddress, deliveryLocation } = req.body;

  try {
    const order = await Order.create({
      customerId: req.user._id,
      restaurantId,
      items,
      totalAmount,
      deliveryAddress,
      deliveryLocation
    });

    const newOrder = await order.populate('restaurantId');

    // Emit sound notification to the restaurant via Socket
    const io = getIo();
    io.to(`restaurant_${restaurantId}`).emit('newOrder', newOrder);

    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private (Customer, Restaurant, Rider)
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customerId', 'name email phone')
      .populate('restaurantId', 'name address location')
      .populate('riderId', 'name phone currentLocation');

    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Restaurant, Rider)
const updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    const updatedOrder = await order.save();

    // Emit live status update to customer
    const io = getIo();
    io.to(`customer_${order.customerId}`).emit('orderStatusUpdated', updatedOrder);
    
    // If order is ready, emit to riders room to look for pickup
    if (status === 'Ready') {
      io.to('riders').emit('orderReadyForRider', updatedOrder);
    }

    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in customer's orders
// @route   GET /api/orders/myorders
// @access  Private (Customer)
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('restaurantId', 'name bannerImage address');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get orders for a restaurant
// @route   GET /api/orders/restaurant
// @access  Private (Restaurant)
const getRestaurantOrders = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const orders = await Order.find({ restaurantId: restaurant._id }).sort({ createdAt: -1 }).populate('customerId', 'name');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Rider accept order
// @route   PUT /api/orders/:id/accept
// @access  Private (Rider)
const acceptOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.riderId) {
      return res.status(400).json({ message: 'Order already accepted by another rider' });
    }

    order.riderId = req.user._id;
    order.status = 'Picked_Up'; // Progress to "On the Way"
    
    const updatedOrder = await order.save();
    
    // Populate the newly assigned rider info so it renders on the frontend map
    const populatedOrder = await Order.findById(updatedOrder._id).populate('riderId', 'name phone');

    // Notify customer
    const io = getIo();
    io.to(`customer_${order.customerId}`).emit('riderAssigned', populatedOrder);

    // Also Notify order specific room for robust updates
    io.to(`order_${order._id}`).emit('orderStatusUpdated', populatedOrder);

    res.json(populatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get available orders for riders
// @route   GET /api/orders/available
// @access  Private (Rider)
const getAvailableOrders = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'Ready', riderId: null })
      .sort({ createdAt: -1 })
      .populate('restaurantId', 'name address location');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get orders assigned to the logged in rider
// @route   GET /api/orders/rider/myorders
// @access  Private (Rider)
const getRiderOrders = async (req, res) => {
  try {
    const orders = await Order.find({ riderId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('restaurantId', 'name address location')
      .populate('customerId', 'name phone');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrder,
  getOrderById,
  updateOrderStatus,
  getMyOrders,
  getRestaurantOrders,
  acceptOrder,
  getAvailableOrders,
  getRiderOrders
};
