import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import { LogOut, User, ShoppingCart, Package } from 'lucide-react';

const Header = () => {
    const { userInfo } = useSelector((state) => state.auth);
    const { cartItems } = useSelector((state) => state.cart);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const getDashboardLink = () => {
        if (!userInfo) return '/';
        switch (userInfo.role) {
            case 'Restaurant': return '/restaurant-dashboard';
            case 'Rider': return '/rider-dashboard';
            case 'Admin': return '/admin-dashboard';
            default: return '/';
        }
    };

    return (
        <header className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-50 transition-all duration-300">
            <div className="container mx-auto px-4 h-[72px] flex items-center justify-between">
                <Link to={getDashboardLink()} className="text-3xl font-black bg-gradient-to-r from-red-600 to-rose-500 bg-clip-text text-transparent tracking-tighter hover:scale-105 transition-transform duration-300 lowercase">
                    tomato
                </Link>

                <nav className="flex items-center gap-6">
                    {userInfo ? (
                        <div className="flex items-center gap-6">
                            {userInfo.role === 'Customer' && (
                                <>
                                    <Link to="/my-orders" className="flex items-center gap-1.5 text-slate-600 hover:text-red-500 font-semibold transition-colors">
                                        <Package size={20} /> My Orders
                                    </Link>
                                    <Link to="/cart" className="relative text-slate-600 hover:text-red-500 transition-colors">
                                        <ShoppingCart size={24} />
                                        {cartItems.length > 0 && (
                                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-bounce shadow-md">
                                                {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                                            </span>
                                        )}
                                    </Link>
                                </>
                            )}
                            <span className="text-slate-700 font-semibold flex items-center gap-2 bg-slate-100/80 px-4 py-2 rounded-full border border-slate-200/50 shadow-sm transition-colors">
                                <User size={18} className="text-red-500" />
                                {userInfo.name}
                                <span className="text-xs uppercase tracking-wider text-slate-500 font-bold ml-1">({userInfo.role})</span>
                            </span>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 text-slate-500 hover:text-red-600 font-semibold transition-colors group"
                            >
                                <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" /> Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-6">
                            <Link to="/cart" className="relative text-slate-600 hover:text-red-500 transition-colors">
                                <ShoppingCart size={24} />
                                {cartItems.length > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-bounce shadow-md">
                                        {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                                    </span>
                                )}
                            </Link>
                            <Link to="/login" className="text-slate-600 hover:text-slate-900 font-semibold transition-colors">Log in</Link>
                            <Link to="/register" className="bg-gradient-to-r from-red-600 to-rose-500 text-white px-6 py-2.5 rounded-full font-bold hover:shadow-lg hover:shadow-red-500/30 hover:-translate-y-0.5 transition-all duration-300">Sign up</Link>
                        </div>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;
