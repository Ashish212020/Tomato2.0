import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { addToCart, decreaseQuantity, removeFromCart, clearCart } from '../store/cartSlice';
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Cart = () => {
    const { cartItems } = useSelector((state) => state.cart);
    const { userInfo } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const cartTotal = cartItems.reduce((acc, item) => acc + item.quantity * item.price, 0);

    const handleCheckout = () => {
        if (!userInfo) {
            toast.error('Please login to checkout');
            navigate('/login');
        } else {
            // In a full implementation, we'd navigate to a checkout page with Stripe elements
            // For now, let's pretend we placed the order and go to a live tracking page
            toast.success('Proceeding to checkout');
            navigate('/checkout'); // We'll implement this next
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="max-w-3xl mx-auto text-center py-24 bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-sm border border-slate-100 animate-fade-in-up mt-8">
                <div className="text-6xl mb-6">🛒</div>
                <h2 className="text-3xl font-black text-slate-800 mb-3">Your cart is empty</h2>
                <p className="text-slate-500 font-medium mb-10 text-lg">Looks like you haven't added anything to your cart yet.</p>
                <Link to="/" className="inline-block bg-gradient-to-r from-red-600 to-rose-500 text-white px-8 py-4 rounded-xl font-black shadow-lg shadow-red-500/20 hover:-translate-y-1 hover:shadow-red-500/40 transition-all duration-300">
                    Explore Restaurants
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto py-8 animate-fade-in-up">
            <h2 className="text-4xl font-black text-slate-900 mb-8 tracking-tight">Your Cart</h2>

            <div className="flex flex-col lg:flex-row gap-8">
                <div className="lg:w-2/3 bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden ring-1 ring-black/[0.02]">
                    <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
                        <h3 className="text-xl font-bold text-slate-800">Order Summary <span className="text-slate-400 font-medium text-sm ml-2">({cartItems.length} items)</span></h3>
                        <button
                            onClick={() => dispatch(clearCart())}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors font-bold text-sm flex items-center gap-1.5"
                        >
                            <Trash2 size={16} /> Clear All
                        </button>
                    </div>

                    <div className="p-2 sm:p-6 divide-y divide-slate-50">
                        {cartItems.map((item) => (
                            <div key={item.menuItem} className="py-5 px-4 sm:px-0 flex flex-col sm:flex-row justify-between items-start sm:items-center group hover:bg-slate-50 rounded-2xl transition-colors">
                                <div className="flex-1 mb-4 sm:mb-0">
                                    <h4 className="font-bold text-slate-800 text-lg group-hover:text-red-500 transition-colors">{item.name}</h4>
                                    <div className="text-slate-500 font-medium mt-1">${item.price.toFixed(2)}</div>
                                </div>

                                <div className="flex items-center gap-4 sm:gap-8 w-full sm:w-auto justify-between sm:justify-end">
                                    <div className="flex items-center gap-4 bg-white border border-slate-200 shadow-sm rounded-xl p-1.5">
                                        <button
                                            onClick={() => dispatch(decreaseQuantity(item.menuItem))}
                                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-red-500 rounded-lg transition-colors"
                                        >
                                            <Minus size={16} strokeWidth={3} />
                                        </button>
                                        <span className="font-black text-slate-800 w-6 text-center">{item.quantity}</span>
                                        <button
                                            onClick={() => dispatch(addToCart(item))}
                                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-green-500 rounded-lg transition-colors"
                                        >
                                            <Plus size={16} strokeWidth={3} />
                                        </button>
                                    </div>
                                    <div className="font-black text-slate-900 w-20 text-right text-lg">
                                        ${(item.quantity * item.price).toFixed(2)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="lg:w-1/3">
                    <div className="bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-sm border border-slate-100 p-8 sticky top-28 ring-1 ring-black/[0.02]">
                        <h3 className="text-xl font-black text-slate-800 mb-6 border-b border-slate-100 pb-4">Bill Details</h3>

                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between text-slate-500 font-medium">
                                <span>Item Total</span>
                                <span>${cartTotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-slate-500 font-medium">
                                <span>Delivery Fee</span>
                                <span>$2.00</span>
                            </div>
                            <div className="flex justify-between text-slate-500 font-medium">
                                <span>Taxes & Charges</span>
                                <span>${(cartTotal * 0.1).toFixed(2)}</span>
                            </div>
                            <div className="border-t border-slate-100 pt-6 flex justify-between font-black text-2xl text-slate-900">
                                <span>To Pay</span>
                                <span>${(cartTotal + 2 + cartTotal * 0.1).toFixed(2)}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleCheckout}
                            className="w-full bg-gradient-to-r from-red-600 to-rose-500 text-white py-4 rounded-xl font-black text-lg hover:shadow-lg hover:shadow-red-500/30 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2 group"
                        >
                            Checkout <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
