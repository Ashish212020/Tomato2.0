import { Package } from 'lucide-react';

const LiveOrders = ({ orders, updateOrderStatus }) => {
    return (
        <div className="space-y-6">
            {orders.length === 0 ? (
                <div className="bg-white p-10 text-center rounded-2xl shadow-sm border border-gray-100">
                    <Package size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-xl text-gray-500 font-medium">No live orders at the moment</p>
                </div>
            ) : (
                orders.map(order => (
                    <div key={order._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex-1">
                            <div className="flex items-center gap-4 mb-2">
                                <h3 className="text-xl font-bold text-gray-800">Order #{order._id.substring(order._id.length - 6)}</h3>
                                <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold uppercase">
                                    {order.status}
                                </span>
                            </div>
                            <p className="text-gray-600 mb-4"><span className="font-semibold">Customer:</span> {order.customerId?.name} | <span className="font-semibold">Items:</span> {order.items.length}</p>

                            <div className="flex flex-wrap gap-3">
                                {order.status === 'Pending' && (
                                    <button onClick={() => updateOrderStatus(order._id, 'Accepted')} className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition">
                                        Accept Order
                                    </button>
                                )}
                                {order.status === 'Accepted' && (
                                    <button onClick={() => updateOrderStatus(order._id, 'Preparing')} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition">
                                        Start Preparing
                                    </button>
                                )}
                                {order.status === 'Preparing' && (
                                    <button onClick={() => updateOrderStatus(order._id, 'Ready')} className="bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition">
                                        Mark as Ready (Assign Rider)
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-2xl font-black text-gray-900">${order.totalAmount.toFixed(2)}</div>
                            <div className="text-sm text-gray-500 mt-1">{new Date(order.createdAt).toLocaleTimeString()}</div>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default LiveOrders;
