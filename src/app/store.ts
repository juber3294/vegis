import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem } from '../types/store';
import { authReducer } from './authSlice';

interface CartState {
  items: CartItem[];
  coupon?: string;
}

interface PersistedState {
  cart?: CartState;
  wishlist?: string[];
}

const loadState = (): PersistedState => {
  if (typeof window === 'undefined') return {};
  try {
    const saved = window.localStorage.getItem('vegis-store');
    return saved ? (JSON.parse(saved) as PersistedState) : {};
  } catch {
    return {};
  }
};

const persistedState = loadState();
const initialCartState: CartState = persistedState.cart ?? { items: [] };

const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    addToCart(state, action: PayloadAction<CartItem>) {
      const existing = state.items.find(
        (item) => item.productId === action.payload.productId && item.variantWeight === action.payload.variantWeight,
      );
      if (existing) {
        existing.quantity += action.payload.quantity;
      } else {
        state.items.push(action.payload);
      }
    },
    updateQuantity(state, action: PayloadAction<{ productId: string; variantWeight: string; quantity: number }>) {
      const item = state.items.find(
        (cartItem) =>
          cartItem.productId === action.payload.productId && cartItem.variantWeight === action.payload.variantWeight,
      );
      if (item) item.quantity = Math.max(1, action.payload.quantity);
    },
    removeItem(state, action: PayloadAction<{ productId: string; variantWeight: string }>) {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload.productId || item.variantWeight !== action.payload.variantWeight,
      );
    },
    applyCoupon(state, action: PayloadAction<string>) {
      state.coupon = action.payload.trim().toUpperCase();
    },
    pruneInvalidItems(state, action: PayloadAction<Array<{ productId: string; variantWeight: string }>>) {
      state.items = state.items.filter((item) =>
        action.payload.some(
          (valid) => valid.productId === item.productId && valid.variantWeight === item.variantWeight,
        ),
      );
    },
  },
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: persistedState.wishlist ?? ([] as string[]),
  reducers: {
    toggleWishlist(state, action: PayloadAction<string>) {
      return state.includes(action.payload) ? state.filter((id) => id !== action.payload) : [...state, action.payload];
    },
  },
});

export const { addToCart, updateQuantity, removeItem, applyCoupon, pruneInvalidItems } = cartSlice.actions;
export const { toggleWishlist } = wishlistSlice.actions;

export const store = configureStore({
  reducer: {
    cart: cartSlice.reducer,
    wishlist: wishlistSlice.reducer,
    auth: authReducer,
  },
});

store.subscribe(() => {
  if (typeof window === 'undefined') return;
  const state = store.getState();
  window.localStorage.setItem(
    'vegis-store',
    JSON.stringify({
      cart: state.cart,
      wishlist: state.wishlist,
    }),
  );
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
