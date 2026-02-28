const PerformancePanel = ({ totalEarnings, pastOrders }) => {
    return (
        <div className="grid md:grid-cols-3 gap-8 mt-8">
            <div className="md:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Earnings</h3>
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-6 text-center">
                    <p className="text-emerald-800 font-bold mb-2 uppercase text-sm">Total Earned</p>
                    <p className="text-4xl font-black text-emerald-600">${totalEarnings.toFixed(2)}</p>
                </div>
                <div className="mt-6">
                    <p className="text-gray-500 text-sm">Based on {pastOrders.length} completed deliveries.</p>
                </div>
            </div>

            <div className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Past Deliveries</h3>
                {pastOrders.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <p>No completed deliveries yet.</p>
                    </div>
                ) : (
                    <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                        {pastOrders.map(order => (
                            <div key={order._id} className="border border-gray-100 p-4 rounded-xl flex justify-between items-center bg-gray-50">
                                <div>
                                    <h4 className="font-bold text-gray-900">{order.restaurantId?.name || "Restaurant"}</h4>
                                    <p className="text-sm text-gray-500">To: {order.deliveryAddress}</p>
                                </div>
                                <div className="text-right">
                                    <span className="block font-bold text-emerald-600">+${(order.totalAmount * 0.1).toFixed(2)}</span>
                                    <span className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PerformancePanel;
