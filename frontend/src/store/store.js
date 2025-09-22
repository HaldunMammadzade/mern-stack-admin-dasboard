import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { authApi } from './authApi';
import { productsApi } from './productsApi';
import { categoriesApi } from './categoriesApi';
import authReducer from './authSlice';

export const store = configureStore({
  reducer: {
    // Auth reducer
    auth: authReducer,
    
    // RTK Query API slices
    [authApi.reducerPath]: authApi.reducer,
    [productsApi.reducerPath]: productsApi.reducer,
    [categoriesApi.reducerPath]: categoriesApi.reducer,
  },
  
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    })
      .concat(authApi.middleware)
      .concat(productsApi.middleware)
      .concat(categoriesApi.middleware),
  
  devTools: process.env.NODE_ENV !== 'production',
});

// RTK Query refetchOnFocus/refetchOnReconnect davranışı üçün
setupListeners(store.dispatch);