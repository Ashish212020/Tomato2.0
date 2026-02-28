require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const adminExists = await User.findOne({ email: 'admin@zomato.com' });
  if (!adminExists) {
    await User.create({
      name: 'Super Admin',
      email: 'admin@zomato.com',
      password: 'password123',
      phone: '0000000000',
      role: 'Admin',
      isApproved: true
    });
    console.log("Admin created: admin@zomato.com / password123");
  } else {
    console.log("Admin already exists: admin@zomato.com");
  }
  process.exit();
}).catch(err => {
  console.error(err);
  process.exit(1);
});
