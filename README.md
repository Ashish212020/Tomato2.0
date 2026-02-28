# 🍅 Zomato Clone (Tomato) - Full Stack Food Delivery Platform

A comprehensive, full-stack food delivery application built with the MERN stack (MongoDB, Express, React, Node.js), featuring real-time order tracking, robust role-based access control, and a modern, premium user interface.

## 🌟 Key Features

The application supports four distinct user roles, each with specialized dashboards and functionalities:

### 1. Customer (User)
- **Discover & Search:** Browse local restaurants, search by name or cuisine, and view trending collections.
- **Dynamic Menus:** View restaurant menus with real-time stock availability, categorizations (Veg/Non-Veg), and dynamic pricing.
- **Shopping Cart:** Add items to cart, adjust quantities, and proceed to checkout securely.
- **Secure Payments:** Integrated with Stripe for seamless and secure payment processing.
- **Real-time Tracking:** Track active orders on a progressive timeline (Accepted, Preparing, Ready, Picked Up, Delivered) powered by Socket.io.
- **Location Detection:** Auto-detect user location to show nearby restaurants.

### 2. Restaurant Owner
- **Live Order Management:** Receive real-time order requests, manage order progression (Accept -> Prepare -> Ready).
- **Menu Management:** Fully manage the menu—add new items, upload images, update pricing/descriptions, and toggle "In Stock / Out of Stock" status instantly.
- **Profile Customization:** Upload restaurant banner images, edit cuisine types, address, and more.

### 3. Delivery Rider
- **Availability Toggle:** Go online/offline to start receiving delivery requests.
- **Real-time Dispatching:** Get instant notifications for nearby ready orders via WebSockets. Accept or reject requests.
- **Active Navigation:** Track current delivery, view pickup and drop-off details, and simulate live GPS location sharing with the customer.
- **Performance Dashboard:** View historical deliveries, total earnings (commission tracking), and performance metrics.

### 4. Administrator
- **Platform Analytics:** View total revenue, total users, total restaurants, and system-wide order statistics.
- **Verification System:** Approve or deny registration requests for new Restaurants and Delivery Riders before they go live on the platform.
- **Coupon Management:** Create, activate, or deactivate promotional coupons.

---

## 💻 Tech Stack

### Frontend (User Interface)
- **Framework:** React.js (Vite)
- **Styling:** Tailwind CSS (Modern aesthetics, glassmorphism, responsive design)
- **State Management:** Redux Toolkit
- **Routing:** React Router v7
- **Animations:** Framer Motion (Smooth page transitions & micro-interactions)
- **API Client:** Axios (Centralized instance with automated token injection)
- **Icons:** Lucide React
- **Real-time:** Socket.io-client
- **Payments:** Stripe React Elements

### Backend (Server & API)
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (with Mongoose ODM)
- **Real-time:** Socket.io (WebSockets for live order & location updates)
- **Authentication:** JSON Web Tokens (JWT) & bcrypt for password hashing
- **Payments:** Stripe API (Payment Intents)
- **File Uploads:** Multer & Cloudinary/AWS (Depending on implementation) for image storage.

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16+ recommended)
- MongoDB (Local instance or MongoDB Atlas)
- Stripe Account (for payment keys)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/zomato-clone.git
cd zomato-clone
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` directory with the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
STRIPE_SECRET_KEY=your_stripe_secret_key
# Additional required keys for image uploads (Cloudinary, etc.)
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```
Create a `.env` file in the `frontend` directory:
```env
VITE_API_URL=http://localhost:5000
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key
```
Start the frontend development server:
```bash
npm run dev
```

### 4. Access the Platform
- **Frontend App:** `http://localhost:5173` (or the port Vite provides)
- **Backend API:** `http://localhost:5000/api`

---

## 📖 Architecture & Design Highlights

- **Centralized API Handling:** The frontend uses a Singleton pattern for Axios (`src/api/axios.js`) to ensure authorization headers are automatically attached and the base URL resolves cleanly to the environment variable.
- **Component Splitting:** Complex components like the `RestaurantDashboard` and `RiderDashboard` are split into logical sub-components (`LiveOrders`, `MenuManager`, `ActiveOrderPanel`, etc.) to adhere to single-responsibility principles and reduce code bloat.
- **Skeleton UX:** During asynchronous fetching, native `<Skeleton />` loaders provide a premium, jitter-free visual experience across the app.
- **Real-time Sockets:** WebSockets strictly handle transient state changes—pinging restaurants for new orders, dispatching riders, and streaming GPS data—while heavier payloads rely on REST APIs.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).
