const Restaurant = require('../models/Restaurant');
const User = require('../models/User');

// @desc    Get all restaurants (for admin)
// @route   GET /api/admin/restaurants
// @access  Private/Admin
const getAdminRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({});
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve/Reject Restaurant
// @route   PUT /api/admin/restaurants/:id/approve
// @access  Private/Admin
const approveRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    
    restaurant.isApproved = req.body.isApproved;
    const updated = await restaurant.save();
    
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all riders
// @route   GET /api/admin/riders
// @access  Private/Admin
const getAdminRiders = async (req, res) => {
  try {
    const riders = await User.find({ role: 'Rider' });
    res.json(riders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve/Reject Rider
// @route   PUT /api/admin/riders/:id/approve
// @access  Private/Admin
const approveRider = async (req, res) => {
  try {
    const rider = await User.findById(req.params.id);
    if (!rider || rider.role !== 'Rider') return res.status(404).json({ message: 'Rider not found' });
    
    rider.isApproved = req.body.isApproved;
    const updated = await rider.save();
    
    res.json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      isApproved: updated.isApproved
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const Order = require('../models/Order');

// @desc    Get system stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeRestaurants = await Restaurant.countDocuments({ isApproved: true });
    
    // Aggregate total revenue from completed/delivered orders
    const revenueData = await Order.aggregate([
      { $match: { status: 'Delivered' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
    ]);

    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    res.json({
      totalUsers,
      activeRestaurants,
      totalRevenue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAdminRestaurants,
  approveRestaurant,
  getAdminRiders,
  approveRider,
  getSystemStats
};
