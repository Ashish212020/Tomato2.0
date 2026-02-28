const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');

// @desc    Add a menu item
// @route   POST /api/menu
// @access  Private (Restaurant Owner)
const addMenuItem = async (req, res) => {
  const { name, description, price, category, isVeg, image } = req.body;

  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant profile not found for this user' });
    }

    const menuItem = await MenuItem.create({
      restaurantId: restaurant._id,
      name,
      description,
      price,
      category,
      isVeg,
      image
    });

    res.status(201).json(menuItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get menu items by restaurant ID
// @route   GET /api/menu/:restaurantId
// @access  Public
const getMenuItems = async (req, res) => {
  try {
    const items = await MenuItem.find({ restaurantId: req.params.restaurantId, isAvailable: true });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update menu item
// @route   PUT /api/menu/:id
// @access  Private (Restaurant Owner)
const updateMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id).populate('restaurantId');
    
    if (menuItem) {
      if (menuItem.restaurantId.ownerId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this menu item' });
      }

      menuItem.name = req.body.name || menuItem.name;
      menuItem.description = req.body.description || menuItem.description;
      menuItem.price = req.body.price || menuItem.price;
      menuItem.category = req.body.category || menuItem.category;
      menuItem.isAvailable = req.body.isAvailable !== undefined ? req.body.isAvailable : menuItem.isAvailable;
      menuItem.isVeg = req.body.isVeg !== undefined ? req.body.isVeg : menuItem.isVeg;
      menuItem.image = req.body.image || menuItem.image;

      const updatedItem = await menuItem.save();
      res.json(updatedItem);
    } else {
      res.status(404).json({ message: 'Menu item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete menu item
// @route   DELETE /api/menu/:id
// @access  Private (Restaurant Owner)
const deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id).populate('restaurantId');
    
    if (menuItem) {
      if (menuItem.restaurantId.ownerId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to delete this menu item' });
      }

      await menuItem.deleteOne();
      res.json({ message: 'Menu item removed' });
    } else {
      res.status(404).json({ message: 'Menu item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addMenuItem, getMenuItems, updateMenuItem, deleteMenuItem };
