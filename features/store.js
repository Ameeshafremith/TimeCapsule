import { configureStore, createSlice } from "@reduxjs/toolkit";
const slice = createSlice({
  name: "vault",
  initialState: { uid: null, records: {}, requests: {} },
  reducers: {
    session: (state, { payload }) => {
      if (state.uid !== payload)
        return { uid: payload, records: {}, requests: {} };
    },
    request: (state, { payload: p }) => {
      if (state.uid === p.uid)
        state.requests[p.name] = { status: p.status, error: p.error || null };
    },
    loaded: (state, { payload: p }) => {
      if (state.uid === p.uid) {
        state.records[p.name] = p.records;
        state.requests[p.name] = { status: "succeeded", error: null };
      }
    },
  },
});
export const { session, request, loaded } = slice.actions;
export const store = configureStore({ reducer: { vault: slice.reducer } });
