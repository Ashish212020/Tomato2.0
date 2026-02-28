import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';
import { MapPin, Navigation, Bike, Check, X, Package } from 'lucide-react';
import ActiveOrderPanel from '../components/rider/ActiveOrderPanel';
import RequestsPanel from '../components/rider/RequestsPanel';
import PerformancePanel from '../components/rider/PerformancePanel';

const RiderDashboard = () => {
    const { userInfo } = useSelector((state) => state.auth);
    // Simulating active orders to accept for rider
    const [availableOrders, setAvailableOrders] = useState([]);
    const [activeOrder, setActiveOrder] = useState(null);
    const [pastOrders, setPastOrders] = useState([]);
    const [totalEarnings, setTotalEarnings] = useState(0);
    const [isAvailable, setIsAvailable] = useState(false);
    const [socket, setSocket] = useState(null);
    const [isApproved, setIsApproved] = useState(userInfo?.isApproved || false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkApproval = async () => {
            try {
                const { data } = await api.get('/users/profile', {
                    headers: { Authorization: `Bearer ${userInfo.token}` }
                });
                setIsApproved(data.isApproved);
            } catch (err) {
                console.error('Failed to fetch profile', err);
            } finally {
                setLoading(false);
            }
        };

        const fetchAvailableOrders = async () => {
            try {
                const { data } = await api.get('/orders/available', {
                    headers: { Authorization: `Bearer ${userInfo.token}` }
                });
                setAvailableOrders(data);
            } catch (err) {
                console.error('Failed to fetch available orders', err);
            }
        };

        const fetchRiderOrders = async () => {
            try {
                // Fetch rider's active and past orders
                const { data } = await api.get('/orders/rider/myorders', {
                    headers: { Authorization: `Bearer ${userInfo.token}` }
                });

                const active = data.find(order => order.status !== 'Delivered');
                if (active) setActiveOrder(active);

                const delivered = data.filter(order => order.status === 'Delivered');
                setPastOrders(delivered);

                // Calculate earnings (assuming simple 10% of totalAmount commission for demo purposes)
                const earnings = delivered.reduce((acc, order) => acc + (order.totalAmount * 0.1), 0);
                setTotalEarnings(earnings);

            } catch (err) {
                console.error('Failed to fetch rider orders', err);
            }
        };

        if (userInfo) {
            checkApproval();
            fetchAvailableOrders();
            fetchRiderOrders();
        }

        const socketUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const newSocket = io(socketUrl);
        setSocket(newSocket);

        return () => newSocket.close();
    }, [userInfo]);

    useEffect(() => {
        if (socket && isAvailable) {
            socket.emit('join', 'riders'); // Join general riders room

            const handleNewOrder = (order) => {
                if (!activeOrder && !order.riderId) {
                    toast('New Delivery Request!', { icon: '🔔' });
                    setAvailableOrders(prev => {
                        // Prevent duplicates
                        const exists = prev.find(o => o._id === order._id);
                        if (exists) return prev;
                        return [order, ...prev];
                    });
                }
            };

            socket.on('orderReadyForRider', handleNewOrder);

            return () => {
                socket.off('orderReadyForRider', handleNewOrder);
            };
        }
    }, [socket, isAvailable, activeOrder]);

    const [isSimulating, setIsSimulating] = useState(false);

    useEffect(() => {
        if (activeOrder && socket && isSimulating) {
            // Mock tracking location logic
            let lat = 28.6139;
            let lng = 77.2090;
            const interval = setInterval(() => {
                // Emit live location updates every 3 seconds
                lat += (Math.random() - 0.2) * 0.005; // slightly drift
                lng += (Math.random() - 0.2) * 0.005;
                socket.emit('updateLocation', {
                    orderId: activeOrder._id,
                    coordinates: { lat, lng } // Match Map format
                });
                toast.success('Rider location updated (Simulated)', { id: 'sim-toast', duration: 1000 });
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [socket, isAvailable, activeOrder, isSimulating]);

    const acceptOrder = async (orderId) => {
        try {
            const { data } = await api.put(`/orders/${orderId}/accept`, {}, {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            setActiveOrder(data);
            setAvailableOrders([]); // Clear others for demo
            toast.success('You have accepted the delivery!');
        } catch (err) {
            toast.error('Failed to accept order');
        }
    };

    const completeDelivery = async () => {
        try {
            await api.put(`/orders/${activeOrder._id}/status`,
                { status: 'Delivered' },
                { headers: { Authorization: `Bearer ${userInfo.token}` } }
            );
            toast.success('Delivery Completed Successfully!');
            setActiveOrder(null);
        } catch (err) {
            toast.error('Could not complete delivery');
        }
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto py-8 space-y-8 animate-pulse">
                <Skeleton className="h-24 w-full" variant="rectangular" />
                <div className="grid md:grid-cols-2 gap-8">
                    <Skeleton className="h-80 w-full" variant="rectangular" />
                    <Skeleton className="h-80 w-full" variant="rectangular" />
                </div>
                <div className="grid md:grid-cols-3 gap-8 mt-8">
                    <Skeleton className="h-48 w-full md:col-span-1" variant="rectangular" />
                    <Skeleton className="h-48 w-full md:col-span-2" variant="rectangular" />
                </div>
            </div>
        );
    }

    if (!isApproved) {
        return (
            <div className="max-w-2xl mx-auto py-12 text-center">
                <div className="bg-white p-10 rounded-2xl shadow-sm border border-orange-200 bg-orange-50">
                    <h2 className="text-3xl font-bold text-orange-800 mb-4">Pending Admin Verification</h2>
                    <p className="text-orange-700 font-medium">Your rider account for {userInfo.name} has been created and is awaiting approval by an admin. You will be able to go online and accept orders once verified.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-8 space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-4 mb-4 md:mb-0">
                    <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                        <Bike size={32} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Rider Partner</h2>
                        <p className="text-gray-500">Welcome back, {userInfo.name}</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className={`font-bold ${isAvailable ? 'text-green-600' : 'text-gray-500'}`}>
                        {isAvailable ? 'Online & Taking Orders' : 'Offline'}
                    </span>
                    <button
                        onClick={() => setIsAvailable(!isAvailable)}
                        className={`relative w-16 h-8 rounded-full transition-colors ${isAvailable ? 'bg-green-500' : 'bg-gray-300'}`}
                    >
                        <span className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${isAvailable ? 'translate-x-8' : 'translate-x-0'}`}></span>
                    </button>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <ActiveOrderPanel
                    activeOrder={activeOrder}
                    userInfo={userInfo}
                    setActiveOrder={setActiveOrder}
                    completeDelivery={completeDelivery}
                    isSimulating={isSimulating}
                    setIsSimulating={setIsSimulating}
                />

                <RequestsPanel
                    isAvailable={isAvailable}
                    availableOrders={availableOrders}
                    setAvailableOrders={setAvailableOrders}
                    acceptOrder={acceptOrder}
                />
            </div>

            <PerformancePanel totalEarnings={totalEarnings} pastOrders={pastOrders} />
        </div>
    );
};

export default RiderDashboard;
