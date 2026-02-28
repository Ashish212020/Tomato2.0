require('dotenv').config();
const mongoose = require('mongoose');
const Coupon = require('./models/Coupon');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/zomato-clone').then(async () => {
    try {
        await Coupon.create({
            code: 'SAVE20'.toUpperCase(),
            discountType: 'percentage',
            discountValue: 20,
            minOrderValue: 0,
            expiryDate: new Date('2027-01-01'),
            isActive: true
        });
        console.log("Seeded SAVE20 successfully");
    } catch(err) {
        console.log("Looks like SAVE20 already exists or error: ", err.message);
    }
    process.exit(0);
});
