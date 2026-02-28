import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';

import Header from './components/Header';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import RestaurantMenu from './pages/RestaurantMenu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderTracking from './pages/OrderTracking';
import MyOrders from './pages/MyOrders';
import RestaurantDashboard from './pages/RestaurantDashboard';
import RiderDashboard from './pages/RiderDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Page Transition Wrapper
const PageWrapper = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="w-full h-full"
    >
      {children}
    </motion.div>
  );
};

// Main App Content with useLocation
const AppContent = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 transition-colors duration-300">
      <Header />
      <Toaster position="top-center" />
      <main className="container mx-auto px-4 py-8 relative">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
            <Route path="/register" element={<PageWrapper><Register /></PageWrapper>} />

            <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
            <Route path="/restaurant/:id" element={<PageWrapper><RestaurantMenu /></PageWrapper>} />
            <Route path="/cart" element={<PageWrapper><Cart /></PageWrapper>} />
            <Route path="/checkout" element={<PageWrapper><Checkout /></PageWrapper>} />
            <Route path="/order-tracking/:id" element={<PageWrapper><OrderTracking /></PageWrapper>} />
            <Route path="/my-orders" element={<PageWrapper><MyOrders /></PageWrapper>} />

            {/* Restaurant Routes */}
            <Route path="/restaurant-dashboard" element={<PageWrapper><RestaurantDashboard /></PageWrapper>} />

            {/* Rider Routes */}
            <Route path="/rider-dashboard" element={<PageWrapper><RiderDashboard /></PageWrapper>} />

            {/* Admin Routes */}
            <Route path="/admin-dashboard" element={<PageWrapper><AdminDashboard /></PageWrapper>} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
