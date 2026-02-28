import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setCredentials } from '../store/authSlice';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { userInfo } = useSelector((state) => state.auth);

    useEffect(() => {
        if (userInfo) {
            if (userInfo.role === 'Restaurant') navigate('/restaurant-dashboard');
            else if (userInfo.role === 'Rider') navigate('/rider-dashboard');
            else if (userInfo.role === 'Admin') navigate('/admin-dashboard');
            else navigate('/');
        }
    }, [navigate, userInfo]);

    const submitHandler = async (e) => {
        e.preventDefault();
        try {
            // Assuming backend runs on localhost:5000 for development
            const { data } = await api.post('/users/login', {
                email,
                password,
            });
            dispatch(setCredentials(data));
            toast.success('Logged in successfully');
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };

    return (
        <div className="min-h-[85vh] flex items-center justify-center px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-md w-full p-8 bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/50 relative overflow-hidden transition-colors duration-300"
            >
                <div className="absolute top-0 right-0 -mt-16 -mr-16 w-32 h-32 bg-red-500 rounded-full blur-3xl opacity-20"></div>
                <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-32 h-32 bg-orange-500 rounded-full blur-3xl opacity-20"></div>

                <div className="relative z-10">
                    <div className="text-center mb-10">
                        <h2 className="text-4xl font-black text-slate-900 mb-2 transition-colors">Welcome Back</h2>
                        <p className="text-slate-500 font-medium transition-colors">Log in to your Tomato account</p>
                    </div>

                    <form onSubmit={submitHandler} className="space-y-6">
                        <div className="space-y-1.5">
                            <label className="block text-slate-700 font-bold ml-2 transition-colors">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-5 py-4 border-0 bg-slate-50 rounded-2xl focus:ring-4 focus:ring-red-500/20 outline-none transition-all font-medium text-slate-800 shadow-inner"
                                placeholder="name@example.com"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-slate-700 font-bold ml-2 transition-colors">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-5 py-4 border-0 bg-slate-50 rounded-2xl focus:ring-4 focus:ring-red-500/20 outline-none transition-all font-medium text-slate-800 shadow-inner"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            className="w-full bg-gradient-to-r from-red-600 to-rose-500 text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:shadow-red-500/30 transition-all duration-300"
                        >
                            Sign In
                        </motion.button>
                    </form>
                    <p className="mt-8 text-center text-slate-600 font-medium transition-colors">
                        New here? <Link to="/register" className="text-red-500 font-bold hover:text-red-600 hover:underline">Create an account</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
