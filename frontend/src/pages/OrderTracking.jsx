import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import { io } from 'socket.io-client';
import { CheckCircle, Clock, MapPin, Package, Bike, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';

const OrderTracking = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [socket, setSocket] = useState(null);
    const [riderLocation, setRiderLocation] = useState(null); // [lat, lng]
    const { userInfo } = useSelector((state) => state.auth);

    useEffect(() => {
        // Basic polling or initial fetch
        const fetchOrder = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${userInfo?.token}` },
                };
                const { data } = await api.get(`/orders/${id}`, config);
                setOrder(data);

                // If it's a test/mock, set a default location
                if (data.restaurantId?.location?.coordinates) {
                    const coords = data.restaurantId.location.coordinates;
                    if (coords && coords.length === 2 && !isNaN(coords[0])) {
                        setRiderLocation([coords[1], coords[0]]);
                    }
                }
            } catch (error) {
                console.error('Error fetching order', error);
                toast.error('Failed to load order details');
            }
        };
        fetchOrder();

        // Setup Socket.IO connection
        const socketUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const newSocket = io(socketUrl);
        setSocket(newSocket);

        return () => newSocket.close();
    }, [id, userInfo?.token]);

    useEffect(() => {
        if (socket && userInfo) {
            socket.emit('join', `customer_${userInfo._id}`);
            socket.emit('join', `order_${id}`); // To receive location updates

            socket.on('orderStatusUpdated', (updatedOrder) => {
                if (updatedOrder._id === id) {
                    setOrder(updatedOrder);
                }
            });

            socket.on('riderAssigned', (updatedOrder) => {
                if (updatedOrder._id === id) {
                    setOrder(updatedOrder);
                    toast.success('A rider has been assigned to your order!');
                }
            });

            socket.on('locationUpdated', (coords) => {
                if (coords && coords.lat && coords.lng) {
                    setRiderLocation([coords.lat, coords.lng]);
                }
            });
        }
    }, [socket, id, userInfo]);

    if (!order) return <div className="text-center py-20 animate-pulse font-bold text-gray-500">Loading order details...</div>;

    const getStatusStep = () => {
        const statuses = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Picked_Up', 'Delivered'];
        return statuses.indexOf(order?.status || 'Pending');
    };

    const steps = [
        { title: 'Order Placed', icon: <Package />, index: 0 },
        { title: 'Accepted', icon: <CheckCircle />, index: 1 },
        { title: 'Preparing', icon: <Clock />, index: 2 },
        { title: 'Ready', icon: <Package />, index: 3 },
        { title: 'On the Way', icon: <Bike />, index: 4 },
        { title: 'Delivered', icon: <MapPin />, index: 5 },
    ];

    return (
        <div className="max-w-4xl mx-auto py-8 px-4 animate-fade-in-up">
            <h2 className="text-4xl font-black text-slate-900 mb-8 tracking-tight">Track Your Order</h2>

            <div className="bg-white/90 backdrop-blur-xl rounded-[2rem] p-8 shadow-sm border border-slate-100 ring-1 ring-black/[0.02] mb-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 border-b border-slate-100 pb-6 gap-4">
                    <div>
                        <p className="text-sm font-bold text-slate-400 mb-1">ORDER #{order?._id?.toUpperCase()}</p>
                        <h3 className="text-2xl font-black text-slate-800">{order?.restaurantId?.name || 'Restaurant'}</h3>
                    </div>
                    <div>
                        <span className="bg-emerald-50 text-emerald-600 px-6 py-2 rounded-full text-sm font-black uppercase tracking-widest border border-emerald-100">
                            {(order?.status || 'Pending').replace('_', ' ')}
                        </span>
                    </div>
                </div>

                {/* Status Tracker */}
                <div className="relative mb-8 px-4 h-28 flex flex-col justify-center">
                    <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        {/* Shimmering background for incomplete track */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent w-full -translate-x-full animate-[shimmer_2s_infinite]"></div>
                    </div>

                    {/* Active Track Gradient based on Status */}
                    <div
                        className={`absolute left-8 top-1/2 -translate-y-1/2 h-1.5 rounded-full transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${getStatusStep() >= 5 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' :
                            getStatusStep() >= 4 ? 'bg-gradient-to-r from-blue-400 to-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]' :
                                getStatusStep() >= 3 ? 'bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]' :
                                    getStatusStep() >= 2 ? 'bg-gradient-to-r from-amber-300 to-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]' :
                                        'bg-gradient-to-r from-zomato-red to-rose-500 shadow-[0_0_10px_rgba(225,29,72,0.5)]'
                            }`}
                        style={{ width: `calc(${(Math.max(getStatusStep(), 0) / 5) * 100}% - 4rem + ${(getStatusStep() / 5) * 4}rem)` }}
                    ></div>

                    <div className="relative flex justify-between">
                        {steps.map((step) => {
                            const isCompleted = getStatusStep() >= step.index;
                            const isCurrent = getStatusStep() === step.index;

                            // Determine specific color themes per step when active
                            let activeColorTheme = 'bg-zomato-red text-white shadow-red-500/30 ring-red-100';
                            let completedColorTheme = 'bg-rose-500 text-white border-transparent';
                            let textColorTheme = 'text-zomato-red';

                            if (step.index === 1) { // Accepted
                                activeColorTheme = 'bg-blue-500 text-white shadow-blue-500/30 ring-blue-100';
                                completedColorTheme = 'bg-blue-400 text-white border-transparent';
                                textColorTheme = 'text-blue-500';
                            } else if (step.index === 2) { // Preparing
                                activeColorTheme = 'bg-amber-500 text-white shadow-amber-500/30 ring-amber-100';
                                completedColorTheme = 'bg-amber-400 text-white border-transparent';
                                textColorTheme = 'text-amber-500';
                            } else if (step.index === 3) { // Ready
                                activeColorTheme = 'bg-orange-500 text-white shadow-orange-500/30 ring-orange-100';
                                completedColorTheme = 'bg-orange-400 text-white border-transparent';
                                textColorTheme = 'text-orange-500';
                            } else if (step.index === 4) { // On the Way
                                activeColorTheme = 'bg-indigo-500 text-white shadow-indigo-500/30 ring-indigo-100';
                                completedColorTheme = 'bg-indigo-400 text-white border-transparent';
                                textColorTheme = 'text-indigo-500';
                            } else if (step.index === 5) { // Delivered
                                activeColorTheme = 'bg-emerald-500 text-white shadow-emerald-500/30 ring-emerald-100';
                                completedColorTheme = 'bg-emerald-500 text-white border-transparent';
                                textColorTheme = 'text-emerald-500';
                            }

                            return (
                                <div key={step.title} className="flex flex-col items-center group relative cursor-default">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center relative z-10 transition-all duration-700 ease-out shadow-sm border-2 ${isCurrent ? `${activeColorTheme} scale-125 ring-4 animate-bounce-slow border-transparent` :
                                        isCompleted ? completedColorTheme : 'bg-white border-slate-200 text-slate-300'
                                        }`}>
                                        {step.icon}
                                    </div>
                                    <span className={`absolute -bottom-10 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-center w-24 transition-all duration-500 ${isCurrent ? `${textColorTheme} scale-110 translate-y-1` :
                                        isCompleted ? 'text-slate-600' : 'text-slate-300'
                                        }`}>
                                        {step.title}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Live Tracker UI Component replacing Leaflet map */}
                    <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-sm border border-slate-100 ring-1 ring-black/[0.02] flex flex-col h-full overflow-hidden relative">
                        <div className="flex justify-between items-center mb-6 z-10">
                            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                                <Navigation className="text-blue-500" /> Live Location Tracking
                            </h3>
                            {riderLocation && (
                                <span className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full animate-pulse">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> SIGNAL ACTIVE
                                </span>
                            )}
                        </div>

                        <div className="flex-1 w-full bg-slate-900 rounded-2xl overflow-hidden relative min-h-[300px] flex items-center justify-center border-4 border-slate-800">
                            {/* Decorative Grid Pattern */}
                            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

                            {riderLocation ? (
                                <div className="relative flex flex-col items-center justify-center animate-fade-in">
                                    {/* Radar Animation Rings */}
                                    <div className="absolute w-64 h-64 border border-blue-500/30 rounded-full animate-ping pointer-events-none duration-[3000ms]"></div>
                                    <div className="absolute w-48 h-48 border border-blue-400/30 rounded-full animate-ping pointer-events-none duration-[2000ms] delay-75"></div>
                                    <div className="absolute w-32 h-32 border border-blue-400/50 rounded-full animate-ping pointer-events-none duration-[1000ms] delay-150"></div>

                                    {/* Center Dot */}
                                    <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.5)] z-10">
                                        <Bike className="text-white w-8 h-8" />
                                    </div>

                                    {/* Coordinates Readout */}
                                    <div className="mt-8 text-center bg-slate-800/80 backdrop-blur px-6 py-3 rounded-xl border border-slate-700/50">
                                        <p className="text-blue-400 text-xs font-bold tracking-widest uppercase mb-1">Rider Coordinates</p>
                                        <p className="text-white font-mono text-sm">{riderLocation[0].toFixed(5)}° N, {riderLocation[1].toFixed(5)}° E</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center flex-col text-slate-500 p-8 text-center z-10">
                                    <MapPin size={48} className="mb-4 opacity-20" />
                                    <p className="text-lg font-bold text-slate-300">Awaiting GPS Signal...</p>
                                    <p className="text-sm font-medium mt-2 text-slate-500">Live tracking will activate automatically once the rider begins movement.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Rider Info Card */}
                    {order?.riderId ? (
                        <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-8 rounded-[2rem] shadow-lg shadow-blue-500/20 text-white relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 transition-transform duration-500 group-hover:scale-110"></div>

                            <h3 className="text-sm font-bold uppercase tracking-widest text-blue-200 mb-6 flex items-center gap-2">
                                <Bike size={16} /> Delivery Partner
                            </h3>

                            <div className="flex items-center gap-4 relative z-10">
                                <div className="w-16 h-16 bg-white rounded-2xl p-1 flex-shrink-0">
                                    <div className="w-full h-full bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden">
                                        <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${order.riderId?.name || 'R'}&backgroundColor=e2e8f0&textColor=475569`} alt="Rider" className="w-full h-full object-cover" />
                                    </div>
                                </div>
                                <div>
                                    <p className="text-2xl font-black leading-tight mb-1">{order.riderId?.name || 'Rider'}</p>
                                    <p className="text-blue-200 font-medium flex items-center gap-1.5 bg-black/10 px-3 py-1 rounded-lg inline-flex backdrop-blur-sm">
                                        {order.riderId?.phone || 'Contact Info Hidden'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] border-2 border-dashed border-slate-200 text-center flex flex-col items-center justify-center h-48">
                            <Clock className="text-slate-300 w-10 h-10 mb-3" />
                            <p className="font-bold text-slate-600">Assigning Rider...</p>
                            <p className="text-sm text-slate-400 mt-1">We're finding the best partner.</p>
                        </div>
                    )}

                    {/* Order Details Card */}
                    <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-sm border border-slate-100 border-t-8 border-t-slate-800 ring-1 ring-black/[0.02]">
                        <h3 className="text-xl font-black text-slate-800 mb-6 border-b border-slate-100 pb-4">Order Summary</h3>
                        <div className="space-y-4 mb-6">
                            {(order?.items || []).map((item, idx) => (
                                <div key={item?._id || idx} className="flex justify-between items-center text-slate-600 font-medium border-b border-slate-50 pb-4">
                                    <span className="flex-1 pr-4 line-clamp-1"><span className="font-bold text-slate-800 mr-2">{item?.quantity || 1} ×</span> {item?.menuItem?.name || item?.name || 'Unknown Item'}</span>
                                    <span className="flex-shrink-0 tracking-tight">${((item?.quantity || 1) * (item?.price || 0)).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between items-center font-black text-2xl text-slate-900 border-t border-slate-100 pt-6">
                            <span>Total</span>
                            <span className="bg-slate-50 text-slate-900 px-4 py-1.5 rounded-xl border border-slate-200">${(order?.totalAmount || 0).toFixed(2)}</span>
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-100">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Delivery Address</p>
                            <p className="text-sm font-medium text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100">{order?.deliveryAddress || 'Address not provided'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderTracking;
