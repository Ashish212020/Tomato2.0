const Restaurant = require('../models/Restaurant');

// @desc    Create a new restaurant
// @route   POST /api/restaurants
// @access  Private (Restaurant Owner)
const createRestaurant = async (req, res) => {
  const { name, description, cuisineTypes, address, coordinates } = req.body;
  
  if (req.user.role !== 'Restaurant') {
    return res.status(403).json({ message: 'Only Restaurant accounts can create a restaurant profile' });
  }

  try {
    const restaurant = await Restaurant.create({
      ownerId: req.user._id,
      name,
      description,
      cuisineTypes,
      address,
      location: {
        type: 'Point',
        coordinates: coordinates || [0, 0] // [lng, lat]
      },
      // bannerImage will be handled by upload route
    });

    res.status(201).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all active/approved restaurants
// @route   GET /api/restaurants
// @access  Public
const getRestaurants = async (req, res) => {
  try {
    // Optionally filter by isApproved = true
    const restaurants = await Restaurant.find({ isApproved: true });
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in owner's restaurant profile
// @route   GET /api/restaurants/me
// @access  Private (Restaurant Owner)
const getMyRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (restaurant) {
      res.json(restaurant);
    } else {
      res.status(404).json({ message: 'Restaurant profile not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get restaurant by ID
// @route   GET /api/restaurants/:id
// @access  Public
const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (restaurant) {
      res.json(restaurant);
    } else {
      res.status(404).json({ message: 'Restaurant not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update restaurant details
// @route   PUT /api/restaurants/:id
// @access  Private (Restaurant Owner)
const updateRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (restaurant) {
      if (restaurant.ownerId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this restaurant' });
      }

      restaurant.name = req.body.name || restaurant.name;
      restaurant.description = req.body.description || restaurant.description;
      restaurant.address = req.body.address || restaurant.address;
      restaurant.isOpen = req.body.isOpen !== undefined ? req.body.isOpen : restaurant.isOpen;

      const updatedRestaurant = await restaurant.save();
      res.json(updatedRestaurant);
    } else {
      res.status(404).json({ message: 'Restaurant not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createRestaurant, getRestaurants, getMyRestaurant, getRestaurantById, updateRestaurant };
