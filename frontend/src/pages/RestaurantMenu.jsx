import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { Star, Clock, MapPin, Search } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import toast from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';

const RestaurantMenu = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const [restaurant, setRestaurant] = useState(null);
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const handleAddToCart = (item) => {
        try {
            dispatch(addToCart({
                menuItem: item._id,
                name: item.name,
                price: item.price,
                restaurantId: restaurant._id,
            }));
            toast.success(`Added ${item.name} to cart!`);
        } catch (error) {
            toast.error(error.message);
        }
    };

    useEffect(() => {
        const fetchRestaurantData = async () => {
            try {
                const [resData, menuData] = await Promise.all([
                    api.get(`/restaurants/${id}`),
                    api.get(`/menu/${id}`)
                ]);
                setRestaurant(resData.data);
                setMenuItems(menuData.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching restaurant data:', error);
                setLoading(false);
            }
        };
        fetchRestaurantData();
    }, [id]);

    if (loading) return (
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <Skeleton className="h-10 w-1/3 mb-4" variant="text" />
                <Skeleton className="h-6 w-1/4 mb-2" variant="text" />
                <Skeleton className="h-6 w-1/5" variant="text" />
            </div>
            <div className="mt-8">
                <Skeleton className="h-8 w-1/4 mb-6" variant="text" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4">
                            <div className="flex-1">
                                <Skeleton className="h-6 w-3/4 mb-2" variant="text" />
                                <Skeleton className="h-5 w-1/4 mb-4" variant="text" />
                                <Skeleton className="h-4 w-full mb-1" variant="text" />
                                <Skeleton className="h-4 w-5/6" variant="text" />
                            </div>
                            <Skeleton className="w-32 h-32 flex-shrink-0" variant="rectangular" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
    if (!restaurant) return <div className="text-center py-20 text-xl font-medium text-red-500">Restaurant not found</div>;

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Restaurant Header */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight text-gray-900 mb-2">{restaurant.name}</h1>
                        <p className="text-lg text-gray-600 mb-1">{restaurant.cuisineTypes?.join(', ')}</p>
                        <p className="text-gray-500 flex items-center gap-1"><MapPin size={16} /> {restaurant.address}</p>
                    </div>
                    <div className="bg-green-700 text-white p-3 rounded-lg flex flex-col items-center shadow-lg">
                        <div className="flex items-center text-xl font-bold">{restaurant.rating || 'New'} <Star size={20} className="ml-1" fill="currentColor" /></div>
                        <div className="text-xs mt-1 border-t border-green-600 pt-1">Delivery Reviews</div>
                    </div>
                </div>
            </div>

            {/* Menu Section */}
            <div className="mt-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Online</h2>

                {menuItems.length === 0 ? (
                    <div className="bg-white p-8 rounded-xl border border-gray-100 text-center text-gray-500">
                        No menu items available currently.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {menuItems.map((item) => (
                            <div key={item._id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between gap-4 hover:shadow-md transition">
                                <div className="flex-1">
                                    <div className={`w-4 h-4 rounded-sm border mb-1 flex items-center justify-center ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                                        <div className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`}></div>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-800 line-clamp-1">{item.name}</h3>
                                    <div className="font-semibold text-gray-800 mb-2">${item.price.toFixed(2)}</div>
                                    <p className="text-sm text-gray-500 line-clamp-2">{item.description}</p>
                                </div>

                                <div className="relative w-32 h-32 flex-shrink-0">
                                    <img
                                        src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'}
                                        alt={item.name}
                                        className="w-full h-full object-cover rounded-xl"
                                    />
                                    <button
                                        onClick={() => handleAddToCart(item)}
                                        className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white text-zomato-red font-bold py-1.5 px-6 rounded-lg shadow border border-gray-200 hover:bg-gray-50 transition uppercase text-sm"
                                    >
                                        Add
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RestaurantMenu;
