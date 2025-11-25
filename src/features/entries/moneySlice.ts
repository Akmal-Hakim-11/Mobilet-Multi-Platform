import { createSlice, PayloadAction, nanoid } from '@reduxjs/toolkit';
export type Money = {
  id: string;
  title: string;
  date: string;
  preview: string;
  moodUri?: string;
  favorite?: boolean;

};

type EntriesState = {
  list: Money[];
};

const initialState: EntriesState = {
  list: [],
};

const entriesSlice = createSlice({
  name: 'entries',
  initialState,
  reducers: {
    addEntry: {
      prepare: (data: Omit<Money, 'id' | 'favorite'>) => ({
        payload: { ...data, id: nanoid(), favorite: false as const },
      }),
      reducer: (state, action: PayloadAction<Money>) => {
        state.list.unshift(action.payload);
      },
    },
    updateEntry: (state, action: PayloadAction<{ id: string; changes: Partial<Money> }>) => {
      const it = state.list.find(e => e.id === action.payload.id);
      if (it) Object.assign(it, action.payload.changes);
    },
    deleteEntry: (state, action: PayloadAction<string>) => {
      state.list = state.list.filter(e => e.id !== action.payload);
    },
    toggleFavorite: (state, action: PayloadAction<string>) => {
      const it = state.list.find(e => e.id === action.payload);
      if (it) it.favorite = !it.favorite;
    },
  },
});

export const { addEntry, updateEntry, deleteEntry, toggleFavorite } = entriesSlice.actions;
export default entriesSlice.reducer;
