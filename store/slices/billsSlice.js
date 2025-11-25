import { createSlice } from '@reduxjs/toolkit';

const initialBillsData = [
  { id: '1', date: '22 Juni 2022', title: 'Evernote', amount: '9.500', bgColor: '#1565C0' },
  { id: '2', date: '22 Juni 2022', title: 'Xiaomi TV', amount: '12.500', bgColor: '#00C853' },
  { id: '3', date: '25 Juni 2022', title: 'Netflix', amount: '15.990', bgColor: '#0D47A1' },
  { id: '4', date: '28 Juni 2022', title: 'Spotify', amount: '9.990', bgColor: '#00E676' },
  { id: '5', date: '30 Juni 2022', title: 'Adobe', amount: '22.990', bgColor: '#1976D2' },
];

const billsSlice = createSlice({
  name: 'bills',
  initialState: {
    items: [],
    initialized: false,
  },
  reducers: {
    initializeBills: (state, action) => {
      if (!state.initialized && state.items.length === 0) {
        // Jika tidak ada data dari persist, gunakan initial data
        state.items = initialBillsData;
        state.initialized = true;
      } else if (!state.initialized) {
        // Jika sudah ada data dari persist, set initialized
        state.initialized = true;
      }
    },
    addBill: (state, action) => {
      state.items.push(action.payload);
    },
    updateBill: (state, action) => {
      const { id, ...updatedBill } = action.payload;
      const index = state.items.findIndex((bill) => bill.id === id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...updatedBill };
      }
    },
    deleteBill: (state, action) => {
      state.items = state.items.filter((bill) => bill.id !== action.payload);
    },
    setBills: (state, action) => {
      state.items = action.payload;
    },
  },
});

export const { initializeBills, addBill, updateBill, deleteBill, setBills } = billsSlice.actions;
export default billsSlice.reducer;

