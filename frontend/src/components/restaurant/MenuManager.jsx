import { useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Utensils, ImagePlus, Edit2 } from 'lucide-react';

const MenuManager = ({ menuItems, setMenuItems, userInfo }) => {
    // Form states for menu item
    const [menuData, setMenuData] = useState({
        name: '', description: '', price: '', category: '', isVeg: true, image: ''
    });
    const [showMenuForm, setShowMenuForm] = useState(false);
    const [uploadingImg, setUploadingImg] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingImg(true);
        const formDataToUpload = new FormData();
        formDataToUpload.append('image', file);

        try {
            const config = { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await api.post('/upload', formDataToUpload, config);
            setMenuData({ ...menuData, image: data.url });
            toast.success('Image uploaded successfully');
        } catch (error) {
            console.error(error);
            toast.error('Image upload failed');
        } finally {
            setUploadingImg(false);
        }
    };

    const handleMenuSubmit = async (e) => {
        e.preventDefault();
        try {
            // Default Stock Unsplash image of a nice generic meal if left empty
            const finalImage = menuData.image.trim() !== ''
                ? menuData.image
                : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

            if (editingItem) {
                const { data } = await api.put(`/menu/${editingItem._id}`, {
                    ...menuData,
                    price: Number(menuData.price),
                    image: finalImage
                }, { headers: { Authorization: `Bearer ${userInfo.token}` } });
                setMenuItems(menuItems.map(m => m._id === editingItem._id ? data : m));
                toast.success('Menu item updated!');
            } else {
                const { data } = await api.post('/menu', {
                    ...menuData,
                    price: Number(menuData.price),
                    image: finalImage
                }, { headers: { Authorization: `Bearer ${userInfo.token}` } });
                setMenuItems([...menuItems, data]);
                toast.success('Menu item added successfully!');
            }

            setMenuData({ name: '', description: '', price: '', category: '', isVeg: true, image: '' });
            setShowMenuForm(false);
            setEditingItem(null);
        } catch (err) {
            toast.error('Failed to save menu item');
        }
    };

    const toggleStock = async (item) => {
        try {
            const { data } = await api.put(`/menu/${item._id}`, {
                isAvailable: !item.isAvailable
            }, { headers: { Authorization: `Bearer ${userInfo.token}` } });
            setMenuItems(menuItems.map(m => m._id === item._id ? data : m));
            toast.success(data.isAvailable ? 'Item marked In Stock' : 'Item marked Out of Stock');
        } catch (err) {
            toast.error('Failed to update stock status');
        }
    };

    const deleteItem = async (item) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await api.delete(`/menu/${item._id}`, { headers: { Authorization: `Bearer ${userInfo.token}` } });
                setMenuItems(menuItems.filter(m => m._id !== item._id));
                toast.success('Item deleted');
            } catch (err) {
                toast.error('Failed to delete item');
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-800">Menu Management</h3>
                <button
                    onClick={() => {
                        setEditingItem(null);
                        setMenuData({ name: '', description: '', price: '', category: '', isVeg: true, image: '' });
                        setShowMenuForm(!showMenuForm);
                    }}
                    className="bg-zomato-red text-white px-6 py-2 rounded-xl font-bold hover:bg-red-600 transition shadow-lg shadow-red-200"
                >
                    {showMenuForm ? 'Cancel' : '+ Add New Item'}
                </button>
            </div>

            {showMenuForm && (
                <form onSubmit={handleMenuSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-4">
                    <h4 className="font-bold text-lg text-gray-800">{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" placeholder="Item Name" required value={menuData.name} onChange={e => setMenuData({ ...menuData, name: e.target.value })} className="border rounded-lg p-3 w-full" />
                        <input type="number" placeholder="Price ($)" required value={menuData.price} onChange={e => setMenuData({ ...menuData, price: e.target.value })} className="border rounded-lg p-3 w-full" />
                        <input type="text" placeholder="Category (e.g. Starters, Mains)" required value={menuData.category} onChange={e => setMenuData({ ...menuData, category: e.target.value })} className="border rounded-lg p-3 w-full" />
                        <label className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer">
                            <input type="checkbox" checked={menuData.isVeg} onChange={e => setMenuData({ ...menuData, isVeg: e.target.checked })} className="w-5 h-5 accent-green-600" />
                            <span className={`font-bold ${menuData.isVeg ? 'text-green-700' : 'text-red-600'}`}>
                                {menuData.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                            </span>
                        </label>
                    </div>

                    <div className="flex gap-4 items-end">
                        <div className="flex-1 border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 transition cursor-pointer relative">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="flex flex-col items-center justify-center text-gray-500">
                                <ImagePlus size={24} className="mb-2" />
                                <span className="text-sm font-semibold">{uploadingImg ? 'Uploading...' : 'Upload Item Image'}</span>
                            </div>
                        </div>
                        {menuData.image && (
                            <div className="w-24 h-24 rounded-xl overflow-hidden border">
                                <img src={menuData.image} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                        )}
                    </div>

                    <textarea placeholder="Description" value={menuData.description} onChange={e => setMenuData({ ...menuData, description: e.target.value })} className="border rounded-lg p-3 w-full"></textarea>
                    <button type="submit" disabled={uploadingImg} className="bg-gray-900 text-white font-bold py-3 rounded-xl hover:bg-gray-800 disabled:opacity-50">
                        {editingItem ? 'Update Item' : 'Save Item'}
                    </button>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.length === 0 ? (
                    <div className="col-span-full bg-white p-8 text-center rounded-2xl shadow-sm border border-gray-100">
                        <Utensils size={48} className="mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500">No menu items found. Add your first item to get started!</p>
                    </div>
                ) : (
                    menuItems.map(item => (
                        <div key={item._id} className="bg-white p-0 rounded-2xl shadow-sm border border-gray-100 relative group overflow-hidden flex flex-col">
                            <div className="h-40 bg-gray-100 relative">
                                {item.image ? (
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                                        <Utensils size={32} />
                                    </div>
                                )}
                                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-sm">
                                    <div className={`w-3 h-3 rounded-full border-2 flex items-center justify-center ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`}></div>
                                    </div>
                                </div>
                            </div>
                            <div className="p-5 flex-1 flex flex-col">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-lg text-gray-900 leading-tight">{item.name}</h4>
                                    <span className="font-black text-zomato-red">${item.price.toFixed(2)}</span>
                                </div>
                                <p className="text-sm text-gray-500 mb-4 flex-1">{item.description}</p>
                                <div className="flex justify-between items-center text-xs font-semibold mt-auto pt-3 border-t">
                                    <span className="bg-gray-100 px-2 py-1 rounded text-gray-500">{item.category}</span>
                                    <button
                                        onClick={() => toggleStock(item)}
                                        className={`px-3 py-1.5 rounded-full transition-colors ${item.isAvailable ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                    >
                                        {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                                    </button>
                                </div>
                            </div>

                            <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => {
                                        setEditingItem(item);
                                        setMenuData({
                                            name: item.name, description: item.description, price: item.price,
                                            category: item.category, isVeg: item.isVeg, image: item.image || ''
                                        });
                                        setShowMenuForm(true);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="bg-white text-blue-600 p-2 rounded-lg shadow-md hover:text-blue-800"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button
                                    onClick={() => deleteItem(item)}
                                    className="bg-white text-red-500 p-2 rounded-lg shadow-md hover:text-red-700"
                                >
                                    <Utensils size={16} className="rotate-45" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default MenuManager;
