import { createSlice } from '@reduxjs/toolkit';

const cartFromStorage = localStorage.getItem('cartItems')
  ? JSON.parse(localStorage.getItem('cartItems'))
  : [];
const restaurantFromStorage = localStorage.getItem('cartRestaurantId')
  ? JSON.parse(localStorage.getItem('cartRestaurantId'))
  : null;

const initialState = {
  cartItems: cartFromStorage,
  restaurantId: restaurantFromStorage,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload; // { menuItem: ID, name, price, restaurantId }
      
      // Check if trying to add item from different restaurant
      if (state.restaurantId && state.restaurantId !== item.restaurantId && state.cartItems.length > 0) {
        throw new Error("You can only order from one restaurant at a time. Clear cart first.");
      }
      
      state.restaurantId = item.restaurantId;
      localStorage.setItem('cartRestaurantId', JSON.stringify(item.restaurantId));

      const existItem = state.cartItems.find((x) => x.menuItem === item.menuItem);

      if (existItem) {
        state.cartItems = state.cartItems.map((x) =>
          x.menuItem === existItem.menuItem ? { ...x, quantity: x.quantity + 1 } : x
        );
      } else {
        state.cartItems = [...state.cartItems, { ...item, quantity: 1 }];
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter((x) => x.menuItem !== action.payload);
      if (state.cartItems.length === 0) {
        state.restaurantId = null;
        localStorage.removeItem('cartRestaurantId');
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    decreaseQuantity: (state, action) => {
      const item = state.cartItems.find((x) => x.menuItem === action.payload);
      if (item && item.quantity > 1) {
        item.quantity -= 1;
      } else {
        state.cartItems = state.cartItems.filter((x) => x.menuItem !== action.payload);
        if (state.cartItems.length === 0) {
          state.restaurantId = null;
          localStorage.removeItem('cartRestaurantId');
        }
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.restaurantId = null;
      localStorage.removeItem('cartItems');
      localStorage.removeItem('cartRestaurantId');
    },
  },
});

export const { addToCart, removeFromCart, decreaseQuantity, clearCart } = cartSlice.actions;

export default cartSlice.reducer;
