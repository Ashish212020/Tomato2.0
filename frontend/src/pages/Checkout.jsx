import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { clearCart } from '../store/cartSlice';
import { MapPin, Navigation, Map as MapIcon, Tag } from 'lucide-react';
import { motion } from 'framer-motion';

const Checkout = () => {
    const { cartItems = [], restaurantId } = useSelector((state) => state.cart || {});
    const { userInfo } = useSelector((state) => state.auth || {});
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [deliveryAddress, setDeliveryAddress] = useState(userInfo?.address || '');
    // Default Map Center (e.g., New Delhi India)
    const [deliveryCoords, setDeliveryCoords] = useState([28.6139, 77.2090]);
    const [isLocating, setIsLocating] = useState(false);
    const [locationSuccess, setLocationSuccess] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isOrderPlaced, setIsOrderPlaced] = useState(false);

    // Coupon states
    const [promoCode, setPromoCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [validatingCoupon, setValidatingCoupon] = useState(false);
    const [couponError, setCouponError] = useState('');

    // Safeguard the reduce
    const safeCartItems = Array.isArray(cartItems) ? cartItems : [];

    const cartTotal = safeCartItems.reduce((acc, item) => {
        const qty = item?.quantity || 0;
        const price = item?.price || 0;
        return acc + (qty * price);
    }, 0);

    // Calculate subtotal and then apply coupon if exists
    let subtotal = cartTotal > 0 ? cartTotal + 2 + cartTotal * 0.1 : 0;
    let discountAmount = 0;

    if (appliedCoupon && subtotal > 0) {
        if (appliedCoupon.discountType === 'percentage') {
            discountAmount = subtotal * (appliedCoupon.discountValue / 100);
        } else if (appliedCoupon.discountType === 'fixed') {
            discountAmount = appliedCoupon.discountValue;
        }
        // Ensure discount doesn't exceed subtotal
        if (discountAmount > subtotal) discountAmount = subtotal;
    }

    const totalAmount = subtotal - discountAmount;

    const orderData = {
        restaurantId,
        items: safeCartItems.map(item => ({
            menuItem: item?.menuItem || null,
            quantity: item?.quantity || 1,
            price: item?.price || 0
        })),
        totalAmount,
        discountApplied: discountAmount > 0 ? discountAmount : undefined,
        deliveryAddress,
        deliveryLocation: {
            type: 'Point',
            // MongoDB expects [longitude, latitude]
            coordinates: deliveryCoords && deliveryCoords.length === 2 ? [deliveryCoords[1], deliveryCoords[0]] : [0, 0]
        }
    };

    useEffect(() => {
        if (safeCartItems.length === 0 && !isOrderPlaced) {
            navigate('/cart');
            return;
        }
    }, [safeCartItems.length, navigate, isOrderPlaced]);

    const handleGetLocation = () => {
        setIsLocating(true);
        if (!navigator.geolocation) {
            toast.error("Geolocation is not supported by your browser");
            setIsLocating(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setDeliveryCoords([position.coords.latitude, position.coords.longitude]);
                setLocationSuccess(true);
                toast.success("Location captured successfully!");
                setIsLocating(false);
            },
            () => {
                toast.error("Unable to retrieve your location. Please ensure location permissions are granted.");
                setIsLocating(false);
            }
        );
    };

    const handleApplyCoupon = async () => {
        if (!promoCode.trim()) return;
        setValidatingCoupon(true);
        setCouponError('');
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo?.token}` } };
            const { data } = await api.get(`/coupons/validate/${promoCode}`, config);

            // Validate minimum order value against subtotal before taxes/fees just as a rule
            if (cartTotal < data.minOrderValue) {
                setCouponError(`This code requires a minimum order of $${data.minOrderValue}`);
                setAppliedCoupon(null);
            } else {
                setAppliedCoupon(data);
                toast.success('Promo code applied successfully!');
            }
        } catch (err) {
            setCouponError(err.response?.data?.message || 'Invalid promo code');
            setAppliedCoupon(null);
        } finally {
            setValidatingCoupon(false);
        }
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setPromoCode('');
        setCouponError('');
    };

    const handleMockPayment = async (e) => {
        e.preventDefault();

        if (!deliveryAddress?.trim()) {
            return toast.error("Please provide a delivery address");
        }

        setIsProcessing(true);

        // Simulate network delay for payment processing
        setTimeout(async () => {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${userInfo?.token}`,
                    },
                };

                const { data } = await api.post('/orders', {
                    ...orderData,
                    paymentStatus: 'Completed',
                    stripePaymentIntentId: 'mock_pi_' + Math.random().toString(36).substring(7)
                }, config);

                setIsOrderPlaced(true);
                toast.success("Payment successful! Order placed.");
                dispatch(clearCart());
                navigate(`/order-tracking/${data?._id || ''}`);
            } catch (err) {
                toast.error("Order creation failed: " + (err?.message || 'Unknown error'));
                setIsProcessing(false);
            }
        }, 2000);
    };

    // Prevent rendering if redirecting
    if (safeCartItems.length === 0) return null;

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.5, staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -20 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.4 } }
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-6xl mx-auto py-8 px-4"
        >
            <h2 className="text-4xl font-black text-slate-900 mb-8 tracking-tight transition-colors">Checkout</h2>

            <div className="flex flex-col lg:flex-row gap-8">
                <motion.div variants={itemVariants} className="lg:w-7/12 space-y-8">
                    {/* Address & GPS Card */}
                    <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-sm border border-slate-100 ring-1 ring-black/[0.02] transition-colors duration-300">
                        <h3 className="text-2xl font-black mb-2 text-slate-800 flex items-center gap-2 transition-colors">
                            <MapPin className="text-red-500" /> Delivery Details
                        </h3>
                        <p className="text-slate-500 mb-6 text-sm transition-colors">Please provide your exact address and share your precise GPS location so our rider can find you easily.</p>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2 transition-colors">Complete Address</label>
                                <textarea
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 font-medium text-slate-700 transition-all resize-none shadow-inner"
                                    rows="3"
                                    value={deliveryAddress || ''}
                                    onChange={(e) => setDeliveryAddress(e.target.value)}
                                    placeholder="Enter House No., Building Name, Street, Landmark..."
                                    required
                                ></textarea>
                            </div>

                            {/* GPS Location Section */}
                            <div className="bg-slate-50 rounded-2xl p-6 border-2 border-slate-100 flex flex-col items-center justify-center text-center gap-4 transition-colors duration-300">
                                <MapIcon className="text-slate-300 w-12 h-12 transition-colors" />
                                <div>
                                    <h4 className="font-bold text-slate-800 transition-colors">Pinpoint Delivery Coordinates</h4>
                                    <p className="text-xs text-slate-500 mt-1 max-w-[250px] mx-auto transition-colors">Help our riders navigate accurately by securely sharing your current device location.</p>
                                </div>

                                <motion.button
                                    whileHover={{ scale: isLocating || locationSuccess ? 1 : 1.05 }}
                                    whileTap={{ scale: isLocating || locationSuccess ? 1 : 0.95 }}
                                    type="button"
                                    onClick={handleGetLocation}
                                    disabled={isLocating || locationSuccess}
                                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${locationSuccess
                                        ? 'bg-green-100 text-green-700 border-2 border-green-200 cursor-not-allowed'
                                        : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30'
                                        }`}
                                >
                                    {isLocating ? (
                                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Locating...</>
                                    ) : locationSuccess ? (
                                        <>Coordinates Captured ✓</>
                                    ) : (
                                        <><Navigation size={18} /> Use My Current Location</>
                                    )}
                                </motion.button>

                                {locationSuccess && (
                                    <span className="text-[10px] uppercase font-bold tracking-wider text-green-600 bg-green-50 px-3 py-1 rounded-full transition-colors">
                                        GPS: {deliveryCoords[0].toFixed(5)}, {deliveryCoords[1].toFixed(5)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>

                <motion.div variants={itemVariants} className="lg:w-5/12 space-y-8">
                    {/* Order Summary */}
                    <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-sm border border-slate-100 border-t-8 border-t-slate-800 ring-1 ring-black/[0.02] transition-colors duration-300">
                        <h3 className="text-xl font-black text-slate-800 mb-4 border-b border-slate-100 pb-3 transition-colors">Order Summary</h3>
                        {safeCartItems.map((item, index) => (
                            <div key={item?.menuItem || index} className="flex justify-between items-center text-slate-600 font-medium border-b border-slate-50 py-3 transition-colors">
                                <span className="flex-1 pr-4 line-clamp-1"><span className="font-bold text-slate-800 mr-2 transition-colors">{Number(item?.quantity || 1)} ×</span> {item?.name || 'Unknown Item'}</span>
                                <span className="flex-shrink-0">${(Number(item?.quantity || 1) * Number(item?.price || 0)).toFixed(2)}</span>
                            </div>
                        ))}

                        <div className="flex justify-between items-center text-slate-500 font-medium py-2 transition-colors">
                            <span>Subtotal (+ Tax & Fees)</span>
                            <span>${Number(subtotal || 0).toFixed(2)}</span>
                        </div>

                        {appliedCoupon && (
                            <div className="flex justify-between items-center text-green-600 font-bold py-2 bg-green-50/50 -mx-4 px-4 rounded-lg my-2 transition-colors">
                                <span className="flex items-center gap-1"><Tag size={16} /> Promo ({appliedCoupon.code})</span>
                                <span>- ${Number(discountAmount).toFixed(2)}</span>
                            </div>
                        )}

                        <div className="flex justify-between items-center font-black text-2xl mt-4 text-slate-900 border-t border-slate-100 pt-4 transition-colors">
                            <span>Total Amount</span>
                            <span className="bg-slate-50 text-slate-900 px-4 py-1.5 rounded-xl border border-slate-200 transition-colors">${Number(totalAmount || 0).toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Promo Code Section */}
                    <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-sm border border-slate-100 ring-1 ring-black/[0.02] transition-colors duration-300">
                        <h3 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2 transition-colors"><Tag size={20} className="text-zomato-red" /> Have a Promo Code?</h3>

                        {appliedCoupon ? (
                            <div className="flex items-center justify-between bg-green-50 border border-green-200 p-4 rounded-xl transition-colors">
                                <div>
                                    <p className="font-bold text-green-700">{appliedCoupon.code} Applied!</p>
                                    <p className="text-xs text-green-600">You are saving ${Number(discountAmount).toFixed(2)}</p>
                                </div>
                                <button onClick={handleRemoveCoupon} className="text-red-500 text-sm font-bold hover:underline transition-colors">Remove</button>
                            </div>
                        ) : (
                            <div>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={promoCode}
                                        onChange={(e) => { setPromoCode(e.target.value.toUpperCase()); setCouponError(''); }}
                                        placeholder="Enter Code (e.g. SAVE20)"
                                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-slate-800 focus:ring-2 focus:ring-slate-900/10 uppercase tracking-widest font-bold text-slate-700 transition-all shadow-inner"
                                    />
                                    <motion.button
                                        whileHover={{ scale: validatingCoupon || !promoCode.trim() ? 1 : 1.05 }}
                                        whileTap={{ scale: validatingCoupon || !promoCode.trim() ? 1 : 0.95 }}
                                        type="button"
                                        onClick={handleApplyCoupon}
                                        disabled={validatingCoupon || !promoCode.trim()}
                                        className="bg-slate-900 text-white px-6 rounded-xl font-bold hover:bg-slate-800 transition-colors disabled:opacity-50"
                                    >
                                        {validatingCoupon ? '...' : 'Apply'}
                                    </motion.button>
                                </div>
                                {couponError && <p className="text-red-500 text-sm font-semibold mt-2 animate-bounce transition-colors">{couponError}</p>}
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleMockPayment} className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-sm border border-slate-100 border-t-8 border-t-red-500 ring-1 ring-black/[0.02] transition-colors duration-300">
                        <h3 className="text-2xl font-black mb-6 text-slate-800 border-b border-slate-100 pb-4 transition-colors">Secure Payment</h3>

                        {/* Mock Credit Card Form Fields */}
                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 mb-8 transition-colors">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1 transition-colors">Card Number</label>
                                <input type="text" placeholder="4242 4242 4242 4242" maxLength="19" className="w-full bg-white border border-slate-200 rounded-xl p-3 outline-none focus:border-slate-800 focus:ring-2 focus:ring-slate-900/10 font-mono tracking-widest text-slate-700 transition-all shadow-inner" required />
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="block text-sm font-bold text-slate-700 mb-1 transition-colors">Expiry</label>
                                    <input type="text" placeholder="MM/YY" maxLength="5" className="w-full bg-white border border-slate-200 rounded-xl p-3 outline-none focus:border-slate-800 focus:ring-2 focus:ring-slate-900/10 text-slate-700 transition-all shadow-inner" required />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-sm font-bold text-slate-700 mb-1 transition-colors">CVC</label>
                                    <input type="text" placeholder="123" maxLength="4" className="w-full bg-white border border-slate-200 rounded-xl p-3 outline-none focus:border-slate-800 focus:ring-2 focus:ring-slate-900/10 text-slate-700 transition-all shadow-inner" required />
                                </div>
                            </div>
                        </div>

                        <motion.button
                            whileHover={{ scale: isProcessing ? 1 : 1.02 }}
                            whileTap={{ scale: isProcessing ? 1 : 0.98 }}
                            disabled={isProcessing}
                            className="w-full bg-red-600 text-white py-4 rounded-xl font-black text-lg hover:bg-red-700 hover:shadow-xl hover:shadow-red-600/30 transition-all duration-300 disabled:opacity-50 disabled:shadow-none relative overflow-hidden flex items-center justify-center gap-2"
                        >
                            {isProcessing ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Processing Payment...
                                </>
                            ) : (
                                `Confirm & Pay $${Number(totalAmount || 0).toFixed(2)}`
                            )}
                        </motion.button>
                    </form>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default Checkout;
