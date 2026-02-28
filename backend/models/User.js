const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['Customer', 'Restaurant', 'Rider', 'Admin'], 
    default: 'Customer' 
  },
  address: { type: String }, // For Customers
  
  // Admin approval for Riders/Restaurants (Restaurant schema also has one)
  isApproved: { type: Boolean, default: false },

  // Real-time location for Delivery Riders
  isAvailable: { type: Boolean, default: false }, // for Rider
  licenseImage: { type: String }, // For Rider's driving license
  currentLocation: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] } // [longitude, latitude]
  }
}, { timestamps: true });

// Check password matching
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Auto hash password before saving
userSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.index({ currentLocation: '2dsphere' });

module.exports = mongoose.model('User', userSchema);
