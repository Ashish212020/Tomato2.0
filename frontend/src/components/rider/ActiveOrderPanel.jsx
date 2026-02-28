import { MapPin, Navigation, Package, Check } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const ActiveOrderPanel = ({ activeOrder, userInfo, setActiveOrder, completeDelivery, isSimulating, setIsSimulating }) => {
    if (!activeOrder) {
        return (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <Navigation className="text-zomato-red" /> Active Delivery
                </h3>
                <div className="text-center py-12 text-gray-500">
                    <MapPin size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-lg">No active delivery</p>
                    <p className="text-sm">Wait for restaurant pings or stay online</p>
                </div>
            </div>
        );
    }

    const handlePickUp = async () => {
        try {
            const { data } = await api.put(`/orders/${activeOrder._id}/status`,
                { status: 'Picked_Up' },
                { headers: { Authorization: `Bearer ${userInfo.token}` } }
            );
            setActiveOrder(data);
            toast.success('Status updated to Picked Up!');
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Navigation className="text-zomato-red" /> Active Delivery
            </h3>

            <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
                    <p className="text-sm font-bold text-blue-800 uppercase mb-2">Pick up from</p>
                    <p className="font-bold text-gray-900">{activeOrder.restaurantId?.name || "Restaurant"}</p>
                </div>

                <div className="bg-green-50 border border-green-100 p-4 rounded-xl">
                    <p className="text-sm font-bold text-green-800 uppercase mb-2">Deliver to</p>
                    <p className="font-bold text-gray-900">{activeOrder.deliveryAddress}</p>
                    <p className="text-sm text-gray-600 mt-1">Order #{activeOrder._id.substring(activeOrder._id.length - 6)}</p>
                    <span className="inline-block mt-2 bg-slate-200 text-slate-700 text-xs font-bold px-2 py-1 rounded uppercase">Current Status: {(activeOrder.status || 'Accepted').replace('_', ' ')}</span>
                </div>

                <div className="flex flex-col gap-3">
                    <button
                        onClick={() => setIsSimulating(!isSimulating)}
                        className={`w-full font-bold py-3 rounded-xl transition shadow flex justify-center items-center gap-2 ${isSimulating ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-orange-200' : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 shadow-sm'}`}
                    >
                        <MapPin size={20} />
                        {isSimulating ? 'Stop Tracking Signal' : 'Start GPS Tracking Signal'}
                    </button>

                    {activeOrder.status !== 'Picked_Up' ? (
                        <button
                            onClick={handlePickUp}
                            className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 flex justify-center items-center gap-2"
                        >
                            <Package size={20} /> Mark as Picked Up
                        </button>
                    ) : (
                        <button
                            onClick={completeDelivery}
                            className="w-full bg-green-600 text-white font-bold py-4 rounded-xl hover:bg-green-700 transition shadow-lg shadow-green-200 flex justify-center items-center gap-2"
                        >
                            <Check size={20} /> Complete Delivery
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ActiveOrderPanel;
