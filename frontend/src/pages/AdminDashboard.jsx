import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Shield, Users, Store, TrendingUp, CheckCircle, XCircle, Tag } from 'lucide-react';

const AdminDashboard = () => {
    const { userInfo } = useSelector((state) => state.auth);
    const [restaurants, setRestaurants] = useState([]);
    const [riders, setRiders] = useState([]);
    const [coupons, setCoupons] = useState([]);
    const [stats, setStats] = useState({ totalUsers: 0, activeRestaurants: 0, totalRevenue: 0 });
    const [activeTab, setActiveTab] = useState('restaurants'); // restaurants, riders, analytics, coupons

    // Coupon form state
    const [newCoupon, setNewCoupon] = useState({
        code: '',
        discountType: 'percentage',
        discountValue: '',
        minOrderValue: '',
        expiryDate: ''
    });

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                const resData = await api.get('/admin/restaurants', config);
                const ridData = await api.get('/admin/riders', config);
                const statsData = await api.get('/admin/stats', config);
                const couponsData = await api.get('/coupons', config);

                setRestaurants(resData.data);
                setRiders(ridData.data);
                setStats(statsData.data);
                setCoupons(couponsData.data);
            } catch (err) {
                console.error(err);
                toast.error('Failed to load admin data');
            }
        };

        fetchAdminData();
    }, [userInfo.token]);

    const handleApproval = async (id, status, type) => {
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await api.put(`/admin/${type}/${id}/approve`, { isApproved: status }, config);

            toast.success(status ? 'Approved successfully' : 'Approval revoked');

            if (type === 'restaurants') {
                setRestaurants(restaurants.map(r => r._id === id ? { ...r, isApproved: status } : r));
            } else {
                setRiders(riders.map(r => r._id === id ? { ...r, isApproved: status } : r));
            }
        } catch (err) {
            toast.error('Action failed');
        }
    };

    const handleCreateCoupon = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await api.post('/coupons', newCoupon, config);
            setCoupons([data, ...coupons]);
            setNewCoupon({ code: '', discountType: 'percentage', discountValue: '', minOrderValue: '', expiryDate: '' });
            toast.success('Coupon created successfully');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create coupon');
        }
    };

    const toggleCouponStatus = async (id) => {
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await api.put(`/coupons/${id}/toggle`, {}, config);
            setCoupons(coupons.map(c => c._id === id ? data : c));
            toast.success('Coupon status updated');
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    return (
        <div className="max-w-6xl mx-auto py-8">
            <div className="flex items-center gap-4 mb-8">
                <div className="bg-purple-100 p-3 rounded-xl text-purple-700">
                    <Shield size={32} />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-gray-900">Admin Control Panel</h2>
                    <p className="text-gray-500">Manage platform operations and view analytics</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-8 overflow-x-auto">
                <button
                    onClick={() => setActiveTab('restaurants')}
                    className={`px-8 py-4 font-bold border-b-4 whitespace-nowrap transition-colors ${activeTab === 'restaurants' ? 'border-zomato-red text-zomato-red' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    <Store size={18} className="inline mr-2" />
                    Restaurants
                </button>
                <button
                    onClick={() => setActiveTab('riders')}
                    className={`px-8 py-4 font-bold border-b-4 whitespace-nowrap transition-colors ${activeTab === 'riders' ? 'border-zomato-red text-zomato-red' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    <Users size={18} className="inline mr-2" />
                    Riders
                </button>
                <button
                    onClick={() => setActiveTab('analytics')}
                    className={`px-8 py-4 font-bold border-b-4 whitespace-nowrap transition-colors ${activeTab === 'analytics' ? 'border-zomato-red text-zomato-red' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    <TrendingUp size={18} className="inline mr-2" />
                    Platform Analytics
                </button>
                <button
                    onClick={() => setActiveTab('coupons')}
                    className={`px-8 py-4 font-bold border-b-4 whitespace-nowrap transition-colors ${activeTab === 'coupons' ? 'border-zomato-red text-zomato-red' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    <Tag size={18} className="inline mr-2" />
                    Discount Coupons
                </button>
            </div>

            {activeTab === 'restaurants' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                                <th className="p-4 font-semibold">Restaurant Name</th>
                                <th className="p-4 font-semibold">Owner ID</th>
                                <th className="p-4 font-semibold">Location</th>
                                <th className="p-4 font-semibold text-center">Status</th>
                                <th className="p-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {restaurants.map(restaurant => (
                                <tr key={restaurant._id} className="hover:bg-gray-50 transition">
                                    <td className="p-4 font-bold text-gray-800">{restaurant.name}</td>
                                    <td className="p-4 text-gray-600">...{restaurant.ownerId.slice(-6)}</td>
                                    <td className="p-4 text-gray-600 truncate max-w-xs">{restaurant.address}</td>
                                    <td className="p-4 text-center">
                                        {restaurant.isApproved ? (
                                            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold uppercase">Approved</span>
                                        ) : (
                                            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold uppercase">Pending</span>
                                        )}
                                    </td>
                                    <td className="p-4 flex gap-2 justify-end">
                                        <button
                                            onClick={() => handleApproval(restaurant._id, true, 'restaurants')}
                                            disabled={restaurant.isApproved}
                                            className="text-green-600 hover:bg-green-50 p-2 rounded transition disabled:opacity-30 disabled:hover:bg-transparent"
                                        >
                                            <CheckCircle size={20} />
                                        </button>
                                        <button
                                            onClick={() => handleApproval(restaurant._id, false, 'restaurants')}
                                            className="text-red-600 hover:bg-red-50 p-2 rounded transition"
                                        >
                                            <XCircle size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {restaurants.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-500">No restaurants found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'riders' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                                <th className="p-4 font-semibold">Rider Name</th>
                                <th className="p-4 font-semibold">Email</th>
                                <th className="p-4 font-semibold">Phone</th>
                                <th className="p-4 font-semibold text-center">Status</th>
                                <th className="p-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {riders.map(rider => (
                                <tr key={rider._id} className="hover:bg-gray-50 transition">
                                    <td className="p-4 font-bold text-gray-800">{rider.name}</td>
                                    <td className="p-4 text-gray-600">{rider.email}</td>
                                    <td className="p-4 text-gray-600">{rider.phone}</td>
                                    <td className="p-4 text-center">
                                        {rider.isApproved ? (
                                            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold uppercase">Approved</span>
                                        ) : (
                                            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold uppercase">Pending</span>
                                        )}
                                    </td>
                                    <td className="p-4 flex gap-2 justify-end">
                                        <button
                                            onClick={() => handleApproval(rider._id, true, 'riders')}
                                            disabled={rider.isApproved}
                                            className="text-green-600 hover:bg-green-50 p-2 rounded transition disabled:opacity-30 disabled:hover:bg-transparent"
                                        >
                                            <CheckCircle size={20} />
                                        </button>
                                        <button
                                            onClick={() => handleApproval(rider._id, false, 'riders')}
                                            className="text-red-600 hover:bg-red-50 p-2 rounded transition"
                                        >
                                            <XCircle size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {riders.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-500">No riders found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'analytics' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                        <div className="bg-blue-100 p-4 rounded-xl text-blue-600">
                            <Users size={28} />
                        </div>
                        <div>
                            <p className="text-gray-500 text-sm font-semibold uppercase">Total Users</p>
                            <p className="text-3xl font-black text-gray-900">{stats.totalUsers}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                        <div className="bg-orange-100 p-4 rounded-xl text-orange-600">
                            <Store size={28} />
                        </div>
                        <div>
                            <p className="text-gray-500 text-sm font-semibold uppercase">Active Restaurants</p>
                            <p className="text-3xl font-black text-gray-900">{stats.activeRestaurants}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                        <div className="bg-green-100 p-4 rounded-xl text-green-600">
                            <TrendingUp size={28} />
                        </div>
                        <div>
                            <p className="text-gray-500 text-sm font-semibold uppercase">Delivered Revenue</p>
                            <p className="text-3xl font-black text-zomato-red">${stats.totalRevenue.toFixed(2)}</p>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'coupons' && (
                <div className="space-y-8">
                    {/* Create Coupon Form */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                        <h3 className="text-2xl font-bold text-gray-900 mb-6">Create New Promo Code</h3>
                        <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Coupon Code</label>
                                <input type="text" value={newCoupon.code} onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} required placeholder="e.g. WELCOME50" className="w-full border rounded-lg p-3 uppercase" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Discount Type</label>
                                <select value={newCoupon.discountType} onChange={e => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="w-full border rounded-lg p-3">
                                    <option value="percentage">Percentage (%)</option>
                                    <option value="fixed">Fixed Amount ($)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Discount Value</label>
                                <input type="number" value={newCoupon.discountValue} onChange={e => setNewCoupon({ ...newCoupon, discountValue: e.target.value })} required min="1" placeholder={newCoupon.discountType === 'percentage' ? 'e.g. 20' : 'e.g. 15'} className="w-full border rounded-lg p-3" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Min Order Value ($)</label>
                                <input type="number" value={newCoupon.minOrderValue} onChange={e => setNewCoupon({ ...newCoupon, minOrderValue: e.target.value })} required min="0" placeholder="e.g. 50" className="w-full border rounded-lg p-3" />
                            </div>
                            <div className="md:col-span-2 lg:col-span-3">
                                <label className="block text-sm font-bold text-gray-700 mb-1">Expiry Date</label>
                                <input type="date" value={newCoupon.expiryDate} onChange={e => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })} required min={new Date().toISOString().split('T')[0]} className="w-full border rounded-lg p-3" />
                            </div>
                            <div className="flex items-end md:col-span-2 lg:col-span-1">
                                <button type="submit" className="w-full bg-zomato-red text-white py-3 rounded-lg font-bold hover:bg-red-600 transition shadow-lg shadow-red-200">
                                    Generate Code
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Coupons List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                                    <th className="p-4 font-semibold">Code</th>
                                    <th className="p-4 font-semibold text-center">Discount</th>
                                    <th className="p-4 font-semibold text-center">Min Order</th>
                                    <th className="p-4 font-semibold text-center">Expires</th>
                                    <th className="p-4 font-semibold text-center">Status</th>
                                    <th className="p-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {coupons.map(coupon => {
                                    const isExpired = new Date() > new Date(coupon.expiryDate);
                                    return (
                                        <tr key={coupon._id} className="hover:bg-gray-50 transition">
                                            <td className="p-4 font-black text-gray-900 tracking-wider">
                                                <span className="bg-gray-100 px-3 py-1 rounded-md border border-gray-200 border-dashed">{coupon.code}</span>
                                            </td>
                                            <td className="p-4 font-bold text-center text-zomato-red">
                                                {coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `$${coupon.discountValue} OFF`}
                                            </td>
                                            <td className="p-4 text-gray-600 text-center">${coupon.minOrderValue}</td>
                                            <td className={`p-4 text-center font-medium ${isExpired ? 'text-red-500' : 'text-gray-600'}`}>
                                                {new Date(coupon.expiryDate).toLocaleDateString()}
                                                {isExpired && <span className="block text-xs uppercase bg-red-100 text-red-600 rounded px-2 py-0.5 mt-1">Expired</span>}
                                            </td>
                                            <td className="p-4 text-center">
                                                {coupon.isActive ? (
                                                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold uppercase">Active</span>
                                                ) : (
                                                    <span className="bg-gray-200 text-gray-600 px-3 py-1 rounded-full text-xs font-bold uppercase">Inactive</span>
                                                )}
                                            </td>
                                            <td className="p-4 flex gap-2 justify-end">
                                                <button
                                                    onClick={() => toggleCouponStatus(coupon._id)}
                                                    className={`p-2 rounded transition font-bold text-xs ${coupon.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                                                >
                                                    {coupon.isActive ? 'Disable' : 'Enable'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {coupons.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="p-8 text-center text-gray-500">No discount coupons generated yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
