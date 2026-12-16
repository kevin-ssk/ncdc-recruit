import { configureStore } from '@reduxjs/toolkit';
import focusReducer from './focusSlice';
import pageReducer from './pageSlice';
import pagesReducer from './pagesSlice';
import { baseApi } from './api/baseApi';

export const store = configureStore({
  reducer: {
    focus: focusReducer,
    page: pageReducer,
    pages: pagesReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
