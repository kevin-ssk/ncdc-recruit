import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type FocusArea = 'content' | 'title' | 'sidebar';
export type FocusState = FocusArea | undefined;
type FocusSliceState = FocusArea | null;

const focusSlice = createSlice({
  name: 'focus',
  initialState: null as FocusSliceState,
  reducers: {
    setFocus: (_state, action: PayloadAction<FocusState>): FocusSliceState =>
      action.payload ?? null,
  },
});

export const { setFocus } = focusSlice.actions;
export const selectFocus = (state: {
  focus: FocusSliceState;
}): FocusState => state.focus ?? undefined;

export default focusSlice.reducer;
