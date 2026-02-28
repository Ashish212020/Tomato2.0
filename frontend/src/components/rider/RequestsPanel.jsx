import { Check, X } from 'lucide-react';

const RequestsPanel = ({ isAvailable, availableOrders, setAvailableOrders, acceptOrder }) => {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Nearby Requests</h3>

            {!isAvailable ? (
                <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    <p>Go online to start receiving delivery requests</p>
                </div>
            ) : availableOrders.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="w-16 h-16 border-4 border-dashed border-zomato-red rounded-full animate-spin"></div>
                        <p className="mt-4 font-medium">Looking for orders near you...</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {availableOrders.map(order => (
                        <div key={order._id} className="border border-gray-100 p-4 rounded-xl shadow-sm hover:shadow-md transition">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h4 className="font-bold text-gray-900">Order from Restaurant</h4>
                                    <p className="text-sm text-gray-500">Total: ${order.totalAmount.toFixed(2)}</p>
                                </div>
                                <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded">
                                    Ready
                                </span>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => acceptOrder(order._id)}
                                    className="flex-1 bg-green-600 text-white py-2 rounded-lg font-bold hover:bg-green-700 transition flex items-center justify-center gap-1"
                                >
                                    <Check size={18} /> Accept
                                </button>
                                <button
                                    onClick={() => setAvailableOrders(availableOrders.filter(o => o._id !== order._id))}
                                    className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-lg font-bold hover:bg-gray-200 transition flex items-center justify-center gap-1"
                                >
                                    <X size={18} /> Reject
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default RequestsPanel;
