import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setCredentials } from '../store/authSlice';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState('Customer');
    const [address, setAddress] = useState('');

    // License Upload State
    const [licenseImage, setLicenseImage] = useState('');
    const [uploadingImage, setUploadingImage] = useState(false);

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

        if (role === 'Rider' && !licenseImage) {
            toast.error('A driver\'s license image is required for Riders');
            return;
        }

        try {
            const { data } = await api.post('/users', {
                name,
                email,
                password,
                phone,
                role,
                address,
                licenseImage: role === 'Rider' ? licenseImage : undefined
            });
            dispatch(setCredentials(data));
            toast.success('Registration successful');
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);
        setUploadingImage(true);

        try {
            const config = { headers: { 'Content-Type': 'multipart/form-data' } };
            const { data } = await api.post('/upload', formData, config);
            setLicenseImage(data.url);
            toast.success('License uploaded successfully');
        } catch (error) {
            console.error(error);
            toast.error('Image upload failed');
        } finally {
            setUploadingImage(false);
        }
    };

    return (
        <div className="min-h-[85vh] flex items-center justify-center px-4 py-8">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="max-w-lg w-full p-8 bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/50 relative overflow-hidden transition-colors duration-300"
            >
                <div className="absolute top-0 right-0 -mt-20 -mr-20 w-40 h-40 bg-red-500 rounded-full blur-3xl opacity-20"></div>
                <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-40 h-40 bg-orange-500 rounded-full blur-3xl opacity-20"></div>

                <div className="relative z-10">
                    <div className="text-center mb-8">
                        <h2 className="text-4xl font-black text-slate-900 mb-2 transition-colors">Join Tomato</h2>
                        <p className="text-slate-500 font-medium transition-colors">Create your account to get started</p>
                    </div>

                    <form onSubmit={submitHandler} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-1.5 md:col-span-2">
                                <label className="block text-slate-700 font-bold ml-2 transition-colors">Full Name</label>
                                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-5 py-4 border-0 bg-slate-50 rounded-2xl focus:ring-4 focus:ring-red-500/20 outline-none transition-all font-medium text-slate-800 shadow-inner" placeholder="John Doe" />
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <label className="block text-slate-700 font-bold ml-2 transition-colors">Email Address</label>
                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-5 py-4 border-0 bg-slate-50 rounded-2xl focus:ring-4 focus:ring-red-500/20 outline-none transition-all font-medium text-slate-800 shadow-inner" placeholder="name@example.com" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="block text-slate-700 font-bold ml-2 transition-colors">Password</label>
                                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-5 py-4 border-0 bg-slate-50 rounded-2xl focus:ring-4 focus:ring-red-500/20 outline-none transition-all font-medium text-slate-800 shadow-inner" placeholder="••••••••" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="block text-slate-700 font-bold ml-2 transition-colors">Phone</label>
                                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} required className="w-full px-5 py-4 border-0 bg-slate-50 rounded-2xl focus:ring-4 focus:ring-red-500/20 outline-none transition-all font-medium text-slate-800 shadow-inner" placeholder="+1 234 567 8900" />
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <label className="block text-slate-700 font-bold ml-2 transition-colors">Address</label>
                                <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-5 py-4 border-0 bg-slate-50 rounded-2xl focus:ring-4 focus:ring-red-500/20 outline-none transition-all font-medium text-slate-800 shadow-inner" placeholder="123 Main St, City" />
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <label className="block text-slate-700 font-bold ml-2 transition-colors">Account Type</label>
                                <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-5 py-4 border-0 bg-slate-50 rounded-2xl focus:ring-4 focus:ring-red-500/20 outline-none transition-all font-bold text-slate-800 shadow-inner appearance-none">
                                    <option value="Customer">🍔 Customer (Order Food)</option>
                                    <option value="Restaurant">🏪 Restaurant Partner (Sell Food)</option>
                                    <option value="Rider">🛵 Delivery Rider</option>
                                </select>
                            </div>

                            {role === 'Rider' && (
                                <div className="space-y-1.5 md:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-200 transition-colors">
                                    <label className="block text-slate-700 font-bold ml-2 transition-colors">Driver's License / Photo ID</label>
                                    <div className="mt-2 flex items-center gap-4">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileUpload}
                                            className="block w-full text-sm text-slate-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-red-50 file:text-red-600 hover:file:bg-red-100 transition cursor-pointer"
                                        />
                                        {uploadingImage && <span className="text-sm font-bold text-slate-500 animate-pulse">Uploading...</span>}
                                    </div>
                                    {licenseImage && (
                                        <div className="mt-3">
                                            <p className="text-xs text-green-600 font-bold mb-1">✓ Uploaded Successfully</p>
                                            <img src={licenseImage} alt="License Preview" className="h-24 object-cover rounded-lg border border-slate-200" />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <motion.button
                            whileHover={{ scale: role === 'Rider' && !licenseImage && !uploadingImage ? 1 : 1.02, y: role === 'Rider' && !licenseImage ? 0 : -2 }}
                            whileTap={{ scale: uploadingImage ? 1 : 0.98 }}
                            type="submit"
                            disabled={uploadingImage}
                            className="w-full mt-6 bg-gradient-to-r from-red-600 to-rose-500 text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:shadow-red-500/30 transition-all duration-300 disabled:opacity-50 disabled:shadow-none"
                        >
                            {uploadingImage ? 'Uploading Image...' : 'Create Account'}
                        </motion.button>
                    </form>
                    <p className="mt-8 text-center text-slate-600 font-medium transition-colors">
                        Already registered? <Link to="/login" className="text-red-500 font-bold hover:text-red-600 hover:underline">Log in here</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
