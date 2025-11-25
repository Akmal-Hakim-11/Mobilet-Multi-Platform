import { createSlice } from '@reduxjs/toolkit';

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState: {
    items: [],
  },
  reducers: {
    addTransaction: (state, action) => {
      state.items.push(action.payload);
    },
    updateTransaction: (state, action) => {
      const { id, ...updatedTransaction } = action.payload;
      const index = state.items.findIndex((tx) => tx.id === id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...updatedTransaction };
      }
    },
    deleteTransaction: (state, action) => {
      state.items = state.items.filter((tx) => tx.id !== action.payload);
    },
    setTransactions: (state, action) => {
      state.items = action.payload;
    },
  },
});

export const { addTransaction, updateTransaction, deleteTransaction, setTransactions } =
  transactionsSlice.actions;
export default transactionsSlice.reducer;

