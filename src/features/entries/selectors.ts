import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';

export const selectEntries = (s: RootState) => s.entries.list;

export const makeSelectById = (id: string) =>
  createSelector(selectEntries, list => list.find(e => e.id === id));

export const makeSelectFiltered = (q: string) =>
  createSelector(selectEntries, list => {
    const s = q.trim().toLowerCase();
    if (!s) return list;
    return list.filter(e =>
      e.title.toLowerCase().includes(s) ||
      e.preview.toLowerCase().includes(s) ||
      e.date.toLowerCase().includes(s)
    );
  });


