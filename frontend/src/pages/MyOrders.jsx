import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import { Package, Clock, CheckCircle, MapPin, AlertCircle, ChevronRight, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const { userInfo } = useSelector((state) => state.auth);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${userInfo.token}` },
                };
                const { data } = await api.get('/orders/myorders', config);
                setOrders(data);
            } catch (error) {
                console.error('Error fetching orders:', error);
                toast.error('Failed to load your orders.');
            } finally {
                setLoading(false);
            }
        };

        if (userInfo) {
            fetchOrders();
        }
    }, [userInfo]);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500 border-t-transparent"></div>
            </div>
        );
    }

    const activeStatuses = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Picked_Up'];
    const activeOrders = orders.filter(order => activeStatuses.includes(order.status));
    const pastOrders = orders.filter(order => !activeStatuses.includes(order.status));

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'Accepted': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'Preparing': return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'Ready':
            case 'Picked_Up': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
            case 'Delivered': return 'bg-green-100 text-green-800 border-green-200';
            case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const OrderCard = ({ order, isActive }) => {
        const date = new Date(order.createdAt).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
        });

        // Generate a summary string (e.g., "1 x Pizza, 2 x Coke")
        const itemsSummary = order.items.map(item => `${item.quantity} x ${item.name || 'Item'}`).join(', ');

        return (
            <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100 overflow-hidden group">
                <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                                {order.restaurantId?.bannerImage ? (
                                    <img src={order.restaurantId.bannerImage} alt={order.restaurantId.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                                        <Package size={24} />
                                    </div>
                                )}
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 group-hover:text-red-500 transition-colors">
                                    {order.restaurantId?.name || 'Unknown Restaurant'}
                                </h3>
                                <p className="text-sm text-gray-500 mb-1">{order.restaurantId?.address || 'Location unavailable'}</p>
                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${getStatusColor(order.status)}`}>
                                    {order.status.replace('_', ' ')}
                                </span>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-medium text-gray-500">{date}</p>
                            <p className="text-lg font-black text-gray-900 mt-1">${order.totalAmount.toFixed(2)}</p>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4 mb-4">
                        <p className="text-sm text-gray-600 line-clamp-2">
                            <span className="font-semibold text-gray-900 block mb-1">Items ordered:</span>
                            {itemsSummary}
                        </p>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                        <p className="text-xs text-gray-400 font-mono">Order ID: {order._id.substring(0, 8)}...</p>

                        {isActive ? (
                            <Link
                                to={`/order-tracking/${order._id}`}
                                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-xl font-bold transition-colors shadow-sm shadow-green-500/30"
                            >
                                <MapPin size={18} /> Track Order
                            </Link>
                        ) : (
                            <Link
                                to={`/restaurant/${order.restaurantId?._id}`}
                                className="flex items-center gap-2 bg-white border-2 border-slate-200 hover:border-red-500 text-slate-700 hover:text-red-500 px-5 py-2 rounded-xl font-bold transition-colors"
                            >
                                Reorder <ChevronRight size={18} />
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-4xl mx-auto py-8">
            <h1 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">My Orders</h1>

            {orders.length === 0 ? (
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Package size={40} className="text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h2>
                    <p className="text-gray-500 mb-8 max-w-sm mx-auto">Looks like you haven't placed any orders yet. Explore restaurants and grab something delicious!</p>
                    <Link to="/" className="bg-gradient-to-r from-red-600 to-rose-500 text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-red-500/30 transition-all">
                        Browse Restaurants
                    </Link>
                </div>
            ) : (
                <div className="space-y-12">
                    {/* Active Orders Section */}
                    {activeOrders.length > 0 && (
                        <section>
                            <div className="flex items-center gap-2 mb-6 border-b border-gray-200 pb-3">
                                <Clock size={24} className="text-green-500 animate-pulse" />
                                <h2 className="text-2xl font-bold text-gray-900">Active Orders</h2>
                                <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full ml-2">
                                    {activeOrders.length}
                                </span>
                            </div>
                            <div className="grid gap-6">
                                {activeOrders.map(order => (
                                    <OrderCard key={order._id} order={order} isActive={true} />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Past Orders Section */}
                    {pastOrders.length > 0 && (
                        <section>
                            <div className="flex items-center gap-2 mb-6 border-b border-gray-200 pb-3">
                                <CheckCircle size={24} className="text-gray-400" />
                                <h2 className="text-2xl font-bold text-gray-900">Past Orders</h2>
                            </div>
                            <div className="grid gap-6">
                                {pastOrders.map(order => (
                                    <OrderCard key={order._id} order={order} isActive={false} />
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            )}
        </div>
    );
};

export default MyOrders;
