import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Content } from './api/baseApi';

export const initialState: Content[] = [];

const pagesSlice = createSlice({
  name: 'pages',
  initialState,
  reducers: {
    setPages: (_state, action: PayloadAction<Content[]>) => action.payload,
    updatePage: (state, action: PayloadAction<Content>) => {
      const index = state.findIndex((page) => page.id === action.payload.id);
      if (index !== -1) {
        state[index] = action.payload;
      }
    },
    resetPages: () => initialState,
  },
});

export const { setPages, updatePage, resetPages } = pagesSlice.actions;

export default pagesSlice.reducer;
