import { Link } from 'react-router-dom';
import { Star, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const RestaurantCard = ({ restaurant }) => {
    return (
        <Link to={`/restaurant/${restaurant._id}`} className="group block h-full outline-none">
            <motion.div
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="bg-white rounded-[2rem] p-3 overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100 flex flex-col h-full ring-1 ring-black/[0.03]"
            >
                <div className="relative h-56 overflow-hidden rounded-2xl bg-gray-100 mb-4">
                    <img
                        src={restaurant.bannerImage || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'}
                        alt={restaurant.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    {!restaurant.isOpen && (
                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center">
                            <span className="text-white font-black text-sm tracking-widest bg-red-600/90 px-6 py-2 rounded-full shadow-lg">CLOSED</span>
                        </div>
                    )}
                </div>
                <div className="px-2 pb-2 flex-grow flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-1.5">
                            <h3 className="text-2xl font-black text-slate-800 group-hover:text-red-500 transition-colors line-clamp-1 truncate pr-2">{restaurant.name}</h3>
                            <div className="flex shrink-0 items-center bg-green-600 text-white px-2.5 py-1 rounded-lg text-sm font-bold shadow-sm shadow-green-600/20">
                                {restaurant.rating || "New"} <Star size={14} className="ml-1" fill="currentColor" />
                            </div>
                        </div>
                        <p className="text-slate-500 font-medium text-sm mb-4 line-clamp-1 truncate transition-colors duration-300">
                            {restaurant.cuisineTypes?.join(', ') || 'Various Cuisines'}
                        </p>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-sm font-medium text-slate-400 transition-colors duration-300">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <span className="truncate">{restaurant.address}</span>
                        </div>
                    </div>
                </div>
            </motion.div>
        </Link>
    );
};

export default RestaurantCard;
