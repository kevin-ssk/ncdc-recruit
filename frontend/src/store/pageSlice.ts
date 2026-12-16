import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Content } from './api/baseApi';

export interface PageState {
  selectedPage: Content;
}

export const initialState: PageState = {
  selectedPage: {
    id: 0,
    title: '',
    body: null,
    createdAt: '',
    updatedAt: '',
  },
};

const pageSlice = createSlice({
  name: 'page',
  initialState,
  reducers: {
    setSelectedPage: (state, action: PayloadAction<Content>) => {
      state.selectedPage = action.payload;
    },
  },
});

export const { setSelectedPage } = pageSlice.actions;

export default pageSlice.reducer;
