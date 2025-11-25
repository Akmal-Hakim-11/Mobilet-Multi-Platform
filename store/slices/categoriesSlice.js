import { createSlice } from '@reduxjs/toolkit';

const DEFAULT_CATEGORIES = {
  expense: ['Makanan', 'Transportasi', 'Belanja', 'Hiburan', 'Kesehatan', 'Pendidikan', 'Tagihan', 'Lainnya'],
  income: ['Gaji', 'Freelance', 'Investasi', 'Bonus', 'Hadiah', 'Lainnya'],
};

const categoriesSlice = createSlice({
  name: 'categories',
  initialState: {
    expense: [],
    income: [],
    initialized: false,
  },
  reducers: {
    initializeCategories: (state, action) => {
      if (!state.initialized) {
        // Jika tidak ada data dari persist, gunakan default categories
        if (!state.expense || state.expense.length === 0) {
          state.expense = [...DEFAULT_CATEGORIES.expense];
        }
        if (!state.income || state.income.length === 0) {
          state.income = [...DEFAULT_CATEGORIES.income];
        }
        state.initialized = true;
      }
    },
    addCategory: (state, action) => {
      const { type, category } = action.payload;
      if (state[type] && !state[type].includes(category)) {
        state[type].push(category);
      }
    },
    deleteCategory: (state, action) => {
      const { type, category } = action.payload;
      if (state[type]) {
        state[type] = state[type].filter((c) => c !== category);
      }
    },
    setCategories: (state, action) => {
      state.expense = action.payload.expense || [];
      state.income = action.payload.income || [];
    },
  },
});

export const { initializeCategories, addCategory, deleteCategory, setCategories } =
  categoriesSlice.actions;
export default categoriesSlice.reducer;

