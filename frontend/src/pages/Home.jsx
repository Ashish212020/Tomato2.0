import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';
import Skeleton from '../components/ui/Skeleton';
import { Search, MapPin, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [userLocation, setUserLocation] = useState('New York');
    const [isLocating, setIsLocating] = useState(false);

    useEffect(() => {
        const fetchRestaurants = async () => {
            try {
                const { data } = await api.get('/restaurants');
                setRestaurants(data);
            } catch (error) {
                console.error('Error fetching restaurants:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchRestaurants();
    }, []);

    const getUserLocation = () => {
        if (!navigator.geolocation) {
            console.error("Geolocation is not supported by your browser");
            return;
        }

        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const response = await api.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                    const city = response.data.address.city || response.data.address.town || response.data.address.village || response.data.address.county || 'Unknown Location';
                    setUserLocation(city);
                } catch (error) {
                    console.error("Error reverse geocoding", error);
                } finally {
                    setIsLocating(false);
                }
            },
            (error) => {
                console.error("Error getting location", error);
                setIsLocating(false);
            }
        );
    };

    const filteredRestaurants = restaurants.filter(
        (restaurant) =>
            restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            restaurant.cuisineTypes.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { duration: 0.5, ease: "easeOut" }
        }
    };

    return (
        <div className="space-y-16 pb-16">
            {/* Authentic Zomato Hero Section */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="relative h-[60vh] min-h-[500px] flex items-center justify-center w-full rounded-3xl overflow-hidden shadow-2xl"
            >
                {/* Full-bleed Background Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 hover:scale-105"
                    style={{ backgroundImage: "url('https://b.zmtcdn.com/web_assets/81f3ff974d82520780078ba1cfbd453a1583259680.png')" }}
                ></div>
                {/* Subtle dark overlay for text readability */}
                <div className="absolute inset-0 bg-black/50 transition-colors duration-300"></div>

                <div className="relative z-10 w-full max-w-5xl mx-auto px-4 flex flex-col items-center mt-12">
                    {/* Tomato Logo text replica */}
                    <motion.h1
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="text-7xl md:text-[5.5rem] font-black text-white italic tracking-tighter mb-4 drop-shadow-lg lowercase"
                    >
                        tomato
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4, duration: 0.5 }}
                        className="text-2xl md:text-4xl text-white mb-10 text-center font-normal tracking-wide drop-shadow-md"
                    >
                        Discover the best food & drinks in your city
                    </motion.p>

                    {/* Classic Zomato Search Bar Pill */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.5 }}
                        className="w-full max-w-3xl"
                    >
                        <div className="flex bg-white rounded-xl shadow-xl overflow-hidden h-14 md:h-16 transition-colors duration-300">
                            <div
                                className="flex items-center px-4 bg-white border-r border-gray-200 min-w-[30%] hidden md:flex cursor-pointer hover:bg-gray-50 transition-colors duration-300"
                                onClick={getUserLocation}
                                title="Click to auto-detect location"
                            >
                                <MapPin className={`text-zomato-red mr-2 ${isLocating ? 'animate-bounce' : ''}`} size={20} />
                                <span className="text-gray-500 font-medium truncate">{isLocating ? 'Locating...' : userLocation}</span>
                                <ChevronDown className="text-gray-400 ml-auto" size={16} />
                            </div>

                            <div className="flex-1 flex items-center relative bg-white transition-colors duration-300">
                                <Search className="absolute left-4 text-gray-400" size={22} />
                                <input
                                    type="text"
                                    placeholder="Search for restaurant, cuisine or a dish"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full h-full pl-12 pr-4 bg-transparent text-gray-700 text-lg outline-none placeholder:text-gray-400 font-normal"
                                />
                            </div>
                        </div>
                    </motion.div>
                </div>
            </motion.div>

            {/* Restaurant List Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-baseline justify-between mb-10 border-b border-slate-100 pb-6 transition-colors duration-300">
                    <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight transition-colors duration-300">Trending Collections</h2>
                    <p className="text-slate-500 font-medium mt-2 md:mt-0 transition-colors duration-300">Explore curated lists of top restaurants</p>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="bg-white p-4 h-[340px] rounded-3xl w-full border border-gray-100 shadow-sm flex flex-col transition-colors duration-300">
                                <Skeleton className="h-48 w-full mb-4" />
                                <Skeleton className="h-6 w-3/4 mb-2" variant="text" />
                                <Skeleton className="h-4 w-1/2" variant="text" />
                            </div>
                        ))}
                    </div>
                ) : filteredRestaurants.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm transition-colors duration-300"
                    >
                        <div className="text-6xl mb-4">🍽️</div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2 transition-colors duration-300">No restaurants found</h3>
                        <p className="text-gray-500 transition-colors duration-300">Try adjusting your search criteria</p>
                    </motion.div>
                ) : (
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                    >
                        {filteredRestaurants.map((restaurant) => (
                            <motion.div key={restaurant._id} variants={itemVariants}>
                                <RestaurantCard restaurant={restaurant} />
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Home;
