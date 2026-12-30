import { configureStore } from "@reduxjs/toolkit";
import { api } from "../services/api.js";
import { getUser, subscribe } from "../services/team.js";

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
});

// Clear cached results before another account can mount, even across batched React updates.
subscribe(() => {
  if (getUser() === null) store.dispatch(api.util.resetApiState());
});
