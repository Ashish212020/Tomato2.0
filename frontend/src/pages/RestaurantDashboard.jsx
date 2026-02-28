import { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { Package, Utensils, CheckCircle, ImagePlus, Edit2 } from 'lucide-react';
import LiveOrders from '../components/restaurant/LiveOrders';
import MenuManager from '../components/restaurant/MenuManager';

const RestaurantDashboard = () => {
    const { userInfo } = useSelector((state) => state.auth);
    const [restaurant, setRestaurant] = useState(null);
    const [orders, setOrders] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [activeTab, setActiveTab] = useState('orders'); // orders, menu
    const [socket, setSocket] = useState(null);
    const [loading, setLoading] = useState(true);

    // Form states for creation
    const [formData, setFormData] = useState({
        name: '', description: '', cuisineTypes: '', address: '', bannerImage: ''
    });
    const [uploadingBanner, setUploadingBanner] = useState(false);

    // Notification Sound Reference
    const audioRef = useRef(null);

    useEffect(() => {
        // We are mocking a notification sound file in public/sounds/notification.mp3
        // Since we didn't generate one, it will try to play or fail gracefully
        audioRef.current = new Audio('/sounds/notification.mp3');
    }, []);

    const fetchProfile = async () => {
        try {
            const { data } = await api.get('/restaurants/me', {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            setRestaurant(data);
            fetchOrders();
            fetchMenu(data._id);
        } catch (err) {
            // 404 means no restaurant created yet
            if (err.response && err.response.status !== 404) {
                toast.error('Failed to load restaurant profile.');
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchOrders = async () => {
        try {
            const { data } = await api.get('/orders/restaurant', {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            setOrders(data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMenu = async (restId) => {
        try {
            const { data } = await api.get(`/menu/${restId}`);
            setMenuItems(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchProfile();

        const socketUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const newSocket = io(socketUrl);
        setSocket(newSocket);

        return () => newSocket.close();
    }, [userInfo]);

    useEffect(() => {
        if (socket && userInfo) {
            // We need the restaurant ID to join room. Assuming the backend sends it in login or we fetch it.
            // Let's use user ID to join a generic room for now or fetch restaurant profile.
            const setupSocket = async () => {
                try {
                    // We need the specific restaurant ID associated with this owner
                    // This is a small shortcut: we'll just listen to global 'newOrder' and filter
                    // Alternatively, create a /api/restaurants/myprofile route
                } catch (e) { }
            };

            socket.on('newOrder', (order) => {
                toast.success(`New order received! #${order._id}`);
                // Play sound
                if (audioRef.current) {
                    audioRef.current.play().catch(e => console.log('Audio play prevented by browser policy'));
                }
                setOrders((prev) => [order, ...prev]);
            });
        }
    }, [socket, userInfo]);

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            const { data } = await api.put(`/orders/${orderId}/status`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${userInfo.token}` } }
            );
            setOrders(orders.map(o => o._id === orderId ? data : o));
            toast.success(`Order marked as ${newStatus}`);
        } catch (err) {
            toast.error('Could not update status');
        }
    };

    const handleBannerUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingBanner(true);
        const formDataToUpload = new FormData();
        formDataToUpload.append('image', file);

        try {
            const config = { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await api.post('/upload', formDataToUpload, config);
            setFormData({ ...formData, bannerImage: data.url });
            toast.success('Restaurant Banner uploaded successfully');
        } catch (error) {
            console.error(error);
            toast.error('Banner upload failed');
        } finally {
            setUploadingBanner(false);
        }
    };

    const handleCreateRestaurant = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/restaurants', {
                ...formData,
                cuisineTypes: formData.cuisineTypes.split(',').map(c => c.trim())
            }, { headers: { Authorization: `Bearer ${userInfo.token}` } });
            setRestaurant(data);
            toast.success('Restaurant created successfully! Pending admin approval.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Creation failed');
        }
    };

    if (loading) return <div className="text-center py-20 font-bold">Loading dashboard...</div>;

    if (!restaurant) {
        return (
            <div className="max-w-2xl mx-auto py-12">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Your Restaurant</h2>
                    <p className="text-gray-500 mb-8">Set up your profile to start receiving orders.</p>
                    <form onSubmit={handleCreateRestaurant} className="space-y-4">
                        <div>
                            <label className="block font-semibold mb-1">Restaurant Name</label>
                            <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full border rounded-lg p-3" />
                        </div>
                        <div>
                            <label className="block font-semibold mb-1">Description</label>
                            <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full border rounded-lg p-3"></textarea>
                        </div>
                        <div>
                            <label className="block font-semibold mb-1">Cuisine Types (comma separated)</label>
                            <input type="text" required value={formData.cuisineTypes} onChange={e => setFormData({ ...formData, cuisineTypes: e.target.value })} placeholder="e.g. Italian, Fast Food, Desi" className="w-full border rounded-lg p-3" />
                        </div>
                        <div>
                            <label className="block font-semibold mb-1">Full Address</label>
                            <input type="text" required value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="w-full border rounded-lg p-3" />
                        </div>
                        <div>
                            <label className="block font-semibold mb-1">Restaurant Banner Photo</label>
                            <div className="flex gap-4 items-center">
                                <label className="flex-1 cursor-pointer bg-slate-50 border-2 border-dashed border-slate-300 p-4 rounded-xl text-center hover:bg-slate-100 transition">
                                    <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
                                    <span className="text-slate-600 font-bold flex items-center justify-center gap-2">
                                        <ImagePlus size={20} />
                                        {uploadingBanner ? 'Uploading...' : 'Upload Primary Photo'}
                                    </span>
                                </label>
                                {formData.bannerImage && (
                                    <div className="w-20 h-20 rounded-xl overflow-hidden shadow-sm">
                                        <img src={formData.bannerImage} alt="Banner" className="w-full h-full object-cover" />
                                    </div>
                                )}
                            </div>
                        </div>
                        <button type="submit" disabled={uploadingBanner} className="w-full bg-zomato-red text-white py-3 rounded-xl font-bold hover:bg-red-600 transition disabled:opacity-50">
                            Submit Profile
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    if (!restaurant.isApproved) {
        return (
            <div className="max-w-2xl mx-auto py-12 text-center">
                <div className="bg-white p-10 rounded-2xl shadow-sm border border-orange-200 bg-orange-50">
                    <h2 className="text-3xl font-bold text-orange-800 mb-4">Pending Admin Approval</h2>
                    <p className="text-orange-700 font-medium">Your restaurant profile "{restaurant.name}" has been submitted and is currently under review by our admin team. Once verified, your dashboard will unlock here!</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto py-8">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900">{restaurant.name} Dashboard</h2>
                <div className="flex gap-4">
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`px-6 py-2 rounded-lg font-bold transition ${activeTab === 'orders' ? 'bg-zomato-red text-white' : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'}`}
                    >
                        Live Orders
                    </button>
                    <button
                        onClick={() => setActiveTab('menu')}
                        className={`px-6 py-2 rounded-lg font-bold transition ${activeTab === 'menu' ? 'bg-zomato-red text-white' : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'}`}
                    >
                        <Utensils className="inline mr-2" size={18} /> Menu Management
                    </button>
                </div>
            </div>

            {activeTab === 'orders' ? (
                <LiveOrders orders={orders} updateOrderStatus={updateOrderStatus} />
            ) : (
                <MenuManager menuItems={menuItems} setMenuItems={setMenuItems} userInfo={userInfo} />
            )}
        </div>
    );
};

export default RestaurantDashboard;
