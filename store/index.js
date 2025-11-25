import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers } from '@reduxjs/toolkit';

import billsReducer from './slices/billsSlice';
import transactionsReducer from './slices/transactionsSlice';
import categoriesReducer from './slices/categoriesSlice';

// Redux Persist config untuk setiap slice
const billsPersistConfig = {
  key: 'bills',
  storage: AsyncStorage,
};

const transactionsPersistConfig = {
  key: 'transactions',
  storage: AsyncStorage,
};

const categoriesPersistConfig = {
  key: 'categories',
  storage: AsyncStorage,
};

const rootReducer = combineReducers({
  bills: persistReducer(billsPersistConfig, billsReducer),
  transactions: persistReducer(transactionsPersistConfig, transactionsReducer),
  categories: persistReducer(categoriesPersistConfig, categoriesReducer),
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE', 'persist/PAUSE', 'persist/PURGE', 'persist/REGISTER'],
      },
    }),
});

export const persistor = persistStore(store);

